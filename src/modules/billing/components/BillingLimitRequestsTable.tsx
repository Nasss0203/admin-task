import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminAccess } from "@/modules/auth/hooks";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ADMIN_PERMISSIONS, SYSTEM_ROLES } from "@/shared/permissions";

import {
  useAdminLimitRequests,
  useApproveAdminLimitRequest,
  useRejectAdminLimitRequest,
  useRevokeAdminLimitRequest,
} from "../hooks";
import type { AdminLimitRequest, AdminLimitRequestStatus } from "../types";
import { formatDateTime, formatNumber } from "../utils/billing-formatters";

const MAX_GRANTED_AMOUNT = 1_000_000_000;
const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 1000;

const LIMIT_LABELS: Record<string, string> = {
  MAX_MEMBERS: "Members",
  MAX_TEAMSPACES: "Teamspaces",
  MAX_STORAGE_MB: "Storage (MB)",
  MAX_FILE_SIZE_MB: "File size (MB)",
};

const LIMIT_UNITS: Record<string, string> = {
  MAX_MEMBERS: "members",
  MAX_TEAMSPACES: "teamspaces",
  MAX_STORAGE_MB: "MB of storage",
  MAX_FILE_SIZE_MB: "MB per file",
};

const STATUS_BADGES: Record<
  AdminLimitRequestStatus,
  { status: "pending" | "active" | "failed" | "suspended"; label: string }
> = {
  PENDING: { status: "pending", label: "Pending" },
  APPROVED: { status: "active", label: "Approved" },
  REJECTED: { status: "failed", label: "Rejected" },
  REVOKED: { status: "suspended", label: "Revoked" },
};

const EMPTY_MESSAGES: Record<AdminLimitRequestStatus, string> = {
  PENDING: "No requests waiting for review.",
  APPROVED: "No approved requests.",
  REJECTED: "No rejected requests.",
  REVOKED: "No revoked limits.",
};

type ReviewTarget = {
  request: AdminLimitRequest;
  decision: "approve" | "reject" | "revoke";
};

function limitLabel(featureCode: string) {
  return LIMIT_LABELS[featureCode] ?? featureCode;
}

function workspaceName(request: AdminLimitRequest) {
  return request.workspace.name ?? "Deleted workspace";
}

function errorText(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

const OTHER_REASON = "other";

const REVOCATION_REASONS = [
  "Violates our terms of service",
  "The workspace no longer needs a higher limit",
  "Granted by mistake",
];

const REJECTION_REASONS = [
  "Current usage doesn't need a higher limit",
  "The amount is too high. Please send a smaller request",
  "Please contact us about a custom plan",
];

function ChoiceButton({
  selected,
  disabled,
  onSelect,
  children,
}: {
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
  children: string;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
    >
      {children}
    </Button>
  );
}

function ApproveForm({
  request,
  onClose,
}: {
  request: AdminLimitRequest;
  onClose: () => void;
}) {
  const mutation = useApproveAdminLimitRequest();
  const [grantsDifferentAmount, setGrantsDifferentAmount] = useState(false);
  const [amount, setAmount] = useState(String(request.requestedAmount));
  const grantedAmount = grantsDifferentAmount
    ? Number(amount)
    : request.requestedAmount;
  const isValid =
    Number.isInteger(grantedAmount) &&
    grantedAmount > 0 &&
    grantedAmount <= MAX_GRANTED_AMOUNT;

  function confirm() {
    mutation.mutate(
      { requestId: request.id, grantedAmount },
      { onSuccess: onClose },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Approve higher limit</DialogTitle>

        <DialogDescription>
          {workspaceName(request)} asked for{" "}
          {formatNumber(request.requestedAmount)}{" "}
          {LIMIT_UNITS[request.featureCode] ?? request.featureCode}. The granted
          amount replaces the plan limit while the workspace stays on its
          current plan.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <ChoiceButton
            selected={!grantsDifferentAmount}
            disabled={mutation.isPending}
            onSelect={() => setGrantsDifferentAmount(false)}
          >
            {`Grant as requested (${formatNumber(request.requestedAmount)})`}
          </ChoiceButton>
          <ChoiceButton
            selected={grantsDifferentAmount}
            disabled={mutation.isPending}
            onSelect={() => setGrantsDifferentAmount(true)}
          >
            Grant a different amount
          </ChoiceButton>
        </div>

        {grantsDifferentAmount ? (
          <>
            <Label htmlFor="limit-request-granted-amount">Granted amount</Label>
            <Input
              id="limit-request-granted-amount"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_GRANTED_AMOUNT}
              step={1}
              value={amount}
              disabled={mutation.isPending}
              onChange={(event) => setAmount(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Must be higher than the current plan limit.
            </p>
          </>
        ) : null}
      </div>

      {mutation.isError ? (
        <p className="text-sm text-rose-600">
          {errorText(mutation.error, "Unable to approve this request")}
        </p>
      ) : null}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          type="button"
          disabled={!isValid || mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending ? "Saving…" : "Approve"}
        </Button>
      </DialogFooter>
    </>
  );
}

type ReasonMutation =
  | ReturnType<typeof useRejectAdminLimitRequest>
  | ReturnType<typeof useRevokeAdminLimitRequest>;

function ReasonForm({
  request,
  onClose,
  mutation,
  title,
  description,
  reasons,
  submitLabel,
  errorFallback,
}: {
  request: AdminLimitRequest;
  onClose: () => void;
  mutation: ReasonMutation;
  title: string;
  description: string;
  reasons: readonly string[];
  submitLabel: string;
  errorFallback: string;
}) {
  const [reasonChoice, setReasonChoice] = useState<string | null>(null);
  const [otherReason, setOtherReason] = useState("");
  const trimmed =
    reasonChoice === OTHER_REASON ? otherReason.trim() : (reasonChoice ?? "");
  const isValid =
    trimmed.length >= MIN_REASON_LENGTH && trimmed.length <= MAX_REASON_LENGTH;

  function confirm() {
    mutation.mutate(
      { requestId: request.id, reason: trimmed },
      { onSuccess: onClose },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <p className="text-sm font-medium">Reason</p>
        <div className="flex flex-wrap gap-1.5">
          {[...reasons, OTHER_REASON].map((option) => (
            <ChoiceButton
              key={option}
              selected={reasonChoice === option}
              disabled={mutation.isPending}
              onSelect={() => setReasonChoice(option)}
            >
              {option === OTHER_REASON ? "Other" : option}
            </ChoiceButton>
          ))}
        </div>

        {reasonChoice === OTHER_REASON ? (
          <>
            <textarea
              aria-label="Your reason"
              value={otherReason}
              onChange={(event) => setOtherReason(event.target.value)}
              rows={4}
              maxLength={MAX_REASON_LENGTH}
              disabled={mutation.isPending}
              className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground">
              {trimmed.length} / {MAX_REASON_LENGTH} characters, at least{" "}
              {MIN_REASON_LENGTH}.
            </p>
          </>
        ) : null}
      </div>

      {mutation.isError ? (
        <p className="text-sm text-rose-600">
          {errorText(mutation.error, errorFallback)}
        </p>
      ) : null}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          type="button"
          variant="destructive"
          disabled={!isValid || mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending ? "Saving…" : submitLabel}
        </Button>
      </DialogFooter>
    </>
  );
}

function RejectForm({
  request,
  onClose,
}: {
  request: AdminLimitRequest;
  onClose: () => void;
}) {
  return (
    <ReasonForm
      request={request}
      onClose={onClose}
      mutation={useRejectAdminLimitRequest()}
      title="Reject request"
      description={`${workspaceName(request)} keeps its plan limit. The reason is sent to the person who asked.`}
      reasons={REJECTION_REASONS}
      submitLabel="Reject"
      errorFallback="Unable to reject this request"
    />
  );
}

function RevokeForm({
  request,
  onClose,
}: {
  request: AdminLimitRequest;
  onClose: () => void;
}) {
  return (
    <ReasonForm
      request={request}
      onClose={onClose}
      mutation={useRevokeAdminLimitRequest()}
      title="Revoke higher limit"
      description={`${workspaceName(request)} goes back to its plan limit for ${LIMIT_UNITS[request.featureCode] ?? request.featureCode}, and every approved amount for this limit is revoked. Existing data stays; they can't add more until they are under the plan limit. The reason is sent to the person who asked.`}
      reasons={REVOCATION_REASONS}
      submitLabel="Revoke"
      errorFallback="Unable to revoke this limit"
    />
  );
}

function ReviewOutcome({ request }: { request: AdminLimitRequest }) {
  if (request.status === "APPROVED" && request.grantedAmount !== null) {
    return (
      <p className="mt-1 text-xs text-emerald-700">
        Granted {formatNumber(request.grantedAmount)}
      </p>
    );
  }

  if (request.status === "REVOKED") {
    return (
      <div className="mt-1 max-w-56 text-xs break-words">
        {request.grantedAmount !== null ? (
          <p className="text-muted-foreground line-through">
            Granted {formatNumber(request.grantedAmount)}
          </p>
        ) : null}
        <p className="text-rose-700">{request.revocationReason}</p>
      </div>
    );
  }

  if (request.status === "REJECTED" && request.rejectionReason) {
    return (
      <p className="mt-1 max-w-56 text-xs break-words text-rose-700">
        {request.rejectionReason}
      </p>
    );
  }

  return null;
}

export function BillingLimitRequestsTable() {
  const [status, setStatus] = useState<AdminLimitRequestStatus>("PENDING");
  const [target, setTarget] = useState<ReviewTarget | null>(null);
  const { data: access } = useAdminAccess();
  const canReview =
    access?.systemRole === SYSTEM_ROLES.SUPER_ADMIN &&
    access.permissions.includes(ADMIN_PERMISSIONS.BILLING_UPDATE);
  const showActions =
    canReview && (status === "PENDING" || status === "APPROVED");
  const columnCount = showActions ? 7 : 6;

  const query = useAdminLimitRequests(status);
  const items = query.data ?? [];

  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-none">
      <CardHeader className="border-b py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Limit requests</CardTitle>
            <CardDescription>
              Workspaces on the highest plan asking for more members, teamspaces
              or storage. An approved amount applies only while the workspace
              keeps the plan it had when approved.
            </CardDescription>
          </div>

          {query.isFetching ? (
            <span className="text-xs text-muted-foreground">Updating…</span>
          ) : null}
        </div>
      </CardHeader>

      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center">
        <Select
          value={status}
          onValueChange={(value) => setStatus(value as AdminLimitRequestStatus)}
        >
          <SelectTrigger className="w-48" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
            <SelectItem value="REVOKED">Revoked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-44 pl-6">Workspace</TableHead>
              <TableHead className="min-w-32">Limit</TableHead>
              <TableHead className="min-w-24 text-right">Requested</TableHead>
              <TableHead className="min-w-40">Reason</TableHead>
              <TableHead className="min-w-32">Requested by</TableHead>
              <TableHead className={showActions ? "min-w-36" : "min-w-36 pr-6"}>
                Created
              </TableHead>
              {showActions ? (
                <TableHead className="pr-6 text-right">Actions</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>

          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-28 text-center text-muted-foreground"
                >
                  Loading requests…
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center">
                  <p className="text-rose-600">
                    {errorText(query.error, "Unable to load requests")}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => void query.refetch()}
                  >
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-28 text-center text-muted-foreground"
                >
                  {EMPTY_MESSAGES[status]}
                </TableCell>
              </TableRow>
            ) : (
              items.map((request) => {
                const badge = STATUS_BADGES[request.status];

                return (
                  <TableRow key={request.id}>
                    <TableCell className="pl-6 whitespace-normal">
                      <p className="font-medium">{workspaceName(request)}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {request.workspace.id.slice(0, 8)}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="text-sm">
                        {limitLabel(request.featureCode)}
                      </p>
                      <div className="mt-1">
                        <StatusBadge
                          status={badge.status}
                          label={badge.label}
                        />
                      </div>
                      <ReviewOutcome request={request} />
                    </TableCell>

                    <TableCell className="text-right text-sm tabular-nums">
                      {formatNumber(request.requestedAmount)}
                    </TableCell>

                    <TableCell className="max-w-80 text-sm break-words whitespace-normal">
                      {request.reason}
                    </TableCell>

                    <TableCell className="text-sm break-all whitespace-normal">
                      {request.requester?.email ?? "Deleted user"}
                    </TableCell>

                    <TableCell
                      className={
                        showActions
                          ? "text-xs text-muted-foreground"
                          : "pr-6 text-xs text-muted-foreground"
                      }
                    >
                      {formatDateTime(request.createdAt)}
                      {request.reviewedAt ? (
                        <p className="mt-1">
                          Reviewed {formatDateTime(request.reviewedAt)}
                        </p>
                      ) : null}
                      {request.revokedAt ? (
                        <p className="mt-1">
                          Revoked {formatDateTime(request.revokedAt)}
                        </p>
                      ) : null}
                    </TableCell>

                    {showActions ? (
                      <TableCell className="pr-6 text-right">
                        {request.status === "APPROVED" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-rose-600"
                            onClick={() =>
                              setTarget({ request, decision: "revoke" })
                            }
                          >
                            Revoke
                          </Button>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setTarget({ request, decision: "approve" })
                              }
                            >
                              Approve
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="text-rose-600"
                              onClick={() =>
                                setTarget({ request, decision: "reject" })
                              }
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          {target?.decision === "approve" ? (
            <ApproveForm
              key={`${target.request.id}-approve`}
              request={target.request}
              onClose={() => setTarget(null)}
            />
          ) : target?.decision === "reject" ? (
            <RejectForm
              key={`${target.request.id}-reject`}
              request={target.request}
              onClose={() => setTarget(null)}
            />
          ) : target?.decision === "revoke" ? (
            <RevokeForm
              key={`${target.request.id}-revoke`}
              request={target.request}
              onClose={() => setTarget(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

import { useState } from "react";
import { useTranslations } from "use-intl";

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
import { codeLabel } from "@/i18n/code-label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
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
import {
  LIMIT_CODES,
  LIMIT_REQUEST_STATUSES,
  REJECTION_REASONS,
  REVOCATION_REASONS,
} from "../utils/billing-codes";

const MAX_GRANTED_AMOUNT = 1_000_000_000;
const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 1000;

const STATUS_BADGES: Record<
  AdminLimitRequestStatus,
  "pending" | "active" | "failed" | "suspended"
> = {
  PENDING: "pending",
  APPROVED: "active",
  REJECTED: "failed",
  REVOKED: "suspended",
};

type ReviewTarget = {
  request: AdminLimitRequest;
  decision: "approve" | "reject" | "revoke";
};

/**
 * Labels for limit codes. Unknown codes keep the old display: the raw code,
 * after the number when an amount is shown.
 */
function useLimitText() {
  const t = useTranslations("billing.limitRequests");
  const format = useFormat();

  return {
    label: (code: string) =>
      codeLabel(LIMIT_CODES, code, (known) => t(`limits.${known}`)),
    unit: (code: string) =>
      codeLabel(LIMIT_CODES, code, (known) => t(`units.${known}`)),
    amount: (code: string, amount: number) =>
      codeLabel(
        LIMIT_CODES,
        code,
        (known) => t(`amounts.${known}`, { amount }),
        `${format.number(amount)} ${code}`,
      ),
    workspaceName: (request: AdminLimitRequest) =>
      request.workspace.name ?? t("deletedWorkspace"),
  };
}

const OTHER_REASON = "other";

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
  const t = useTranslations("billing.limitRequests");
  const tCommon = useTranslations("common");
  const errorText = useApiErrorMessage();
  const limit = useLimitText();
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
        <DialogTitle>{t("approve.title")}</DialogTitle>

        <DialogDescription>
          {t("approve.description", {
            workspace: limit.workspaceName(request),
            amount: limit.amount(request.featureCode, request.requestedAmount),
          })}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <ChoiceButton
            selected={!grantsDifferentAmount}
            disabled={mutation.isPending}
            onSelect={() => setGrantsDifferentAmount(false)}
          >
            {t("approve.asRequested", { amount: request.requestedAmount })}
          </ChoiceButton>
          <ChoiceButton
            selected={grantsDifferentAmount}
            disabled={mutation.isPending}
            onSelect={() => setGrantsDifferentAmount(true)}
          >
            {t("approve.differentAmount")}
          </ChoiceButton>
        </div>

        {grantsDifferentAmount ? (
          <>
            <Label htmlFor="limit-request-granted-amount">
              {t("approve.grantedAmount")}
            </Label>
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
              {t("approve.mustBeHigher")}
            </p>
          </>
        ) : null}
      </div>

      {mutation.isError ? (
        <p className="text-sm text-rose-600">
          {errorText(mutation.error, t("approve.failed"))}
        </p>
      ) : null}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          {tCommon("cancel")}
        </Button>

        <Button
          type="button"
          disabled={!isValid || mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending ? tCommon("saving") : t("actions.approve")}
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
  const t = useTranslations("billing.limitRequests");
  const tCommon = useTranslations("common");
  const errorText = useApiErrorMessage();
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
        <p className="text-sm font-medium">{t("reason.label")}</p>
        <div className="flex flex-wrap gap-1.5">
          {[...reasons, OTHER_REASON].map((option) => (
            <ChoiceButton
              key={option}
              selected={reasonChoice === option}
              disabled={mutation.isPending}
              onSelect={() => setReasonChoice(option)}
            >
              {option === OTHER_REASON ? t("reason.other") : option}
            </ChoiceButton>
          ))}
        </div>

        {reasonChoice === OTHER_REASON ? (
          <>
            <textarea
              aria-label={t("reason.yours")}
              value={otherReason}
              onChange={(event) => setOtherReason(event.target.value)}
              rows={4}
              maxLength={MAX_REASON_LENGTH}
              disabled={mutation.isPending}
              className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            />
            <p className="text-xs text-muted-foreground">
              {t("reason.length", {
                length: trimmed.length,
                max: MAX_REASON_LENGTH,
                min: MIN_REASON_LENGTH,
              })}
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
          {tCommon("cancel")}
        </Button>

        <Button
          type="button"
          variant="destructive"
          disabled={!isValid || mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending ? tCommon("saving") : submitLabel}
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
  const t = useTranslations("billing.limitRequests");
  const limit = useLimitText();

  return (
    <ReasonForm
      request={request}
      onClose={onClose}
      mutation={useRejectAdminLimitRequest()}
      title={t("reject.title")}
      description={t("reject.description", {
        workspace: limit.workspaceName(request),
      })}
      reasons={REJECTION_REASONS}
      submitLabel={t("actions.reject")}
      errorFallback={t("reject.failed")}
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
  const t = useTranslations("billing.limitRequests");
  const limit = useLimitText();

  return (
    <ReasonForm
      request={request}
      onClose={onClose}
      mutation={useRevokeAdminLimitRequest()}
      title={t("revoke.title")}
      description={t("revoke.description", {
        workspace: limit.workspaceName(request),
        unit: limit.unit(request.featureCode),
      })}
      reasons={REVOCATION_REASONS}
      submitLabel={t("actions.revoke")}
      errorFallback={t("revoke.failed")}
    />
  );
}

function ReviewOutcome({ request }: { request: AdminLimitRequest }) {
  const t = useTranslations("billing.limitRequests");

  if (request.status === "APPROVED" && request.grantedAmount !== null) {
    return (
      <p className="mt-1 text-xs text-emerald-700">
        {t("granted", { amount: request.grantedAmount })}
      </p>
    );
  }

  if (request.status === "REVOKED") {
    return (
      <div className="mt-1 max-w-56 text-xs break-words">
        {request.grantedAmount !== null ? (
          <p className="text-muted-foreground line-through">
            {t("granted", { amount: request.grantedAmount })}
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
  const t = useTranslations("billing.limitRequests");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const limit = useLimitText();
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
            <CardTitle>{t("title")}</CardTitle>
            <CardDescription>{t("description")}</CardDescription>
          </div>

          {query.isFetching ? (
            <span className="text-xs text-muted-foreground">
              {tCommon("updating")}
            </span>
          ) : null}
        </div>
      </CardHeader>

      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center">
        <Select
          value={status}
          onValueChange={(value) => setStatus(value as AdminLimitRequestStatus)}
        >
          <SelectTrigger
            className="w-48"
            aria-label={tCommon("filterByStatus")}
          >
            <SelectValue>{t(`status.${status}`)}</SelectValue>
          </SelectTrigger>

          <SelectContent>
            {LIMIT_REQUEST_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`status.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-44 pl-6">
                {t("columns.workspace")}
              </TableHead>
              <TableHead className="min-w-32">{t("columns.limit")}</TableHead>
              <TableHead className="min-w-24 text-right">
                {t("columns.requested")}
              </TableHead>
              <TableHead className="min-w-40">{t("columns.reason")}</TableHead>
              <TableHead className="min-w-32">
                {t("columns.requestedBy")}
              </TableHead>
              <TableHead className={showActions ? "min-w-36" : "min-w-36 pr-6"}>
                {t("columns.created")}
              </TableHead>
              {showActions ? (
                <TableHead className="pr-6 text-right">
                  {t("columns.actions")}
                </TableHead>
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
                  {t("loading")}
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center">
                  <p className="text-rose-600">
                    {errorText(query.error, t("loadFailed"))}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => void query.refetch()}
                  >
                    {tCommon("tryAgain")}
                  </Button>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnCount}
                  className="h-28 text-center text-muted-foreground"
                >
                  {t(`empty.${status}`)}
                </TableCell>
              </TableRow>
            ) : (
              items.map((request) => {

                return (
                  <TableRow key={request.id}>
                    <TableCell className="pl-6 whitespace-normal">
                      <p className="font-medium">
                        {limit.workspaceName(request)}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {request.workspace.id.slice(0, 8)}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="text-sm">
                        {limit.label(request.featureCode)}
                      </p>
                      <div className="mt-1">
                        <StatusBadge
                          status={STATUS_BADGES[request.status]}
                          label={codeLabel(
                            LIMIT_REQUEST_STATUSES,
                            request.status,
                            (known) => t(`status.${known}`),
                          )}
                        />
                      </div>
                      <ReviewOutcome request={request} />
                    </TableCell>

                    <TableCell className="text-right text-sm tabular-nums">
                      {format.number(request.requestedAmount)}
                    </TableCell>

                    <TableCell className="max-w-80 text-sm break-words whitespace-normal">
                      {request.reason}
                    </TableCell>

                    <TableCell className="text-sm break-all whitespace-normal">
                      {request.requester?.email ?? t("deletedUser")}
                    </TableCell>

                    <TableCell
                      className={
                        showActions
                          ? "text-xs text-muted-foreground"
                          : "pr-6 text-xs text-muted-foreground"
                      }
                    >
                      {format.dateTime(request.createdAt)}
                      {request.reviewedAt ? (
                        <p className="mt-1">
                          {t("reviewedAt", {
                            date: format.dateTime(request.reviewedAt),
                          })}
                        </p>
                      ) : null}
                      {request.revokedAt ? (
                        <p className="mt-1">
                          {t("revokedAt", {
                            date: format.dateTime(request.revokedAt),
                          })}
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
                            {t("actions.revoke")}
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
                              {t("actions.approve")}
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
                              {t("actions.reject")}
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

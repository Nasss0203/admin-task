import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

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
import { TablePagination } from "@/shared/components/TablePagination";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import {
  useAdminReconciliationPurchases,
  useResolveAdminReconciliation,
} from "../hooks";
import type {
  AdminReconciliationPurchase,
  AdminReconciliationResolution,
  AdminReconciliationStatus,
} from "../types";
import { formatCurrency, formatDateTime } from "../utils/billing-formatters";

const PAGE_SIZE = 10;

const PROVIDER_LABELS: Record<string, string> = {
  STRIPE: "Stripe",
  SEPAY: "SePay",
};

type ResolveTarget = {
  purchase: AdminReconciliationPurchase;
  resolution: AdminReconciliationResolution;
};

function providerName(purchase: AdminReconciliationPurchase) {
  return purchase.provider
    ? (PROVIDER_LABELS[purchase.provider] ?? purchase.provider)
    : "the payment provider";
}

function ResolveForm({
  target,
  onClose,
}: {
  target: ResolveTarget;
  onClose: () => void;
}) {
  const mutation = useResolveAdminReconciliation();
  const { purchase, resolution } = target;
  const amount = formatCurrency(purchase.amount, purchase.currency);
  const isGrant = resolution === "GRANT";

  function confirm() {
    mutation.mutate(
      { purchaseId: purchase.id, resolution },
      { onSuccess: onClose },
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isGrant ? "Grant access to this template?" : "Mark as refunded?"}
        </DialogTitle>

        <DialogDescription>
          {isGrant
            ? `The payment of ${amount} for order ${purchase.orderCode} is treated as valid. ${purchase.buyer.username} gets paid access to "${purchase.template.name}".`
            : `${purchase.buyer.username} gets no access to "${purchase.template.name}". Refund ${amount} at ${providerName(purchase)} yourself; this only records it.`}{" "}
          This cannot be undone.
        </DialogDescription>
      </DialogHeader>

      {mutation.isError ? (
        <p className="text-sm text-rose-600">
          {mutation.error instanceof Error
            ? mutation.error.message
            : "Unable to resolve this purchase"}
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
          variant={isGrant ? "default" : "destructive"}
          disabled={mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending
            ? "Saving…"
            : isGrant
              ? "Grant access"
              : "Mark refunded"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function BillingReconciliationTable() {
  const [page, setPage] = useState(1);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AdminReconciliationStatus>(
    "RECONCILIATION_REQUIRED",
  );
  const [target, setTarget] = useState<ResolveTarget | null>(null);
  const { data: access } = useAdminAccess();
  const canResolve =
    access?.permissions.includes(ADMIN_PERMISSIONS.BILLING_UPDATE) ?? false;
  const showActions = canResolve && status === "RECONCILIATION_REQUIRED";
  const columnCount = showActions ? 6 : 5;

  const query = useAdminReconciliationPurchases({
    page,
    limit: PAGE_SIZE,
    status,
    search: search || undefined,
  });

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(draftSearch.trim());
  }

  const items = query.data?.items ?? [];

  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-none">
      <CardHeader className="border-b py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Purchases to reconcile</CardTitle>
            <CardDescription>
              Payments the webhook could not settle automatically, such as a
              mismatched amount, an expired order or a buyer who already owns
              the template. Check the payment at the provider first.
            </CardDescription>
          </div>

          {query.isFetching ? (
            <span className="text-xs text-muted-foreground">Updating…</span>
          ) : null}
        </div>
      </CardHeader>

      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center">
        <form onSubmit={handleSearch} className="flex max-w-xl min-w-64 gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              maxLength={100}
              className="pl-9"
              placeholder="Search order code, template or buyer..."
            />
          </div>

          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as AdminReconciliationStatus);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-48" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="RECONCILIATION_REQUIRED">
              Awaiting reconciliation
            </SelectItem>
            <SelectItem value="REFUNDED">Marked refunded</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-40 pl-6">Order</TableHead>
              <TableHead className="min-w-48">Template</TableHead>
              <TableHead className="min-w-48">Buyer</TableHead>
              <TableHead className="min-w-32 text-right">Amount</TableHead>
              <TableHead className={showActions ? "min-w-40" : "min-w-40 pr-6"}>
                Updated
              </TableHead>
              {showActions ? (
                <TableHead className="pr-6 text-right">Actions</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>

          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-muted-foreground">
                  Loading purchases…
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-rose-600">
                  {query.error instanceof Error
                    ? query.error.message
                    : "Unable to load purchases"}
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-muted-foreground">
                  {status === "RECONCILIATION_REQUIRED"
                    ? "Nothing to reconcile."
                    : "No refunded purchases."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="pl-6">
                    <p className="font-mono text-xs">{purchase.orderCode}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusBadge
                        status={purchase.status === "REFUNDED" ? "suspended" : "warning"}
                        label={purchase.status === "REFUNDED" ? "Refunded" : "Needs review"}
                      />
                      <span className="text-xs text-muted-foreground">
                        {purchase.provider
                          ? (PROVIDER_LABELS[purchase.provider] ?? purchase.provider)
                          : "Unknown provider"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-sm">{purchase.template.name}</TableCell>

                  <TableCell>
                    <p className="font-medium">{purchase.buyer.username}</p>
                    <p className="text-xs text-muted-foreground">{purchase.buyer.email}</p>
                    {purchase.buyerOwnsTemplate ? (
                      <p className="mt-1 text-xs text-amber-700">
                        Already owns this template
                      </p>
                    ) : null}
                  </TableCell>

                  <TableCell className="text-right text-sm tabular-nums">
                    {formatCurrency(purchase.amount, purchase.currency)}
                  </TableCell>

                  <TableCell
                    className={
                      showActions
                        ? "text-xs text-muted-foreground"
                        : "pr-6 text-xs text-muted-foreground"
                    }
                  >
                    {formatDateTime(purchase.updatedAt)}
                  </TableCell>

                  {showActions ? (
                    <TableCell className="pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={purchase.buyerOwnsTemplate}
                          title={
                            purchase.buyerOwnsTemplate
                              ? "The buyer already paid for this template, so this payment can only be refunded."
                              : undefined
                          }
                          onClick={() => setTarget({ purchase, resolution: "GRANT" })}
                        >
                          Grant access
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-rose-600"
                          onClick={() => setTarget({ purchase, resolution: "REFUND" })}
                        >
                          Mark refunded
                        </Button>
                      </div>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <TablePagination
        page={query.data?.page ?? page}
        limit={query.data?.limit ?? PAGE_SIZE}
        total={query.data?.total ?? 0}
        totalPages={query.data?.totalPages ?? 0}
        isFetching={query.isFetching}
        onPageChange={setPage}
      />

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          {target ? (
            <ResolveForm
              key={`${target.purchase.id}-${target.resolution}`}
              target={target}
              onClose={() => setTarget(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

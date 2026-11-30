import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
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

const PAGE_SIZE = 10;

const PROVIDER_LABELS: Record<string, string> = {
  STRIPE: "Stripe",
};

type ResolveTarget = {
  purchase: AdminReconciliationPurchase;
  resolution: AdminReconciliationResolution;
};

function ResolveForm({
  target,
  onClose,
}: {
  target: ResolveTarget;
  onClose: () => void;
}) {
  const t = useTranslations("billing.reconcile");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const mutation = useResolveAdminReconciliation();
  const { purchase, resolution } = target;
  const amount = format.currency(purchase.amount, purchase.currency);
  const provider = purchase.provider
    ? (PROVIDER_LABELS[purchase.provider] ?? purchase.provider)
    : t("resolve.anyProvider");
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
          {isGrant ? t("resolve.grantTitle") : t("resolve.refundTitle")}
        </DialogTitle>

        <DialogDescription>
          {isGrant
            ? t("resolve.grantDescription", {
                amount,
                order: purchase.orderCode,
                buyer: purchase.buyer.username,
                template: purchase.template.name,
              })
            : t("resolve.refundDescription", {
                amount,
                provider,
                buyer: purchase.buyer.username,
                template: purchase.template.name,
              })}
        </DialogDescription>
      </DialogHeader>

      {mutation.isError ? (
        <p className="text-sm text-rose-600">
          {errorText(mutation.error, t("resolve.failed"))}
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
          variant={isGrant ? "default" : "destructive"}
          disabled={mutation.isPending}
          onClick={confirm}
        >
          {mutation.isPending
            ? tCommon("saving")
            : isGrant
              ? t("actions.grant")
              : t("actions.refund")}
        </Button>
      </DialogFooter>
    </>
  );
}

export function BillingReconciliationTable() {
  const t = useTranslations("billing.reconcile");
  const tBilling = useTranslations("billing");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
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
        <form
          onSubmit={handleSearch}
          className="flex max-w-xl min-w-64 gap-2 lg:flex-1"
        >
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              maxLength={100}
              className="pl-9"
              placeholder={t("searchPlaceholder")}
            />
          </div>

          <Button type="submit" variant="outline">
            {tCommon("search")}
          </Button>
        </form>

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as AdminReconciliationStatus);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-48"
            aria-label={tCommon("filterByStatus")}
          >
            <SelectValue>{t(`filter.${status}`)}</SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="RECONCILIATION_REQUIRED">
              {t("filter.RECONCILIATION_REQUIRED")}
            </SelectItem>
            <SelectItem value="REFUNDED">{t("filter.REFUNDED")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-40 pl-6">
                {tBilling("columns.order")}
              </TableHead>
              <TableHead className="min-w-48">
                {tBilling("columns.template")}
              </TableHead>
              <TableHead className="min-w-48">
                {tBilling("columns.buyer")}
              </TableHead>
              <TableHead className="min-w-32 text-right">
                {tBilling("columns.amount")}
              </TableHead>
              <TableHead className={showActions ? "min-w-40" : "min-w-40 pr-6"}>
                {tBilling("columns.updated")}
              </TableHead>
              {showActions ? (
                <TableHead className="pr-6 text-right">
                  {tBilling("columns.actions")}
                </TableHead>
              ) : null}
            </TableRow>
          </TableHeader>

          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-muted-foreground">
                  {t("loading")}
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-rose-600">
                  {errorText(query.error, t("loadFailed"))}
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-28 text-center text-muted-foreground">
                  {t(`empty.${status}`)}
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
                        label={
                          purchase.status === "REFUNDED"
                            ? t("refunded")
                            : t("needsReview")
                        }
                      />
                      <span className="text-xs text-muted-foreground">
                        {purchase.provider
                          ? (PROVIDER_LABELS[purchase.provider] ?? purchase.provider)
                          : t("unknownProvider")}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-sm">{purchase.template.name}</TableCell>

                  <TableCell>
                    <p className="font-medium">{purchase.buyer.username}</p>
                    <p className="text-xs text-muted-foreground">{purchase.buyer.email}</p>
                    {purchase.buyerOwnsTemplate ? (
                      <p className="mt-1 text-xs text-amber-700">
                        {t("alreadyOwns")}
                      </p>
                    ) : null}
                  </TableCell>

                  <TableCell className="text-right text-sm tabular-nums">
                    {format.currency(purchase.amount, purchase.currency)}
                  </TableCell>

                  <TableCell
                    className={
                      showActions
                        ? "text-xs text-muted-foreground"
                        : "pr-6 text-xs text-muted-foreground"
                    }
                  >
                    {format.dateTime(purchase.updatedAt)}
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
                              ? t("grantDisabled")
                              : undefined
                          }
                          onClick={() => setTarget({ purchase, resolution: "GRANT" })}
                        >
                          {t("actions.grant")}
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-rose-600"
                          onClick={() => setTarget({ purchase, resolution: "REFUND" })}
                        >
                          {t("actions.refund")}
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

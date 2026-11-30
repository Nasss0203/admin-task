import { Search, Settings2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useAdminBillingPlans } from "../hooks/useAdminBillingPlans";
import type { AdminBillingPlan, BillingInterval } from "../types/billing.types";
import { TablePagination } from "@/shared/components/TablePagination";
import { BillingPlanManageDialog } from "./BillingPlanManageDialog";

const PAGE_SIZE = 10;

type ActivityFilter = "ALL" | "ACTIVE" | "INACTIVE";
type VisibilityFilter = "ALL" | "PUBLIC" | "PRIVATE";

interface PriceListProps {
  plan: AdminBillingPlan;
  interval: BillingInterval;
}

function PriceList({ plan, interval }: PriceListProps) {
  const t = useTranslations("billing.plans");
  const format = useFormat();
  const discountBps =
    interval === "YEARLY" ? (plan.yearlyDiscountBps ?? 0) : 0;
  const intervalPrices = plan.prices.filter(
    (price) => price.isActive && price.billingInterval === interval,
  );

  if (intervalPrices.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        {t(`noPrice.${interval}`)}
      </span>
    );
  }

  return (
    <div className="space-y-2">
      {intervalPrices.map((price) => (
        <div
          key={price.id}
          className="min-w-44 rounded-md border bg-muted/20 px-3 py-2"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="whitespace-nowrap text-sm font-medium">
              {format.currency(price.amount, price.currency)}
            </span>

            {discountBps > 0 && price.currency === "VND" ? (
              <Badge
                variant="outline"
                className="rounded-md border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700"
              >
                {t("discountOff", { discount: discountBps / 100 })}
              </Badge>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BillingPlansTable() {
  const t = useTranslations("billing.plans");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const [page, setPage] = useState(1);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [billingInterval, setBillingInterval] = useState<
    BillingInterval | "ALL"
  >("ALL");
  const [activity, setActivity] = useState<ActivityFilter>("ALL");
  const [visibility, setVisibility] = useState<VisibilityFilter>("ALL");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const query = useAdminBillingPlans({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    billingInterval: billingInterval === "ALL" ? undefined : billingInterval,
    isActive: activity === "ALL" ? undefined : activity === "ACTIVE",
    isPublic: visibility === "ALL" ? undefined : visibility === "PUBLIC",
  });

  const hasFilters =
    search.length > 0 ||
    billingInterval !== "ALL" ||
    activity !== "ALL" ||
    visibility !== "ALL";

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(draftSearch.trim());
  }

  function handleResetFilters() {
    setPage(1);
    setDraftSearch("");
    setSearch("");
    setBillingInterval("ALL");
    setActivity("ALL");
    setVisibility("ALL");
  }

  const items = query.data?.items ?? [];

  return (
    <>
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

        <div className="flex flex-col gap-3 border-b p-4">
          <form onSubmit={handleSearch} className="flex min-w-64 flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                className="pl-9"
                placeholder={t("searchPlaceholder")}
              />
            </div>

            <Button type="submit" variant="outline">
              {tCommon("search")}
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            <Select
              value={billingInterval}
              onValueChange={(value) => {
                setBillingInterval(value as BillingInterval | "ALL");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("filters.interval")} />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">{t("filters.allIntervals")}</SelectItem>
                <SelectItem value="MONTHLY">{t("interval.MONTHLY")}</SelectItem>
                <SelectItem value="YEARLY">{t("interval.YEARLY")}</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={activity}
              onValueChange={(value) => {
                setActivity(value as ActivityFilter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("filters.activity")} />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">{t("filters.allActivity")}</SelectItem>
                <SelectItem value="ACTIVE">{t("active")}</SelectItem>
                <SelectItem value="INACTIVE">{t("inactive")}</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={visibility}
              onValueChange={(value) => {
                setVisibility(value as VisibilityFilter);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("filters.visibility")} />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">{t("filters.allVisibility")}</SelectItem>
                <SelectItem value="PUBLIC">{t("public")}</SelectItem>
                <SelectItem value="PRIVATE">{t("private")}</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                onClick={handleResetFilters}
              >
                {t("filters.reset")}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-64 pl-6">
                  {t("columns.plan")}
                </TableHead>

                <TableHead className="min-w-44">
                  {t("columns.availability")}
                </TableHead>

                <TableHead className="min-w-52">
                  {t("columns.monthlyPrice")}
                </TableHead>

                <TableHead className="min-w-52">
                  {t("columns.yearlyPrice")}
                </TableHead>

                <TableHead className="min-w-44">{t("columns.updated")}</TableHead>

                <TableHead className="w-28 pr-6 text-right">
                  {t("columns.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {query.isPending ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    {t("loading")}
                  </TableCell>
                </TableRow>
              ) : query.isError ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-rose-600"
                  >
                    {errorText(query.error, t("loadFailed"))}
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    {t("empty")}
                  </TableCell>
                </TableRow>
              ) : (
                items.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{plan.name}</p>

                        <Badge
                          variant="outline"
                          className="rounded-md font-mono text-[10px]"
                        >
                          {plan.code}
                        </Badge>
                      </div>

                      <p className="mt-1 max-w-80 text-xs text-muted-foreground">
                        {plan.description ?? t("noDescription")}
                      </p>

                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                        {plan.id}
                      </p>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className={
                            plan.isActive
                              ? "rounded-md border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "rounded-md border-slate-200 bg-slate-100 text-slate-600"
                          }
                        >
                          {plan.isActive ? t("active") : t("inactive")}
                        </Badge>

                        <Badge
                          variant="outline"
                          className={
                            plan.isPublic
                              ? "rounded-md border-blue-200 bg-blue-50 text-blue-700"
                              : "rounded-md border-amber-200 bg-amber-50 text-amber-700"
                          }
                        >
                          {plan.isPublic ? t("public") : t("private")}
                        </Badge>
                      </div>

                      <p className="mt-2 text-xs text-muted-foreground">
                        {t("activePrices", {
                          count: plan.prices.filter((price) => price.isActive)
                            .length,
                        })}
                      </p>
                    </TableCell>

                    <TableCell className="align-top">
                      <PriceList plan={plan} interval="MONTHLY" />
                    </TableCell>

                    <TableCell className="align-top">
                      <PriceList plan={plan} interval="YEARLY" />
                    </TableCell>

                    <TableCell className="text-xs">
                      {format.dateTime(plan.updatedAt)}
                    </TableCell>

                    <TableCell className="pr-6 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedPlanId(plan.id)}
                      >
                        <Settings2 className="size-4" />
                        {t("manage")}
                      </Button>
                    </TableCell>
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
      </Card>

      <BillingPlanManageDialog
        planId={selectedPlanId}
        open={selectedPlanId !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedPlanId(null);
          }
        }}
      />
    </>
  );
}

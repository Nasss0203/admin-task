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
import { Input } from "@/components/ui/input";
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
import { useAdminMarketplaceSales } from "../hooks";
import type { AdminMarketplaceSaleUser } from "../types";
import { formatProvider } from "../utils/billing-formatters";
import { TablePagination } from "@/shared/components/TablePagination";

const PAGE_SIZE = 10;

function UserCell({ user }: { user: AdminMarketplaceSaleUser }) {
  return (
    <>
      <p className="font-medium">{user.username}</p>
      <p className="text-xs text-muted-foreground">{user.email}</p>
    </>
  );
}

export function BillingMarketplaceSalesTable() {
  const t = useTranslations("billing.sales");
  const tBilling = useTranslations("billing");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const [page, setPage] = useState(1);
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");

  const query = useAdminMarketplaceSales({
    page,
    limit: PAGE_SIZE,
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

      <div className="border-b p-4">
        <form onSubmit={handleSearch} className="flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="pl-9"
            />
          </div>

          <Button type="submit" variant="outline">
            {tCommon("search")}
          </Button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-40 pl-6">
                {t("columns.paidAt")}
              </TableHead>
              <TableHead className="min-w-56">
                {tBilling("columns.template")}
              </TableHead>
              <TableHead className="min-w-52">
                {tBilling("columns.buyer")}
              </TableHead>
              <TableHead className="min-w-52">{t("columns.creator")}</TableHead>
              <TableHead className="min-w-32 text-right">
                {tBilling("columns.amount")}
              </TableHead>
              <TableHead className="min-w-40 text-right">
                {t("columns.commission")}
              </TableHead>
              <TableHead className="min-w-36 pr-6 text-right">
                {t("columns.creatorEarnings")}
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {query.isPending ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  {t("loading")}
                </TableCell>
              </TableRow>
            ) : query.isError ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-rose-600"
                >
                  {errorText(query.error, t("loadFailed"))}
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              items.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="pl-6">
                    <p className="text-sm">{format.dateTime(sale.paidAt)}</p>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      {sale.orderCode}
                    </p>
                  </TableCell>

                  <TableCell>
                    <p className="font-medium">{sale.template.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatProvider(sale.provider)}
                    </p>
                  </TableCell>

                  <TableCell>
                    <UserCell user={sale.buyer} />
                  </TableCell>

                  <TableCell>
                    <UserCell user={sale.creator} />
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {format.currency(sale.amount, sale.currency)}
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {format.currency(sale.platformFeeAmount, sale.currency)}
                    <p className="text-xs text-muted-foreground">
                      {tBilling("commission.rate", {
                        rate: sale.commissionRateBps / 100,
                      })}
                    </p>
                  </TableCell>

                  <TableCell className="pr-6 text-right font-medium tabular-nums">
                    {format.currency(sale.creatorEarnings, sale.currency)}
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
  );
}

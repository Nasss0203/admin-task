import { LoaderCircle, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import {
  useAdminCommissionRate,
  useUpdateAdminCommissionRate,
} from "../hooks";

const PERCENT_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;

function parsePercent(value: string): number | null {
  const trimmed = value.trim();

  if (!PERCENT_PATTERN.test(trimmed)) {
    return null;
  }

  const rateBps = Math.round(Number(trimmed) * 100);

  return rateBps <= 10000 ? rateBps : null;
}

export function BillingCommissionPanel() {
  const t = useTranslations("billing.commission");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  // The input still reads "7.5"; only the shown rate follows the language.
  const formatRate = (rateBps: number) => t("rate", { rate: rateBps / 100 });
  const query = useAdminCommissionRate();
  const updateMutation = useUpdateAdminCommissionRate();

  const [percent, setPercent] = useState("");
  const [pendingRateBps, setPendingRateBps] = useState<number | null>(null);

  const parsedRateBps = parsePercent(percent);
  const currentRateBps = query.data?.rateBps;
  const history = query.data?.history ?? [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (parsedRateBps === null || parsedRateBps === currentRateBps) {
      return;
    }

    updateMutation.reset();
    setPendingRateBps(parsedRateBps);
  }

  function handleConfirm() {
    if (pendingRateBps === null) {
      return;
    }

    updateMutation.mutate(
      { rateBps: pendingRateBps },
      {
        onSuccess: () => {
          setPendingRateBps(null);
          setPercent("");
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <Card className="gap-0 overflow-hidden py-0 shadow-none">
        <CardHeader className="border-b py-4">
          <CardTitle>{t("title")}</CardTitle>

          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{t("current")}</p>

            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {query.isPending
                ? "…"
                : query.isError
                  ? "—"
                  : formatRate(currentRateBps ?? 0)}
            </p>

            {query.isError ? (
              <p className="mt-1 text-sm text-rose-600">
                {errorText(query.error, t("loadFailed"))}
              </p>
            ) : history.length === 0 && !query.isPending ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {t("neverChanged")}
              </p>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-2 sm:w-auto"
          >
            <Label htmlFor="commission-rate">{t("newRate")}</Label>

            <div className="flex gap-2">
              <Input
                id="commission-rate"
                inputMode="decimal"
                placeholder={t("placeholder")}
                value={percent}
                onChange={(event) => setPercent(event.target.value)}
                aria-invalid={percent !== "" && parsedRateBps === null}
                className="sm:w-40"
              />

              <Button
                type="submit"
                disabled={
                  query.isPending ||
                  parsedRateBps === null ||
                  parsedRateBps === currentRateBps
                }
              >
                <Save className="size-4" />
                {t("update")}
              </Button>
            </div>

            {percent !== "" && parsedRateBps === null ? (
              <p className="text-xs text-rose-600">
                {t("invalid")}
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Card className="gap-0 overflow-hidden py-0 shadow-none">
        <CardHeader className="border-b py-4">
          <CardTitle>{t("historyTitle")}</CardTitle>

          <CardDescription>
            {t("historyDescription", { count: 20 })}
          </CardDescription>
        </CardHeader>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-32 pl-6">
                  {t("columns.rate")}
                </TableHead>

                <TableHead className="min-w-72">
                  {t("columns.changedBy")}
                </TableHead>

                <TableHead className="min-w-44 pr-6">
                  {t("columns.changedAt")}
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {query.isPending ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {t("historyLoading")}
                  </TableCell>
                </TableRow>
              ) : history.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {t("historyEmpty")}
                  </TableCell>
                </TableRow>
              ) : (
                history.map((rate) => (
                  <TableRow key={rate.id}>
                    <TableCell className="pl-6 font-medium tabular-nums">
                      {formatRate(rate.rateBps)}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {rate.createdBy}
                    </TableCell>

                    <TableCell className="pr-6 text-sm">
                      {format.dateTime(rate.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog
        open={pendingRateBps !== null}
        onOpenChange={(open) => {
          if (!open && !updateMutation.isPending) {
            setPendingRateBps(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("confirmTitle")}</DialogTitle>

            <DialogDescription>
              {t("confirmDescription", {
                from: formatRate(currentRateBps ?? 0),
                to: formatRate(pendingRateBps ?? 0),
              })}
            </DialogDescription>
          </DialogHeader>

          {updateMutation.isError ? (
            <p className="text-sm text-rose-600">
              {errorText(updateMutation.error, t("updateFailed"))}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => setPendingRateBps(null)}
            >
              {tCommon("cancel")}
            </Button>

            <Button
              disabled={updateMutation.isPending}
              onClick={handleConfirm}
            >
              {updateMutation.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : null}
              {t("confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { LoaderCircle, Save } from "lucide-react";
import { useState, type FormEvent } from "react";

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
import {
  useAdminCommissionRate,
  useUpdateAdminCommissionRate,
} from "../hooks";
import { formatDateTime } from "../utils/billing-formatters";

const PERCENT_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;

function formatRate(rateBps: number): string {
  return `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
  }).format(rateBps / 100)}%`;
}

function parsePercent(value: string): number | null {
  const trimmed = value.trim();

  if (!PERCENT_PATTERN.test(trimmed)) {
    return null;
  }

  const rateBps = Math.round(Number(trimmed) * 100);

  return rateBps <= 10000 ? rateBps : null;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to update commission rate";
}

export function BillingCommissionPanel() {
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
          <CardTitle>Marketplace commission</CardTitle>

          <CardDescription>
            Share of each paid template purchase kept by the platform. A new
            rate applies to purchases created after the change; existing
            purchases keep the rate they were created with.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current rate</p>

            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {query.isPending
                ? "…"
                : query.isError
                  ? "—"
                  : formatRate(currentRateBps ?? 0)}
            </p>

            {query.isError ? (
              <p className="mt-1 text-sm text-rose-600">
                {query.error instanceof Error
                  ? query.error.message
                  : "Unable to load commission rate"}
              </p>
            ) : history.length === 0 && !query.isPending ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Platform default · never changed
              </p>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex w-full flex-col gap-2 sm:w-auto"
          >
            <Label htmlFor="commission-rate">New rate (%)</Label>

            <div className="flex gap-2">
              <Input
                id="commission-rate"
                inputMode="decimal"
                placeholder="e.g. 7.5"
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
                Update
              </Button>
            </div>

            {percent !== "" && parsedRateBps === null ? (
              <p className="text-xs text-rose-600">
                Enter a number from 0 to 100 with at most two decimals.
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Card className="gap-0 overflow-hidden py-0 shadow-none">
        <CardHeader className="border-b py-4">
          <CardTitle>Rate history</CardTitle>

          <CardDescription>The 20 most recent changes.</CardDescription>
        </CardHeader>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-32 pl-6">Rate</TableHead>

                <TableHead className="min-w-72">Changed by</TableHead>

                <TableHead className="min-w-44 pr-6">Changed at</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {query.isPending ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Loading history…
                  </TableCell>
                </TableRow>
              ) : history.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No changes yet.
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
                      {formatDateTime(rate.createdAt)}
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
            <DialogTitle>Change commission rate?</DialogTitle>

            <DialogDescription>
              {formatRate(currentRateBps ?? 0)} →{" "}
              {formatRate(pendingRateBps ?? 0)}. Purchases created from now on
              use the new rate. Purchases already created are not changed.
            </DialogDescription>
          </DialogHeader>

          {updateMutation.isError ? (
            <p className="text-sm text-rose-600">
              {getErrorMessage(updateMutation.error)}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => setPendingRateBps(null)}
            >
              Cancel
            </Button>

            <Button
              disabled={updateMutation.isPending}
              onClick={handleConfirm}
            >
              {updateMutation.isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : null}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

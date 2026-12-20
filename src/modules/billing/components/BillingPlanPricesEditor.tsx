import { useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useUpdateAdminBillingPlanPricing } from "../hooks";
import type {
  AdminBillingPlan,
  AdminBillingPlanPrice,
  UpdateAdminBillingPlanPricingInput,
} from "../types";
import {
  MAX_MONTHLY_AMOUNT,
  PRICE_STEP,
  calculateYearlyAmount,
  formatDiscount,
  getPlanPricing,
  parseDiscountBps,
  parseMonthlyAmount,
} from "../utils/plan-pricing";

interface BillingPlanPricesEditorProps {
  plan: AdminBillingPlan;
}

interface PricingFieldsProps {
  monthly: AdminBillingPlanPrice;
  yearly: AdminBillingPlanPrice;
  yearlyDiscountBps: number;
  isSaving: boolean;
  onEdit: () => void;
  onSave: (input: UpdateAdminBillingPlanPricingInput) => void;
}

// Errors keep a key, not a sentence, so a shown error follows the language.
type PricingError = "amount" | "discount" | "unchanged";

function PricingFields({
  monthly,
  yearly,
  yearlyDiscountBps,
  isSaving,
  onEdit,
  onSave,
}: PricingFieldsProps) {
  const t = useTranslations("billing.pricing");
  const format = useFormat();
  const [amountText, setAmountText] = useState(String(monthly.amount));
  const [discountText, setDiscountText] = useState(
    formatDiscount(yearlyDiscountBps),
  );
  const [formError, setFormError] = useState<PricingError | null>(null);

  const newAmount = parseMonthlyAmount(amountText);
  const newDiscount = parseDiscountBps(discountText);

  function handleChange(update: () => void) {
    update();
    setFormError(null);
    onEdit();
  }

  function handleSave() {
    if (newAmount === null) {
      setFormError("amount");
      return;
    }

    if (newDiscount === null) {
      setFormError("discount");
      return;
    }

    if (newAmount === monthly.amount && newDiscount === yearlyDiscountBps) {
      setFormError("unchanged");
      return;
    }

    onSave({
      monthlyPriceId: monthly.id,
      yearlyPriceId: yearly.id,
      monthlyAmount: newAmount,
      yearlyDiscountBps: newDiscount,
    });
  }

  const inputProps = {
    disabled: isSaving,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleSave();
      }
    },
  };

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="billing-plan-monthly-price">
            {t("monthlyPrice")}
          </Label>

          <Input
            {...inputProps}
            id="billing-plan-monthly-price"
            inputMode="numeric"
            value={amountText}
            onChange={(event) =>
              handleChange(() => setAmountText(event.target.value))
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="billing-plan-yearly-discount">
            {t("yearlyDiscount")}
          </Label>

          <Input
            {...inputProps}
            id="billing-plan-yearly-discount"
            inputMode="decimal"
            value={discountText}
            onChange={(event) =>
              handleChange(() => setDiscountText(event.target.value))
            }
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          {t("yearlyPrice")}{" "}
          <output
            htmlFor="billing-plan-monthly-price billing-plan-yearly-discount"
            className="font-semibold"
          >
            {newAmount === null || newDiscount === null
              ? "—"
              : format.currency(
                  calculateYearlyAmount(newAmount, newDiscount),
                  monthly.currency,
                )}
          </output>
        </p>

        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={handleSave}
        >
          {isSaving ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <RefreshCw className="size-4" />
          )}
          {t("update")}
        </Button>
      </div>

      {formError ? (
        <p role="alert" className="text-xs text-rose-600">
          {t(`errors.${formError}`, {
            min: PRICE_STEP,
            max: MAX_MONTHLY_AMOUNT,
            step: PRICE_STEP,
          })}
        </p>
      ) : null}
    </div>
  );
}

export function BillingPlanPricesEditor({
  plan,
}: BillingPlanPricesEditorProps) {
  const t = useTranslations("billing.pricing");
  const tPlans = useTranslations("billing.plans");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const mutation = useUpdateAdminBillingPlanPricing(plan.id);
  const pricing = getPlanPricing(plan);

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-sm font-semibold">{t("title")}</h3>

        <p className="mt-1 text-xs text-muted-foreground">
          {t("description", { step: PRICE_STEP })}
        </p>
      </div>

      {pricing.monthly ? (
        <PricingFields
          key={`${pricing.monthly.id}:${pricing.yearly.id}:${pricing.yearlyDiscountBps}`}
          {...pricing}
          isSaving={mutation.isPending}
          onEdit={mutation.reset}
          onSave={mutation.mutate}
        />
      ) : (
        <div className="space-y-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          {plan.prices
            .filter((price) => price.isActive)
            .map((price) => (
              <p key={price.id}>
                {tPlans(
                  price.billingInterval === "MONTHLY"
                    ? "interval.MONTHLY"
                    : "interval.YEARLY",
                )}
                :{" "}
                <span className="font-semibold text-foreground">
                  {format.currency(price.amount, price.currency)}
                </span>
              </p>
            ))}

          <p>{t(`locked.${pricing.lockedReason}`)}</p>
        </div>
      )}

      {mutation.error ? (
        <p role="alert" className="mt-2 text-xs text-rose-600">
          {errorText(mutation.error, t("updateFailed"))}
        </p>
      ) : null}
    </div>
  );
}

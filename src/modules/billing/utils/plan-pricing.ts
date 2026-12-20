import type { AdminBillingPlan } from "../types";

export const PRICE_STEP = 1_000;
export const MAX_MONTHLY_AMOUNT = 1_000_000_000;
const MAX_YEARLY_DISCOUNT_BPS = 9_000;
const FULL_PRICE_BPS = 10_000;
const ROUNDING_UNIT = FULL_PRICE_BPS * PRICE_STEP;

export function calculateYearlyAmount(
  monthlyAmount: number,
  yearlyDiscountBps: number,
): number {
  const scaledAmount =
    monthlyAmount * 12 * (FULL_PRICE_BPS - yearlyDiscountBps) +
    ROUNDING_UNIT / 2;

  return (scaledAmount - (scaledAmount % ROUNDING_UNIT)) / FULL_PRICE_BPS;
}

export function parseMonthlyAmount(text: string): number | null {
  const amount = /^\d+$/.test(text.trim()) ? Number(text) : 0;

  return amount >= PRICE_STEP &&
    amount <= MAX_MONTHLY_AMOUNT &&
    amount % PRICE_STEP === 0
    ? amount
    : null;
}

export function parseDiscountBps(text: string): number | null {
  const match = /^(\d{1,2})(?:[.,](\d{1,2}))?$/.exec(text.trim());

  if (!match) {
    return null;
  }

  const bps = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));

  return bps <= MAX_YEARLY_DISCOUNT_BPS ? bps : null;
}

export function formatDiscount(bps: number): string {
  return String(bps / 100);
}

/** Why prices cannot be edited; the page shows a translated sentence. */
export type PricingLockReason =
  | "FREE_PLAN"
  | "SERVER_OUTDATED"
  | "PRICES_INCOMPLETE";

export function getPlanPricing(
  plan: Pick<AdminBillingPlan, "code" | "yearlyDiscountBps" | "prices">,
) {
  if (plan.code === "FREE") {
    return { lockedReason: "FREE_PLAN" as PricingLockReason };
  }

  if (plan.yearlyDiscountBps === undefined) {
    return { lockedReason: "SERVER_OUTDATED" as PricingLockReason };
  }

  const prices = plan.prices.filter(
    (price) => price.isActive && price.currency === "VND",
  );
  const monthly = prices.find((price) => price.billingInterval === "MONTHLY");
  const yearly = prices.find((price) => price.billingInterval === "YEARLY");

  if (!monthly || !yearly || prices.length !== 2) {
    return { lockedReason: "PRICES_INCOMPLETE" as PricingLockReason };
  }

  return { monthly, yearly, yearlyDiscountBps: plan.yearlyDiscountBps };
}

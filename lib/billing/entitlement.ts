import { PREMIUM_PLANS, type PremiumPlanId } from "./plans";

export type BillingSubscriptionStatus =
  | "pending"
  | "authorized"
  | "active"
  | "past_due"
  | "paused"
  | "cancelled"
  | "expired"
  | "failed";

export interface SubscriptionEntitlementRow {
  status: string;
  current_period_end: string | null;
  last_payment_status: string | null;
  cancel_at_period_end?: boolean | null;
}

const GRACE_DAYS = 3;

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

export function periodEndForPlan(start: Date, planId: PremiumPlanId): Date {
  return addMonths(start, PREMIUM_PLANS[planId].periodMonths);
}

// Premium só existe a partir de estado persistido no servidor, derivado de
// webhook validado/consulta autenticada ao Mercado Pago. Retorno do
// navegador nunca libera Premium.
export function isPremiumActive(
  row: SubscriptionEntitlementRow | null | undefined,
  now = new Date(),
): boolean {
  if (!row?.current_period_end) return false;
  if (["refunded", "charged_back", "cancelled"].includes(row.last_payment_status ?? ""))
    return false;
  const end = new Date(row.current_period_end).getTime();
  if (!Number.isFinite(end)) return false;
  if (row.status === "active" || row.status === "authorized")
    return end > now.getTime();
  if (row.status === "cancelled" && row.cancel_at_period_end)
    return end > now.getTime();
  if (row.status === "past_due")
    return end + GRACE_DAYS * 24 * 60 * 60 * 1000 > now.getTime();
  return false;
}

export function amountToCents(value: unknown): number | null {
  const amount = typeof value === "string" ? Number(value) : value;
  if (typeof amount !== "number" || !Number.isFinite(amount)) return null;
  return Math.round(amount * 100);
}

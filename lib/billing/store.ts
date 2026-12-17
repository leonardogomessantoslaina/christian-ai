import { supabaseAdmin } from "@/lib/supabase/admin";
import { amountToCents, isPremiumActive, periodEndForPlan } from "./entitlement";
import {
  getAuthorizedPayment,
  getPayment,
  getPreapproval,
  searchAuthorizedPayments,
  type MercadoPagoAuthorizedPayment,
  type MercadoPagoPayment,
  type MercadoPagoPreapproval,
} from "./mercadopago";
import { isPremiumPlanId, type PremiumPlanId } from "./plans";

// Persistência/reconciliação de cobrança — somente servidor (service_role).
// A fonte da verdade é o Mercado Pago consultado com Access Token, nunca o
// corpo do webhook isolado nem o retorno do navegador.

export interface BillingSubscriptionRow {
  id: string;
  user_id: string;
  provider_subscription_id: string | null;
  plan_id: PremiumPlanId;
  status: string;
  external_reference: string;
  payer_email: string;
  amount_cents: number;
  currency: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  last_payment_id: string | null;
  last_payment_status: string | null;
  created_at: string;
  updated_at: string;
}

function adminOrThrow() {
  const admin = supabaseAdmin();
  if (!admin) throw new Error("Supabase service_role não configurada no servidor.");
  return admin;
}

export async function latestSubscriptionForUser(userId: string) {
  const admin = adminOrThrow();
  const { data, error } = await admin
    .from("billing_subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as BillingSubscriptionRow | null) ?? null;
}

export function subscriptionPublicState(row: BillingSubscriptionRow | null) {
  if (!row) return { premium: false, subscription: null };
  return {
    premium: isPremiumActive(row),
    subscription: {
      id: row.id,
      plan: row.plan_id,
      status: row.status,
      amountCents: row.amount_cents,
      currency: row.currency,
      currentPeriodEnd: row.current_period_end,
      cancelAtPeriodEnd: row.cancel_at_period_end,
      lastPaymentStatus: row.last_payment_status,
    },
  };
}

function mapPreapprovalStatus(
  providerStatus: string,
  current: BillingSubscriptionRow,
): string {
  if (providerStatus === "cancelled") return "cancelled";
  if (providerStatus === "paused") return "paused";
  if (providerStatus === "pending") return "pending";
  if (providerStatus === "authorized") {
    // "authorized" só prova meio de pagamento definido. Mantém active/
    // past_due já derivados de cobrança aprovada/recusada.
    if (["active", "past_due"].includes(current.status)) return current.status;
    return "authorized";
  }
  return current.status;
}

export async function applyPreapproval(
  row: BillingSubscriptionRow,
  provider: MercadoPagoPreapproval,
) {
  const admin = adminOrThrow();
  const status = mapPreapprovalStatus(provider.status, row);
  const updates: Record<string, unknown> = {
    provider_subscription_id: provider.id,
    status,
    provider_raw: provider,
  };
  if (status === "cancelled" && !row.canceled_at) {
    updates.canceled_at = new Date().toISOString();
    updates.cancel_at_period_end = Boolean(
      row.current_period_end && new Date(row.current_period_end) > new Date(),
    );
  }
  const { data, error } = await admin
    .from("billing_subscriptions")
    .update(updates)
    .eq("id", row.id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as BillingSubscriptionRow;
}

async function findSubscriptionByProviderId(providerId: string) {
  const admin = adminOrThrow();
  const { data, error } = await admin
    .from("billing_subscriptions")
    .select("*")
    .eq("provider_subscription_id", providerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as BillingSubscriptionRow | null) ?? null;
}

export async function reconcilePreapprovalById(providerId: string) {
  const row = await findSubscriptionByProviderId(providerId);
  if (!row) return null;
  const provider = await getPreapproval(providerId);
  if (String(provider.external_reference ?? "") !== row.external_reference)
    throw new Error("external_reference da assinatura não confere.");
  return applyPreapproval(row, provider);
}

export async function applyAuthorizedPayment(
  authorized: MercadoPagoAuthorizedPayment,
) {
  const admin = adminOrThrow();
  let row = await findSubscriptionByProviderId(authorized.preapproval_id);
  if (!row) return null;
  if (!isPremiumPlanId(row.plan_id)) throw new Error("Plano local inválido.");

  const paymentId = authorized.payment?.id ? String(authorized.payment.id) : null;
  let payment: MercadoPagoPayment | null = null;
  if (paymentId) payment = await getPayment(paymentId);
  const paymentStatus = payment?.status ?? authorized.payment?.status ?? authorized.status ?? "pending";
  const amountCents =
    amountToCents(payment?.transaction_amount ?? authorized.transaction_amount) ??
    row.amount_cents;
  const currency = payment?.currency_id ?? authorized.currency_id ?? row.currency;
  const paidAt = payment?.date_approved ?? authorized.debit_date ?? null;

  const paymentRow = {
    user_id: row.user_id,
    subscription_id: row.id,
    provider_payment_id: paymentId,
    provider_authorized_payment_id: String(authorized.id),
    kind: "subscription",
    status: paymentStatus,
    amount_cents: amountCents,
    currency,
    external_reference: row.external_reference,
    paid_at: paymentStatus === "approved" ? paidAt : null,
    provider_raw: { authorized_payment: authorized, payment },
  };
  const { error: paymentError } = await admin
    .from("billing_payments")
    .upsert(paymentRow, { onConflict: "provider_authorized_payment_id" });
  if (paymentError) throw new Error(paymentError.message);

  const updates: Record<string, unknown> = {
    last_payment_id: paymentId,
    last_payment_status: paymentStatus,
  };
  if (paymentStatus === "approved") {
    if (amountCents !== row.amount_cents || currency !== row.currency)
      throw new Error("Valor/moeda da cobrança não conferem com o plano.");
    const start = paidAt ? new Date(paidAt) : new Date();
    const end = periodEndForPlan(start, row.plan_id);
    const existingEnd = row.current_period_end
      ? new Date(row.current_period_end).getTime()
      : 0;
    updates.status = "active";
    updates.current_period_start = start.toISOString();
    updates.current_period_end = new Date(Math.max(existingEnd, end.getTime())).toISOString();
    updates.cancel_at_period_end = false;
  } else if (["rejected", "cancelled"].includes(paymentStatus)) {
    updates.status = row.current_period_end ? "past_due" : "authorized";
  } else if (["refunded", "charged_back"].includes(paymentStatus)) {
    updates.status = "past_due";
    updates.current_period_end = new Date().toISOString();
  }
  const { data, error } = await admin
    .from("billing_subscriptions")
    .update(updates)
    .eq("id", row.id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  row = data as BillingSubscriptionRow;
  return row;
}

export async function reconcileAuthorizedPaymentById(id: string) {
  const authorized = await getAuthorizedPayment(id);
  return applyAuthorizedPayment(authorized);
}

export async function reconcileSubscriptionCharges(row: BillingSubscriptionRow) {
  if (!row.provider_subscription_id) return row;
  let current = await reconcilePreapprovalById(row.provider_subscription_id) ?? row;
  const charges = await searchAuthorizedPayments(row.provider_subscription_id);
  // Aplica da mais antiga para a mais nova para o período final ser o maior.
  const sorted = [...charges].sort((a, b) =>
    String(a.debit_date ?? a.date_created ?? "").localeCompare(
      String(b.debit_date ?? b.date_created ?? ""),
    ),
  );
  for (const charge of sorted) {
    const updated = await applyAuthorizedPayment(charge);
    if (updated) current = updated;
  }
  return current;
}

export async function applyDonationPayment(payment: MercadoPagoPayment) {
  const admin = adminOrThrow();
  const externalReference = payment.external_reference;
  if (!externalReference) return null;
  const { data: donation, error } = await admin
    .from("donations")
    .select("*")
    .eq("external_reference", externalReference)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!donation) return null;
  const amountCents = amountToCents(payment.transaction_amount);
  if (amountCents !== donation.amount_cents || payment.currency_id !== donation.currency)
    throw new Error("Valor/moeda da doação não conferem.");
  const status = ["approved", "rejected", "cancelled", "refunded", "charged_back"].includes(
    payment.status,
  )
    ? payment.status
    : "pending";
  const { error: updateError } = await admin
    .from("donations")
    .update({
      provider_payment_id: String(payment.id),
      status,
      provider_raw: payment,
    })
    .eq("id", donation.id);
  if (updateError) throw new Error(updateError.message);
  const { error: paymentError } = await admin.from("billing_payments").upsert(
    {
      user_id: donation.user_id,
      subscription_id: null,
      provider_payment_id: String(payment.id),
      provider_authorized_payment_id: null,
      kind: "donation",
      status: payment.status,
      amount_cents: amountCents,
      currency: payment.currency_id,
      external_reference: externalReference,
      paid_at: payment.status === "approved" ? payment.date_approved ?? null : null,
      provider_raw: payment,
    },
    { onConflict: "provider_payment_id" },
  );
  if (paymentError) throw new Error(paymentError.message);
  return donation;
}

export async function reconcilePaymentById(id: string) {
  const payment = await getPayment(id);
  // Pagamento de assinatura também chega pelo tópico payment; a liberação
  // Premium é feita pela cobrança autorizada, que liga pagamento+assinatura.
  const donation = await applyDonationPayment(payment);
  return { payment, donation };
}

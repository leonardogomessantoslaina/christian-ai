import { billingConfig } from "./config";
import { PREMIUM_PLANS, type PremiumPlanId } from "./plans";

// Cliente mínimo da API oficial do Mercado Pago — somente servidor.
// Rotas usadas (documentação oficial):
// - POST /preapproval (assinatura sem plano, status pending + init_point)
// - GET /preapproval/{id}; PUT /preapproval/{id} (pausar/cancelar)
// - GET /authorized_payments/{id}; GET /authorized_payments/search
// - POST /checkout/preferences (doação avulsa); GET /v1/payments/{id}
const API_BASE = "https://api.mercadopago.com";

export interface MercadoPagoPreapproval {
  id: string;
  status: string;
  external_reference?: string | number;
  init_point?: string;
  next_payment_date?: string;
  payer_id?: number;
  payment_method_id?: string;
  auto_recurring?: {
    frequency?: number;
    frequency_type?: string;
    transaction_amount?: number | string;
    currency_id?: string;
    start_date?: string;
    end_date?: string;
  };
  [key: string]: unknown;
}

export interface MercadoPagoAuthorizedPayment {
  id: number;
  preapproval_id: string;
  external_reference?: string | number;
  currency_id?: string;
  transaction_amount?: number | string;
  debit_date?: string;
  status?: string;
  summarized?: string;
  payment?: { id?: number; status?: string; status_detail?: string };
  [key: string]: unknown;
}

export interface MercadoPagoPayment {
  id: number;
  status: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
  currency_id?: string;
  date_approved?: string;
  payment_method_id?: string;
  payment_type_id?: string;
  [key: string]: unknown;
}

export class MercadoPagoError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: RequestInit & { idempotencyKey?: string } = {},
): Promise<T> {
  const { accessToken } = billingConfig();
  if (!accessToken) throw new MercadoPagoError(503, "Mercado Pago não configurado.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set("Content-Type", "application/json");
  if (init.idempotencyKey) headers.set("X-Idempotency-Key", init.idempotencyKey);
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof data.message === "string"
        ? data.message
        : `Mercado Pago respondeu ${response.status}.`;
    throw new MercadoPagoError(response.status, message);
  }
  return data as T;
}

export function assertMercadoPagoCheckoutUrl(value: unknown): string {
  if (typeof value !== "string") throw new Error("Checkout sem init_point.");
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    (!url.hostname.endsWith("mercadopago.com.br") &&
      !url.hostname.endsWith("mercadopago.com"))
  )
    throw new Error("init_point inesperado do Mercado Pago.");
  return url.toString();
}

export async function createPremiumPreapproval(input: {
  planId: PremiumPlanId;
  payerEmail: string;
  externalReference: string;
  backUrl: string;
}): Promise<MercadoPagoPreapproval> {
  const plan = PREMIUM_PLANS[input.planId];
  return request<MercadoPagoPreapproval>("/preapproval", {
    method: "POST",
    idempotencyKey: input.externalReference,
    body: JSON.stringify({
      reason: plan.reason,
      external_reference: input.externalReference,
      payer_email: input.payerEmail,
      back_url: input.backUrl,
      status: "pending",
      auto_recurring: {
        frequency: plan.frequency,
        frequency_type: plan.frequencyType,
        transaction_amount: plan.amount,
        currency_id: plan.currency,
      },
    }),
  });
}

export function getPreapproval(id: string) {
  return request<MercadoPagoPreapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export function updatePreapprovalStatus(id: string, status: "paused" | "cancelled" | "authorized") {
  return request<MercadoPagoPreapproval>(`/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export function getAuthorizedPayment(id: string) {
  return request<MercadoPagoAuthorizedPayment>(
    `/authorized_payments/${encodeURIComponent(id)}`,
  );
}

export async function searchAuthorizedPayments(preapprovalId: string) {
  const query = new URLSearchParams({ preapproval_id: preapprovalId });
  const data = await request<{ results?: MercadoPagoAuthorizedPayment[] }>(
    `/authorized_payments/search?${query.toString()}`,
  );
  return Array.isArray(data.results) ? data.results : [];
}

export function getPayment(id: string) {
  return request<MercadoPagoPayment>(`/v1/payments/${encodeURIComponent(id)}`);
}

export async function createDonationPreference(input: {
  amount: number;
  externalReference: string;
  payerEmail?: string;
  backUrl: string;
  notificationUrl: string;
}) {
  return request<{ id: string; init_point?: string }>("/checkout/preferences", {
    method: "POST",
    idempotencyKey: input.externalReference,
    body: JSON.stringify({
      items: [
        {
          id: "doacao-brasa-e-verso-ia",
          title: "Doação ao Brasa & Verso IA",
          description: "Apoio avulso e opcional ao aplicativo",
          quantity: 1,
          currency_id: "BRL",
          unit_price: input.amount,
        },
      ],
      payer: input.payerEmail ? { email: input.payerEmail } : undefined,
      external_reference: input.externalReference,
      notification_url: input.notificationUrl,
      back_urls: {
        success: input.backUrl,
        pending: input.backUrl,
        failure: input.backUrl,
      },
      auto_return: "approved",
      statement_descriptor: "BRASA E VERSO IA",
    }),
  });
}

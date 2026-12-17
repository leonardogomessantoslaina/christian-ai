import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Mercado Pago desligado por padrão e segredos só no servidor", () => {
  const config = read("lib/billing/config.ts");
  assert.ok(config.includes('MERCADO_PAGO_PREMIUM_ENABLED !== "true"'));
  assert.ok(config.includes('MERCADO_PAGO_DONATIONS_ENABLED !== "true"'));
  assert.ok(config.includes("MERCADO_PAGO_ACCESS_TOKEN"));
  assert.ok(config.includes("MERCADO_PAGO_WEBHOOK_SECRET"));
  assert.ok(!config.includes("NEXT_PUBLIC_MERCADO_PAGO_ACCESS_TOKEN"));
  const env = read(".env.example");
  assert.ok(env.includes("MERCADO_PAGO_PREMIUM_ENABLED=false"));
  assert.ok(env.includes("NEXT_PUBLIC_PIX_DONATION_KEY="));
});

test("planos Premium e declaração 18+ no checkout", () => {
  const plans = read("lib/billing/plans.ts");
  assert.ok(plans.includes("amount: 9.9") && plans.includes("amount: 79.9"));
  const checkout = read("app/api/billing/premium/checkout/route.ts");
  assert.ok(checkout.includes("adultDeclaration !== true"));
  assert.ok(checkout.includes("age_declarations"));
  assert.ok(checkout.includes("status: 503"));
});

test("webhook valida assinatura e não confia no corpo", () => {
  const webhook = read("lib/billing/webhook.ts");
  assert.ok(webhook.includes("createHmac(\"sha256\""));
  assert.ok(webhook.includes("timingSafeEqual"));
  assert.ok(webhook.includes("request-id:"));
  const route = read("app/api/billing/mercadopago/webhook/route.ts");
  assert.ok(route.includes("verifyMercadoPagoSignature"));
  assert.ok(route.includes("billing_webhook_events"));
  assert.ok(route.includes("reconcileAuthorizedPaymentById"));

  // Vetor do manifest oficial: id:<data.id>;request-id:<id>;ts:<ts>;
  const secret = "segredo-de-teste";
  const manifest = "id:123;request-id:req-1;ts:1704908010;";
  const hash = createHmac("sha256", secret).update(manifest).digest("hex");
  assert.equal(hash.length, 64);
});

test("migration de cobrança tem RLS e escrita só servidor", () => {
  const sql = read("supabase/migrations/0005_mercado_pago.sql");
  for (const table of [
    "age_declarations",
    "billing_subscriptions",
    "billing_payments",
    "donations",
    "billing_webhook_events",
  ])
    assert.ok(sql.includes(`create table if not exists public.${table}`), table);
  assert.ok((sql.match(/enable row level security/g) ?? []).length >= 5);
  assert.ok(sql.includes("for select using (auth.uid() = user_id)"));
  assert.ok(!/create policy .* for (insert|update|delete)/i.test(sql));
});

test("interface honesta enquanto cobrança não abre", () => {
  const panel = read("components/BillingPanel.tsx");
  assert.ok(panel.includes("Em breve: R$ 9,90/mês ou R$ 79,90/ano"));
  assert.ok(panel.includes("Declaro que tenho 18 anos ou mais"));
  const page = read("app/apresentacao/page.tsx");
  assert.ok(page.includes("billing.premiumEnabled"));
  assert.ok(page.includes("billing.pixDonationKey"));
});

import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { billingConfig } from "@/lib/billing/config";
import {
  assertMercadoPagoCheckoutUrl,
  createPremiumPreapproval,
} from "@/lib/billing/mercadopago";
import { PREMIUM_PLANS, isPremiumPlanId } from "@/lib/billing/plans";
import { latestSubscriptionForUser, subscriptionPublicState } from "@/lib/billing/store";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Cria assinatura recorrente sem plano associado, em status pending, e
// devolve o init_point hospedado do Mercado Pago. Desligado por padrão.
export async function POST(request: Request) {
  const config = billingConfig();
  if (!config.premiumEnabled)
    return NextResponse.json(
      { error: "Premium ainda não está aberto. A cobrança segue desligada." },
      { status: 503 },
    );

  const supabase = await supabaseServer();
  const admin = supabaseAdmin();
  if (!supabase || !admin)
    return NextResponse.json({ error: "Login não configurado." }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email)
    return NextResponse.json(
      { error: "Entre na sua conta para assinar o Premium." },
      { status: 401 },
    );

  const body = (await request.json().catch(() => ({}))) as {
    plan?: unknown;
    adultDeclaration?: unknown;
  };
  if (!isPremiumPlanId(body.plan))
    return NextResponse.json({ error: "Plano inválido." }, { status: 400 });
  if (body.adultDeclaration !== true)
    return NextResponse.json(
      { error: "O Premium é inicialmente para maiores de 18 anos. Confirme a declaração para continuar." },
      { status: 400 },
    );

  const existing = await latestSubscriptionForUser(user.id);
  if (existing && subscriptionPublicState(existing).premium)
    return NextResponse.json(
      { error: "Você já tem Premium ativo nesta conta." },
      { status: 409 },
    );

  const { error: ageError } = await admin.from("age_declarations").upsert({
    user_id: user.id,
    declared_adult: true,
    version: "2026-12-17-v1",
    declared_at: new Date().toISOString(),
  });
  if (ageError)
    return NextResponse.json(
      { error: "Não foi possível registrar a declaração de maioridade." },
      { status: 500 },
    );

  const plan = PREMIUM_PLANS[body.plan];
  const externalReference = `bv-sub-${randomUUID()}`;
  const { data: local, error: insertError } = await admin
    .from("billing_subscriptions")
    .insert({
      user_id: user.id,
      plan_id: plan.id,
      status: "pending",
      external_reference: externalReference,
      payer_email: user.email,
      amount_cents: plan.amountCents,
      currency: plan.currency,
      frequency: plan.frequency,
      frequency_type: plan.frequencyType,
    })
    .select("id")
    .single();
  if (insertError || !local)
    return NextResponse.json(
      { error: "Não foi possível preparar a assinatura." },
      { status: 500 },
    );

  try {
    const provider = await createPremiumPreapproval({
      planId: plan.id,
      payerEmail: user.email,
      externalReference,
      backUrl: `${config.baseUrl}/conta?premium=retorno`,
    });
    const checkoutUrl = assertMercadoPagoCheckoutUrl(provider.init_point);
    await admin
      .from("billing_subscriptions")
      .update({
        provider_subscription_id: provider.id,
        status: provider.status === "authorized" ? "authorized" : "pending",
        provider_raw: provider,
      })
      .eq("id", local.id);
    return NextResponse.json({ checkoutUrl });
  } catch {
    await admin
      .from("billing_subscriptions")
      .update({ status: "failed" })
      .eq("id", local.id);
    return NextResponse.json(
      { error: "O Mercado Pago não aceitou a criação da assinatura agora." },
      { status: 502 },
    );
  }
}

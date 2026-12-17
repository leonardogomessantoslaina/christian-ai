import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { billingConfig } from "@/lib/billing/config";
import {
  assertMercadoPagoCheckoutUrl,
  createDonationPreference,
} from "@/lib/billing/mercadopago";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Doação avulsa opcional via Checkout Pro. A rota simples de doação é a
// chave Pix pública autorizada exibida na apresentação; esta rota só abre
// com MERCADO_PAGO_DONATIONS_ENABLED=true e credenciais configuradas.
export async function POST(request: Request) {
  const config = billingConfig();
  if (!config.donationsCheckoutEnabled)
    return NextResponse.json(
      { error: "Doações pelo Mercado Pago ainda não estão abertas." },
      { status: 503 },
    );
  const admin = supabaseAdmin();
  if (!admin)
    return NextResponse.json({ error: "Servidor não configurado." }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { amount?: unknown };
  const amount = typeof body.amount === "number" ? body.amount : NaN;
  if (!Number.isFinite(amount) || amount < 1 || amount > 10000)
    return NextResponse.json(
      { error: "Informe um valor de doação entre R$ 1 e R$ 10.000." },
      { status: 400 },
    );
  const amountCents = Math.round(amount * 100);

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  const externalReference = `bv-donation-${randomUUID()}`;
  const { data: local, error: insertError } = await admin
    .from("donations")
    .insert({
      user_id: user?.id ?? null,
      external_reference: externalReference,
      amount_cents: amountCents,
      currency: "BRL",
      status: "pending",
    })
    .select("id")
    .single();
  if (insertError || !local)
    return NextResponse.json(
      { error: "Não foi possível preparar a doação." },
      { status: 500 },
    );

  try {
    const preference = await createDonationPreference({
      amount: amountCents / 100,
      externalReference,
      payerEmail: user?.email ?? undefined,
      backUrl: `${config.baseUrl}/apresentacao?doacao=retorno#doacoes`,
      notificationUrl: `${config.baseUrl}/api/billing/mercadopago/webhook`,
    });
    const checkoutUrl = assertMercadoPagoCheckoutUrl(preference.init_point);
    await admin
      .from("donations")
      .update({ provider_preference_id: preference.id })
      .eq("id", local.id);
    return NextResponse.json({ checkoutUrl });
  } catch {
    await admin.from("donations").update({ status: "failed" }).eq("id", local.id);
    return NextResponse.json(
      { error: "O Mercado Pago não aceitou a doação agora." },
      { status: 502 },
    );
  }
}

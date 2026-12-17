import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { billingConfig } from "@/lib/billing/config";
import {
  reconcileAuthorizedPaymentById,
  reconcilePaymentById,
  reconcilePreapprovalById,
} from "@/lib/billing/store";
import { verifyMercadoPagoSignature } from "@/lib/billing/webhook";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Webhook Mercado Pago: valida x-signature, registra evento idempotente e
// reconcilia buscando o recurso na API com Access Token. O corpo recebido
// nunca libera Premium por si só.
export async function POST(request: Request) {
  const config = billingConfig();
  if (!config.accessToken || !config.webhookSecret)
    return NextResponse.json({ error: "Webhook não configurado." }, { status: 503 });
  const admin = supabaseAdmin();
  if (!admin)
    return NextResponse.json({ error: "Servidor não configurado." }, { status: 503 });

  const url = new URL(request.url);
  const dataId =
    url.searchParams.get("data.id") ?? url.searchParams.get("data_id");
  const typeFromQuery = url.searchParams.get("type") ?? url.searchParams.get("topic");
  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  const valid = verifyMercadoPagoSignature({
    secret: config.webhookSecret,
    xSignature,
    xRequestId,
    dataId,
  });
  if (!valid)
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });

  const payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const topic = String(payload.type ?? typeFromQuery ?? "");
  const resourceId = String(
    dataId ??
      (payload.data as { id?: unknown } | undefined)?.id ??
      payload.id ??
      "",
  );
  const eventKey = createHash("sha256")
    .update(
      JSON.stringify({
        topic,
        resourceId,
        requestId: xRequestId,
        action: payload.action ?? null,
        id: payload.id ?? null,
      }),
    )
    .digest("hex");

  const { data: existing } = await admin
    .from("billing_webhook_events")
    .select("id, processed_at")
    .eq("event_key", eventKey)
    .maybeSingle();
  if (existing?.processed_at)
    return NextResponse.json({ ok: true, duplicate: true });

  const { data: event, error: eventError } = await admin
    .from("billing_webhook_events")
    .upsert(
      {
        event_key: eventKey,
        topic: topic || null,
        resource_id: resourceId || null,
        request_id: xRequestId,
        signature_valid: true,
        payload,
      },
      { onConflict: "event_key" },
    )
    .select("id")
    .single();
  if (eventError || !event)
    return NextResponse.json({ error: "Falha ao registrar evento." }, { status: 500 });

  try {
    if (topic === "subscription_preapproval" && resourceId)
      await reconcilePreapprovalById(resourceId);
    else if (topic === "subscription_authorized_payment" && resourceId)
      await reconcileAuthorizedPaymentById(resourceId);
    else if ((topic === "payment" || topic === "payments") && resourceId)
      await reconcilePaymentById(resourceId);
    // Outros tópicos são registrados e ignorados com segurança.
    await admin
      .from("billing_webhook_events")
      .update({ processed_at: new Date().toISOString(), processing_error: null })
      .eq("id", event.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    await admin
      .from("billing_webhook_events")
      .update({
        processing_error: error instanceof Error ? error.message : "Erro desconhecido",
      })
      .eq("id", event.id);
    // 500 faz o Mercado Pago tentar de novo; evento fica sem processed_at.
    return NextResponse.json({ error: "Falha ao processar evento." }, { status: 500 });
  }
}

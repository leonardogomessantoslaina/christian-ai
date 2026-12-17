import { NextResponse } from "next/server";
import { billingConfig } from "@/lib/billing/config";
import { updatePreapprovalStatus } from "@/lib/billing/mercadopago";
import {
  applyPreapproval,
  latestSubscriptionForUser,
  subscriptionPublicState,
} from "@/lib/billing/store";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Cancela cobranças futuras no Mercado Pago. O acesso já pago permanece
// até current_period_end (cancel_at_period_end no estado persistido).
export async function POST() {
  if (!billingConfig().premiumEnabled)
    return NextResponse.json(
      { error: "Premium ainda não está aberto." },
      { status: 503 },
    );
  const supabase = await supabaseServer();
  if (!supabase)
    return NextResponse.json({ error: "Login não configurado." }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });

  const row = await latestSubscriptionForUser(user.id);
  if (!row?.provider_subscription_id)
    return NextResponse.json(
      { error: "Nenhuma assinatura encontrada nesta conta." },
      { status: 404 },
    );
  if (row.status === "cancelled")
    return NextResponse.json(subscriptionPublicState(row));

  try {
    const provider = await updatePreapprovalStatus(
      row.provider_subscription_id,
      "cancelled",
    );
    const updated = await applyPreapproval(row, provider);
    return NextResponse.json(subscriptionPublicState(updated));
  } catch {
    return NextResponse.json(
      { error: "Não foi possível cancelar no Mercado Pago agora." },
      { status: 502 },
    );
  }
}

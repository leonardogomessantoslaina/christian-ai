import { NextResponse } from "next/server";
import { billingConfig, billingPublicState } from "@/lib/billing/config";
import {
  latestSubscriptionForUser,
  reconcileSubscriptionCharges,
  subscriptionPublicState,
} from "@/lib/billing/store";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Estado Premium vindo do banco, reconciliado no servidor com o Mercado
// Pago quando a cobrança está ligada. Nunca confia em query de retorno.
export async function GET() {
  const supabase = await supabaseServer();
  if (!supabase)
    return NextResponse.json({ error: "Login não configurado." }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });

  let row = null;
  try {
    row = await latestSubscriptionForUser(user.id);
  } catch {
    // Migration ainda não aplicada / service_role ausente: Premium desligado.
    return NextResponse.json({
      ...billingPublicState(),
      premium: false,
      subscription: null,
    });
  }
  if (row && billingConfig().premiumEnabled) {
    try {
      row = await reconcileSubscriptionCharges(row);
    } catch {
      // Mantém o último estado persistido se o provedor falhar.
    }
  }
  return NextResponse.json({
    ...billingPublicState(),
    ...subscriptionPublicState(row),
  });
}

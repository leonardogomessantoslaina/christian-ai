import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";

// Retorno do Google (OAuth), da confirmação de e-mail e da recuperação
// de senha: troca o ?code= por uma sessão em cookies e segue para `next`.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  const oauthError = searchParams.get("error_description");

  if (oauthError) {
    const url = new URL("/entrar", origin);
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }
  if (code) {
    const supabase = await supabaseServer();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, origin));
    }
  }
  // Código ausente/expirado ou Supabase não configurado: volta ao login.
  const url = new URL("/entrar", origin);
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

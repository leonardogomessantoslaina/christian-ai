import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import type { ConsentKind, Profile } from "@/lib/auth";
import ContaClient from "./ContaClient";

export const dynamic = "force-dynamic";

// Rota privada: o proxy já barra quem não está logado; aqui conferimos
// de novo no servidor e carregamos perfil + consentimentos atuais.
export default async function Conta() {
  const supabase = await supabaseServer();
  if (!supabase) redirect("/entrar?next=/conta");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?next=/conta");

  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) {
    // Trigger da migração 0003 ainda não aplicado, ou conta antiga:
    // cria o perfil na hora (RLS permite, é a própria linha).
    const inserted = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        display_name:
          (user.user_metadata?.display_name as string | undefined) ??
          (user.user_metadata?.full_name as string | undefined) ??
          null,
        avatar_url:
          (user.user_metadata?.avatar_url as string | undefined) ?? null,
      })
      .select("*")
      .single();
    profile = inserted.data;
  }

  const { data: consentRows } = await supabase
    .from("consents")
    .select("kind, granted, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const consents: Record<ConsentKind, boolean | null> = {
    termos: null,
    privacidade: null,
    dado_sensivel_religioso: null,
    comunicacoes: null,
  };
  for (const row of consentRows ?? []) {
    const kind = row.kind as ConsentKind;
    if (kind in consents && consents[kind] === null)
      consents[kind] = row.granted as boolean;
  }

  const fallbackProfile: Profile = {
    id: user.id,
    display_name: null,
    avatar_url: null,
    preferred_translation: "arc1911",
    theme: {},
    ranking_opt_in: false,
    created_at: user.created_at,
  };

  return (
    <>
      <h1>Minha conta</h1>
      <ContaClient
        email={user.email ?? ""}
        profile={(profile as Profile | null) ?? fallbackProfile}
        consents={consents}
      />
    </>
  );
}

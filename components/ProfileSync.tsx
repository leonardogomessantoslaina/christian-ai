"use client";
import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  CONSENT_VERSION,
  PENDING_CONSENTS_KEY,
  PENDING_DISPLAY_NAME_KEY,
  PREFERRED_TRANSLATION_KEY,
  type ConsentKind,
  type Profile,
} from "@/lib/auth";

// Ao logar: carrega o perfil e aplica tradução/tema preferidos;
// grava nome e consentimentos pendentes do cadastro (Google ou quando o
// e-mail precisou ser confirmado antes da primeira sessão).
export default function ProfileSync() {
  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) return;
    let cancelled = false;

    async function sync(userId: string) {
      const { data } = await supabase!
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (cancelled) return;
      const profile = data as Profile | null;
      if (profile) {
        if (profile.preferred_translation)
          localStorage.setItem(
            PREFERRED_TRANSLATION_KEY,
            profile.preferred_translation,
          );
        const mode = profile.theme?.mode;
        if (mode === "claro" || mode === "escuro")
          document.documentElement.dataset.theme = mode;
        else delete document.documentElement.dataset.theme;
      }
      // Nome informado no cadastro com Google, aguardando a primeira sessão.
      const pendingName = localStorage.getItem(PENDING_DISPLAY_NAME_KEY)?.trim();
      if (pendingName) {
        const { error } = await supabase!
          .from("profiles")
          .upsert({ id: userId, display_name: pendingName });
        if (!error) localStorage.removeItem(PENDING_DISPLAY_NAME_KEY);
      }
      // Consentimentos aceitos no cadastro, aguardando a primeira sessão.
      const raw = localStorage.getItem(PENDING_CONSENTS_KEY);
      if (raw) {
        try {
          const pending = JSON.parse(raw) as Partial<Record<ConsentKind, boolean>>;
          const rows = (Object.entries(pending) as [ConsentKind, boolean][]).map(
            ([kind, granted]) => ({
              user_id: userId,
              kind,
              granted,
              version: CONSENT_VERSION,
            }),
          );
          if (rows.length) {
            const { error } = await supabase!.from("consents").insert(rows);
            if (!error) localStorage.removeItem(PENDING_CONSENTS_KEY);
          } else localStorage.removeItem(PENDING_CONSENTS_KEY);
        } catch {
          localStorage.removeItem(PENDING_CONSENTS_KEY);
        }
      }
    }

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) void sync(data.user.id);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) void sync(session.user.id);
      if (event === "SIGNED_OUT") {
        localStorage.removeItem(PREFERRED_TRANSLATION_KEY);
        delete document.documentElement.dataset.theme;
      }
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);
  return null;
}

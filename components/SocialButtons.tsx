"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorPt, safeNext } from "@/lib/auth";

// Google é o provedor social da Fase 1 (OAuth via Supabase).
// Telefone/SMS, Apple e Microsoft aparecem como "em breve", sem simular login.
export default function SocialButtons({ next }: { next?: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function entrarComGoogle() {
    const supabase = supabaseBrowser();
    if (!supabase) {
      setError("Login ainda não configurado neste ambiente (Supabase sem variáveis).");
      return;
    }
    setBusy(true);
    setError("");
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      setError(authErrorPt(error.message));
      setBusy(false);
    }
    // Sem erro, o navegador é redirecionado para o Google.
  }

  return (
    <div className="social">
      <button type="button" className="btn-google" onClick={entrarComGoogle} disabled={busy}>
        {busy ? "Abrindo o Google…" : "Continuar com Google"}
      </button>
      <button type="button" disabled title="Chega numa próxima fase">
        Continuar com telefone (SMS) — em breve
      </button>
      <button type="button" disabled title="Chega numa próxima fase">
        Continuar com Apple — em breve
      </button>
      <button type="button" disabled title="Chega numa próxima fase">
        Continuar com Microsoft — em breve
      </button>
      {error && (
        <p className="erro" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

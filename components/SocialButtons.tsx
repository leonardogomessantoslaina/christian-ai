"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorPt, safeNext } from "@/lib/auth";

// Google é o provedor social (OAuth via Supabase). Decisão do Leonardo:
// só Google e e-mail por enquanto — sem botões Apple/Microsoft.
export default function SocialButtons({
  next,
  beforeGoogle,
}: {
  next?: string;
  beforeGoogle?: () => string | null;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function entrarComGoogle() {
    const validationError = beforeGoogle?.();
    if (validationError) {
      setError(validationError);
      return;
    }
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
      {error && (
        <p className="erro" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

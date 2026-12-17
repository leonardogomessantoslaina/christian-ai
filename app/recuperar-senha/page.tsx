"use client";
import { useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorPt, validateEmail } from "@/lib/auth";

export default function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    const supabase = supabaseBrowser();
    if (!supabase)
      return setError("Recuperação ainda não configurada neste ambiente (Supabase sem variáveis).");
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/redefinir-senha`,
    });
    setBusy(false);
    if (error) return setError(authErrorPt(error.message));
    setNotice(
      "Se existir uma conta com este e-mail, enviamos um link para redefinir a senha. Confira sua caixa de entrada e o spam.",
    );
  }

  return (
    <>
      <h1>Recuperar senha</h1>
      <div className="card auth-card">
        <form className="auth-form" onSubmit={submit} noValidate>
          <label>
            E-mail da conta
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          {error && (
            <p className="erro" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="ok" role="status">
              {notice}
            </p>
          )}
          <button type="submit" disabled={busy}>
            {busy ? "Enviando…" : "Enviar link de recuperação"}
          </button>
        </form>
        <p className="muted">
          Lembrou a senha? <Link href="/entrar">Entrar</Link>
        </p>
      </div>
    </>
  );
}

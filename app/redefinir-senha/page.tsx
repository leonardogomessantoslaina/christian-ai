"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorPt, validatePassword } from "@/lib/auth";

// Chega aqui pelo link de recuperação (sessão temporária via /auth/callback).
export default function RedefinirSenha() {
  const router = useRouter();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) return setHasSession(false);
    supabase.auth.getUser().then(({ data }) => setHasSession(Boolean(data.user)));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const passwordError = validatePassword(password);
    if (passwordError) return setError(passwordError);
    if (password !== confirm) return setError("As senhas não conferem.");
    const supabase = supabaseBrowser();
    if (!supabase) return setError("Login ainda não configurado neste ambiente.");
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(authErrorPt(error.message));
    router.push("/conta");
    router.refresh();
  }

  return (
    <>
      <h1>Definir nova senha</h1>
      <div className="card auth-card">
        {hasSession === false ? (
          <p>
            Este link de recuperação não está mais válido.{" "}
            <Link href="/recuperar-senha">Peça um novo link</Link>.
          </p>
        ) : (
          <form className="auth-form" onSubmit={submit} noValidate>
            <label>
              Nova senha (mínimo 8 caracteres, letras e números)
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <label>
              Confirmar nova senha
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </label>
            {error && (
              <p className="erro" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy || hasSession === null}>
              {busy ? "Salvando…" : "Salvar nova senha"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}

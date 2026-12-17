"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorPt, safeNext, validateEmail } from "@/lib/auth";
import SocialButtons from "@/components/SocialButtons";

function EntrarForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    if (!password) return setError("Informe sua senha.");
    const supabase = supabaseBrowser();
    if (!supabase)
      return setError("Login ainda não configurado neste ambiente (Supabase sem variáveis).");
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) return setError(authErrorPt(error.message));
    router.push(next);
    router.refresh();
  }

  return (
    <>
      <h1>Entrar</h1>
      <div className="card auth-card">
        <SocialButtons next={next} />
        <p className="muted divisor">ou com e-mail e senha</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label>
            E-mail
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && (
            <p className="erro" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy}>
            {busy ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="muted">
          <Link href="/recuperar-senha">Esqueci minha senha</Link>
          {" · "}
          Ainda não tem conta? <Link href="/cadastro">Criar conta</Link>
        </p>
        <p className="muted">
          <Link href="/privacidade">Política de Privacidade</Link>
          {" · "}
          <Link href="/termos">Termos de Serviço</Link>
        </p>
      </div>
    </>
  );
}

export default function Entrar() {
  return (
    <Suspense>
      <EntrarForm />
    </Suspense>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  CONSENTS,
  CONSENT_VERSION,
  PENDING_CONSENTS_KEY,
  authErrorPt,
  validateEmail,
  validatePassword,
} from "@/lib/auth";
import SocialButtons from "@/components/SocialButtons";
import ConsentCheckboxes, {
  emptyConsents,
  type ConsentState,
} from "@/components/ConsentCheckboxes";

export default function Cadastro() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [consents, setConsents] = useState<ConsentState>(emptyConsents());
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Informe seu nome de exibição.");
    const emailError = validateEmail(email);
    if (emailError) return setError(emailError);
    const passwordError = validatePassword(password);
    if (passwordError) return setError(passwordError);
    if (password !== confirm) return setError("As senhas não conferem.");
    const missing = CONSENTS.filter((c) => c.required && !consents[c.kind]);
    if (missing.length)
      return setError(
        `Para criar a conta, aceite: ${missing.map((c) => c.title).join(", ")}.`,
      );
    const supabase = supabaseBrowser();
    if (!supabase)
      return setError("Cadastro ainda não configurado neste ambiente (Supabase sem variáveis).");

    setBusy(true);
    setError("");
    setNotice("");
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/conta`,
      },
    });
    if (error) {
      setBusy(false);
      return setError(authErrorPt(error.message));
    }

    if (data.session && data.user) {
      // Sessão imediata (confirmação de e-mail desligada no painel):
      // perfil é criado pelo trigger; registramos nome e consentimentos já.
      await supabase
        .from("profiles")
        .upsert({ id: data.user.id, display_name: name.trim() });
      const rows = CONSENTS.map((c) => ({
        user_id: data.user!.id,
        kind: c.kind,
        granted: consents[c.kind],
        version: CONSENT_VERSION,
      }));
      const { error: consentError } = await supabase.from("consents").insert(rows);
      setBusy(false);
      if (consentError) {
        localStorage.setItem(PENDING_CONSENTS_KEY, JSON.stringify(consents));
      }
      router.push("/conta");
      router.refresh();
      return;
    }

    // Confirmação de e-mail ligada: consentimentos ficam pendentes neste
    // aparelho e são gravados no primeiro login (ProfileSync).
    localStorage.setItem(PENDING_CONSENTS_KEY, JSON.stringify(consents));
    setBusy(false);
    setNotice(
      "Conta criada! Enviamos um link de confirmação para o seu e-mail. Abra o link para ativar a conta e entrar.",
    );
  }

  return (
    <>
      <h1>Criar conta</h1>
      <div className="card auth-card">
        <SocialButtons next="/conta" />
        <p className="muted divisor">ou com e-mail e senha</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label>
            Nome de exibição
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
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
            Senha (mínimo 8 caracteres, letras e números)
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Confirmar senha
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <p className="muted">
            Ao criar a conta ou continuar com o Google, você concorda com os{" "}
            <Link href="/termos">Termos de Serviço</Link> e com a{" "}
            <Link href="/privacidade">Política de Privacidade</Link> do Christian AI.
          </p>
          <ConsentCheckboxes value={consents} onChange={setConsents} />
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
            {busy ? "Criando conta…" : "Criar conta"}
          </button>
        </form>
        <p className="muted">
          Já tem conta? <Link href="/entrar">Entrar</Link>
        </p>
      </div>
    </>
  );
}

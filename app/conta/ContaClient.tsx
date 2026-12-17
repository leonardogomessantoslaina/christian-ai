"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import BillingPanel from "@/components/BillingPanel";
import { supabaseBrowser } from "@/lib/supabase/client";
import { TRANSLATIONS } from "@/lib/bible";
import {
  CONSENTS,
  CONSENT_VERSION,
  PREFERRED_TRANSLATION_KEY,
  THEMES,
  authErrorPt,
  type ConsentKind,
  type Profile,
  type ThemeId,
} from "@/lib/auth";

export default function ContaClient({
  email,
  profile,
  consents,
}: {
  email: string;
  profile: Profile;
  consents: Record<ConsentKind, boolean | null>;
}) {
  const router = useRouter();
  const [name, setName] = useState(profile.display_name ?? "");
  const [translation, setTranslation] = useState(profile.preferred_translation);
  const [theme, setTheme] = useState<ThemeId>(profile.theme?.mode ?? "aparelho");
  const [ranking, setRanking] = useState(profile.ranking_opt_in);
  const [consentState, setConsentState] = useState(consents);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");

  async function salvarPerfil(e: React.FormEvent) {
    e.preventDefault();
    const supabase = supabaseBrowser();
    if (!supabase) return setError("Login ainda não configurado neste ambiente.");
    setBusy(true);
    setError("");
    setMessage("");
    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: profile.id,
        display_name: name.trim() || null,
        preferred_translation: translation,
        theme: { mode: theme },
        ranking_opt_in: ranking,
      });
    setBusy(false);
    if (error) return setError(authErrorPt(error.message));
    localStorage.setItem(PREFERRED_TRANSLATION_KEY, translation);
    if (theme === "claro" || theme === "escuro")
      document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
    setMessage("Perfil salvo.");
    router.refresh();
  }

  async function alternarConsentimento(kind: ConsentKind, granted: boolean) {
    const supabase = supabaseBrowser();
    if (!supabase) return setError("Login ainda não configurado neste ambiente.");
    setError("");
    setMessage("");
    const { error } = await supabase.from("consents").insert({
      user_id: profile.id,
      kind,
      granted,
      version: CONSENT_VERSION,
    });
    if (error) return setError(authErrorPt(error.message));
    setConsentState((s) => ({ ...s, [kind]: granted }));
    setMessage(
      granted ? "Consentimento registrado." : "Consentimento revogado e registrado.",
    );
  }

  async function sair() {
    const supabase = supabaseBrowser();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function excluirConta() {
    if (confirmDelete.trim().toUpperCase() !== "EXCLUIR") {
      setError('Para confirmar, digite EXCLUIR no campo abaixo.');
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/conta/excluir", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authUserDeleted?: boolean;
        warning?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setBusy(false);
        return setError(data.error ?? "Não foi possível excluir a conta agora.");
      }
      const supabase = supabaseBrowser();
      if (supabase) await supabase.auth.signOut();
      if (data.warning) {
        // Dados apagados, mas o usuário de autenticação restou (sem service_role).
        alert(data.warning);
      }
      router.push("/");
      router.refresh();
    } catch {
      setBusy(false);
      setError("Falha de conexão ao excluir a conta. Tente de novo.");
    }
  }

  return (
    <>
      <div className="card">
        <h2>Perfil</h2>
        <p className="muted">Conta: {email}</p>
        <form className="auth-form" onSubmit={salvarPerfil}>
          <label>
            Nome de exibição
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Tradução preferida
            <select value={translation} onChange={(e) => setTranslation(e.target.value)}>
              {TRANSLATIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.license}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tema
            <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeId)}>
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="consent">
            <input
              type="checkbox"
              checked={ranking}
              onChange={(e) => setRanking(e.target.checked)}
            />
            <span>Participar de rankings de leitura (opcional, desligado por padrão)</span>
          </label>
          <button type="submit" disabled={busy}>
            {busy ? "Salvando…" : "Salvar perfil"}
          </button>
        </form>
      </div>

      <BillingPanel />

      <div className="card">
        <h2>Consentimentos (LGPD)</h2>
        <p className="muted">
          Cada alteração é registrada com data e versão ({CONSENT_VERSION}).
          Revogar um consentimento obrigatório pode limitar o uso do app.
        </p>
        {CONSENTS.map((c) => (
          <div key={c.kind} className="consent-row">
            <p>
              <strong>{c.title}.</strong> {c.text}
              <br />
              <span className="muted">
                Estado atual:{" "}
                {consentState[c.kind] === null
                  ? "ainda não registrado"
                  : consentState[c.kind]
                    ? "autorizado"
                    : "revogado"}
              </span>
            </p>
            {consentState[c.kind] ? (
              <button type="button" onClick={() => alternarConsentimento(c.kind, false)}>
                Revogar
              </button>
            ) : (
              <button type="button" onClick={() => alternarConsentimento(c.kind, true)}>
                Autorizar
              </button>
            )}
          </div>
        ))}
      </div>

      {message && (
        <p className="ok" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="erro" role="alert">
          {error}
        </p>
      )}

      <div className="card">
        <h2>Sessão</h2>
        <button type="button" onClick={sair}>
          Sair da conta
        </button>
      </div>

      <div className="card danger">
        <h2>Excluir minha conta</h2>
        <p>
          Apaga seu perfil, consentimentos, progresso de leitura, anotações,
          destaques, planos, medalhas, estudos e grupos que você criou.
          Esta ação não tem volta.
        </p>
        <label>
          Digite EXCLUIR para confirmar
          <input
            value={confirmDelete}
            onChange={(e) => setConfirmDelete(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button type="button" className="btn-danger" onClick={excluirConta} disabled={busy}>
          {busy ? "Excluindo…" : "Excluir minha conta e meus dados"}
        </button>
      </div>
    </>
  );
}

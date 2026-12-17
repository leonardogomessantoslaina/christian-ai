"use client";
import { useEffect, useState } from "react";

interface BillingState {
  premiumEnabled: boolean;
  donationsCheckoutEnabled: boolean;
  pixDonationKey: string | null;
  premium: boolean;
  subscription: {
    plan: string;
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    lastPaymentStatus: string | null;
  } | null;
}

export default function BillingPanel() {
  const [state, setState] = useState<BillingState | null>(null);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/billing/premium/status", { cache: "no-store" });
    if (res.ok) setState((await res.json()) as BillingState);
  }
  useEffect(() => {
    void load();
  }, []);

  async function assinar(plan: "mensal" | "anual") {
    setError("");
    setMessage("");
    if (!adult) {
      setError("Confirme que você tem 18 anos ou mais para assinar o Premium.");
      return;
    }
    setBusy(plan);
    try {
      const res = await fetch("/api/billing/premium/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, adultDeclaration: true }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error ?? "Não foi possível abrir o checkout agora.");
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError("Falha de conexão ao abrir o checkout.");
    } finally {
      setBusy("");
    }
  }

  async function cancelar() {
    setError("");
    setMessage("");
    setBusy("cancelar");
    try {
      const res = await fetch("/api/billing/premium/cancel", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Não foi possível cancelar agora.");
        return;
      }
      setMessage("Cancelamento registrado. O acesso já pago vale até o fim do período.");
      await load();
    } catch {
      setError("Falha de conexão ao cancelar.");
    } finally {
      setBusy("");
    }
  }

  const enabled = state?.premiumEnabled ?? false;
  const premium = state?.premium ?? false;
  const periodEnd = state?.subscription?.currentPeriodEnd
    ? new Date(state.subscription.currentPeriodEnd).toLocaleDateString("pt-BR")
    : null;

  return (
    <div className="card">
      <h2>Premium</h2>
      {!enabled ? (
        <p className="muted">
          Em breve: R$ 9,90/mês ou R$ 79,90/ano pelo Mercado Pago. A cobrança
          ainda não está aberta e nenhum pagamento é coletado aqui.
        </p>
      ) : premium ? (
        <>
          <p>
            Premium ativo{periodEnd ? ` até ${periodEnd}` : ""}.
            {state?.subscription?.cancelAtPeriodEnd
              ? " Cancelamento já registrado; não haverá nova cobrança."
              : ""}
          </p>
          {!state?.subscription?.cancelAtPeriodEnd && (
            <button type="button" onClick={cancelar} disabled={busy === "cancelar"}>
              {busy === "cancelar" ? "Cancelando…" : "Cancelar renovação"}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="muted">
            Estudos com IA, esboços assistidos, grupos ilimitados e
            personalização completa. O Premium cobra recursos do aplicativo,
            nunca texto bíblico protegido.
          </p>
          <label className="consent">
            <input
              type="checkbox"
              checked={adult}
              onChange={(e) => setAdult(e.target.checked)}
            />
            <span>Declaro que tenho 18 anos ou mais.</span>
          </label>
          <div className="hero-cta">
            <button type="button" onClick={() => assinar("mensal")} disabled={busy !== ""}>
              {busy === "mensal" ? "Abrindo…" : "Assinar mensal — R$ 9,90"}
            </button>
            <button type="button" onClick={() => assinar("anual")} disabled={busy !== ""}>
              {busy === "anual" ? "Abrindo…" : "Assinar anual — R$ 79,90"}
            </button>
          </div>
          <p className="muted">
            O pagamento acontece no checkout seguro do Mercado Pago. O Premium
            só é liberado após a confirmação no servidor.
          </p>
        </>
      )}
      {message && <p className="ok" role="status">{message}</p>}
      {error && <p className="erro" role="alert">{error}</p>}
    </div>
  );
}

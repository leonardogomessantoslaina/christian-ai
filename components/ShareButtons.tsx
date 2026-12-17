"use client";
import { useState } from "react";

// Compartilhar a página de apresentação: WhatsApp, copiar link e
// compartilhamento nativo do aparelho (Web Share API, com fallback p/ copiar).
const SHARE_TEXT =
  "Conheça o Brasa & Verso IA: leia a Bíblia em 165 traduções (24 em português), compare versões, siga planos de leitura, ganhe medalhas e estude em grupo. Comece grátis:";

export default function ShareButtons({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const full = `${SHARE_TEXT} ${url}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(full)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function nativeShare() {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ title: "Brasa & Verso IA", text: SHARE_TEXT, url });
        return;
      } catch {
        /* usuário cancelou ou não suportado: cai para copiar */
      }
    }
    await copy();
  }

  return (
    <div className="share-row" role="group" aria-label="Compartilhar o Brasa & Verso IA">
      <a className="btn btn-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">
        Compartilhar no WhatsApp
      </a>
      <button type="button" className="btn btn-ghost" onClick={copy}>
        {copied ? "Link copiado ✓" : "Copiar link"}
      </button>
      <button type="button" className="btn btn-ghost" onClick={nativeShare}>
        Compartilhar…
      </button>
    </div>
  );
}

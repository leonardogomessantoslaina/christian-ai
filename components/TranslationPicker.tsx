"use client";
import { useMemo, useState } from "react";
import { CATALOG, PT_GUIDE, UNAVAILABLE_GUIDE } from "@/lib/catalog";

export default function TranslationPicker({ value, onChange, label = "Tradução" }:
  { value: string; onChange: (code: string) => void; label?: string }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const groups = useMemo(() => {
    const term = q.toLowerCase();
    const filtered = CATALOG.filter(t => !term ||
      t.code.toLowerCase().includes(term) || t.name.toLowerCase().includes(term) ||
      t.language.toLowerCase().includes(term));
    const map = new Map<string, typeof filtered>();
    for (const t of filtered) {
      if (!map.has(t.language)) map.set(t.language, []);
      map.get(t.language)!.push(t);
    }
    return [...map.entries()].sort((a, b) =>
      (a[0] === "Portuguese" ? -1 : b[0] === "Portuguese" ? 1 : a[0].localeCompare(b[0])));
  }, [q]);
  const current = CATALOG.find(t => t.code === value);
  const ptCount = CATALOG.filter(t => t.language === "Portuguese").length;
  return (
    <div className="picker">
      <label>{label} — {CATALOG.length} no catálogo, {ptCount} em português
        <button type="button" className="picker-btn" onClick={() => setOpen(!open)}>
          {current ? `${current.code} — ${current.name}` : value} {open ? "▲" : "▼"}
        </button>
      </label>
      {open && (
        <div className="picker-panel card">
          <input placeholder="Buscar tradução, código ou idioma…" value={q}
            onChange={e => setQ(e.target.value)} autoFocus />
          <div className="picker-list">
            {groups.map(([lang, list]) => (
              <div key={lang}>
                <h3>{lang === "Portuguese" ? "Português" : lang} ({list.length})</h3>
                {list.map(t => (
                  <button key={t.code + t.source} type="button" disabled={t.unavailable}
                    className={"picker-item" + (t.code === value ? " selected" : "")}
                    onClick={() => { onChange(t.code); setOpen(false); }}>
                    <strong>{t.code}</strong> — {t.name}
                    {t.license ? <span className="muted"> · {t.license}</span> : null}
                    {t.unavailable ? <span className="muted"> · texto não liberado na fonte livre</span> : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <details>
            <summary>Guia de estilos em português</summary>
            {PT_GUIDE.map(g => (
              <p key={g.style}><strong>{g.style}</strong>: {g.note} Ex.: {g.codes.join(", ")}.</p>
            ))}
            <p><strong>Sem texto liberado</strong> (direitos do editor, não aparecem para leitura):</p>
            <ul>{UNAVAILABLE_GUIDE.map(u => <li key={u}>{u}</li>)}</ul>
          </details>
          <p className="muted">Textos servidos pela fonte pública bolls.life e, nas traduções livres,
            pela bible-api.com, com crédito junto ao texto. Traduções protegidas dependem de licença
            do editor para uso público/comercial — trate o uso atual como leitura pessoal/estudo.</p>
        </div>
      )}
    </div>
  );
}

"use client";
import { useState } from "react";
import { useAppState, update, newId, type Outline } from "@/lib/store";

const empty = { theme: "", baseText: "", points: "", conclusion: "", appeal: "" };
const asText = (o: Outline) =>
  `${o.theme}\nTexto-base: ${o.baseText}\n\nPontos:\n${o.points}\n\nConclusão:\n${o.conclusion}\n\nApelo:\n${o.appeal}`;

export default function Esbocos() {
  const state = useAppState();
  const [form, setForm] = useState(empty);
  const [copied, setCopied] = useState("");
  const set = (k: keyof typeof empty) => (e: any) => setForm({ ...form, [k]: e.target.value });
  return (<>
    <h1>Esboços de pregação</h1>
    <div className="card">
      <h2>Novo esboço</h2>
      <form className="auth-form" onSubmit={e => { e.preventDefault(); if (!form.theme.trim()) return;
        update(s => ({ ...s, outlines: [{ id: newId(), ...form, createdAt: new Date().toISOString() }, ...s.outlines] }));
        setForm(empty); }}>
        <label>Tema<input value={form.theme} onChange={set("theme")} placeholder="Ex.: A fé que move montanhas" /></label>
        <label>Texto-base<input value={form.baseText} onChange={set("baseText")} placeholder="Ex.: Hebreus 11:1-6" /></label>
        <label>Pontos<textarea rows={6} value={form.points} onChange={set("points")}
          placeholder={"1. …\n2. …\n3. …"} /></label>
        <label>Conclusão<textarea rows={3} value={form.conclusion} onChange={set("conclusion")} /></label>
        <label>Apelo<textarea rows={3} value={form.appeal} onChange={set("appeal")} /></label>
        <div className="row">
          <button type="submit">Salvar esboço</button>
          <button type="button" disabled title="IA na fase 4">Ajuda da IA (fase 4)</button>
        </div>
      </form>
    </div>
    <div className="card">
      <h2>Meus esboços ({state.outlines.length})</h2>
      {state.outlines.length === 0 && <p className="muted">Nenhum esboço ainda.</p>}
      {state.outlines.map(o => (
        <div key={o.id} className="consent-row">
          <p><strong>{o.theme}</strong><br /><span className="muted">Texto-base: {o.baseText}</span><br />
            <span style={{ whiteSpace: "pre-wrap" }}>{o.points}</span></p>
          <div className="row">
            <button type="button" onClick={async () => {
              await navigator.clipboard.writeText(asText(o)); setCopied(o.id);
            }}>{copied === o.id ? "Copiado ✓" : "Copiar texto"}</button>
            <button type="button" onClick={() => update(s => ({ ...s, outlines: s.outlines.filter(x => x.id !== o.id) }))}>Excluir</button>
          </div>
        </div>
      ))}
    </div>
  </>);
}

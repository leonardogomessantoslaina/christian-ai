"use client";
import { useState } from "react";
import { useAppState, update, newId } from "@/lib/store";

export default function Estudos() {
  const state = useAppState();
  const [kind, setKind] = useState("tema");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  return (<>
    <h1>Estudos bíblicos</h1>
    <div className="card">
      <h2>Buscar estudo com IA</h2>
      <p>A estrutura está pronta — tema, passagem ou pergunta, com biblioteca dos estudos salvos —
        mas a IA de estudos entra na <strong>fase 4</strong>, quando a chave do provedor for configurada
        no servidor. Até lá, nenhum texto é inventado: versículos sempre vêm da fonte bíblica,
        nunca gerados. Você já pode escrever e salvar seus estudos abaixo.</p>
      <div className="row">
        <label>Tipo
          <select value={kind} onChange={e => setKind(e.target.value)}>
            <option value="tema">Tema</option><option value="passagem">Passagem</option><option value="pergunta">Pergunta</option>
          </select></label>
        <input placeholder="Ex.: a fé em Hebreus 11" value={title} onChange={e => setTitle(e.target.value)} />
        <button type="button" disabled title="IA na fase 4">Gerar com IA (fase 4)</button>
      </div>
    </div>
    <div className="card">
      <h2>Novo estudo</h2>
      <form className="auth-form" onSubmit={e => { e.preventDefault(); if (!title.trim() || !body.trim()) return;
        update(s => ({ ...s, studies: [{ id: newId(), kind, title: title.trim(), body: body.trim(), createdAt: new Date().toISOString() }, ...s.studies] }));
        setTitle(""); setBody(""); }}>
        <label>Título<input value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label>Estudo<textarea rows={8} value={body} onChange={e => setBody(e.target.value)}
          placeholder="Texto do estudo, referências, aplicação, oração…" /></label>
        <button type="submit">Salvar na biblioteca</button>
      </form>
    </div>
    <div className="card">
      <h2>Biblioteca ({state.studies.length})</h2>
      {state.studies.length === 0 && <p className="muted">Nenhum estudo salvo ainda.</p>}
      {state.studies.map(s => (
        <div key={s.id} className="consent-row">
          <p><strong>{s.title}</strong> <span className="muted">({s.kind} · {new Date(s.createdAt).toLocaleDateString("pt-BR")})</span><br />
            <span style={{ whiteSpace: "pre-wrap" }}>{s.body}</span></p>
          <button type="button" onClick={() => update(x => ({ ...x, studies: x.studies.filter(y => y.id !== s.id) }))}>Excluir</button>
        </div>
      ))}
    </div>
  </>);
}

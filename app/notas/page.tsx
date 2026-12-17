"use client";
import Link from "next/link";
import { BOOKS } from "@/lib/bible";
import { useAppState, update, newId } from "@/lib/store";
import { useState } from "react";

const ref = (book?: string, chapter?: number, verse?: number) =>
  book ? `${BOOKS.find(b => b.id === book)?.name ?? book} ${chapter ?? ""}${verse ? ":" + verse : ""}` : "Nota livre";

export default function Notas() {
  const state = useAppState();
  const [text, setText] = useState("");
  const readChapters = state.readMarks.filter(r => !r.verse);
  const readVerses = state.readMarks.filter(r => r.verse);
  return (<>
    <h1>Notas, destaques e lidos</h1>
    <p className="muted">Progresso: {new Set(readChapters.map(r => `${r.book}:${r.chapter}`)).size}/1189 capítulos.</p>
    <div className="card">
      <h2>Nova nota</h2>
      <form onSubmit={e => { e.preventDefault(); if (!text.trim()) return;
        update(s => ({ ...s, notes: [{ id: newId(), body: text.trim(), createdAt: new Date().toISOString() }, ...s.notes] }));
        setText(""); }}>
        <input placeholder="Escreva sua nota…" value={text} onChange={e => setText(e.target.value)} />
        <button type="submit">Salvar</button>
      </form>
    </div>
    <div className="card">
      <h2>Notas ({state.notes.length})</h2>
      {state.notes.length === 0 && <p className="muted">Nenhuma nota ainda. No leitor, toque num versículo para anotar.</p>}
      {state.notes.map(n => (
        <div key={n.id} className="consent-row">
          <p><strong>{ref(n.book, n.chapter, n.verse)}</strong><br />{n.body}<br />
            <span className="muted">{new Date(n.createdAt).toLocaleString("pt-BR")}</span></p>
          <button type="button" onClick={() => update(s => ({ ...s, notes: s.notes.filter(x => x.id !== n.id) }))}>Excluir</button>
        </div>
      ))}
    </div>
    <div className="card">
      <h2>Destaques ({state.highlights.length})</h2>
      {state.highlights.map((h, i) => (
        <p key={i}><span className="swatch" style={{ background: h.color, display: "inline-block" }} />{" "}
          <Link href={`/ler?livro=${h.book}&capitulo=${h.chapter}&versiculo=${h.verse}&traducao=${h.translation}`}>
            {ref(h.book, h.chapter, h.verse)}</Link> <span className="muted">({h.translation})</span></p>
      ))}
    </div>
    <div className="card">
      <h2>Capítulos lidos ({readChapters.length})</h2>
      <div className="chips">
        {readChapters.map((r, i) => (
          <Link key={i} className="chip" style={{ background: r.color, color: "#fff" }}
            href={`/ler?livro=${r.book}&capitulo=${r.chapter}`}>{ref(r.book, r.chapter)} ✓</Link>
        ))}
      </div>
      <h2>Versículos lidos ({readVerses.length})</h2>
      <div className="chips">
        {readVerses.map((r, i) => (
          <Link key={i} className="chip" style={{ borderLeft: `6px solid ${r.color}` }}
            href={`/ler?livro=${r.book}&capitulo=${r.chapter}&versiculo=${r.verse}`}>{ref(r.book, r.chapter, r.verse)} ✓</Link>
        ))}
      </div>
    </div>
  </>);
}

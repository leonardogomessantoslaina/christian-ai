"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BOOKS } from "@/lib/bible";
import { fetchChapterAny, translationByCode, type VerseText } from "@/lib/reader";
import { useAppState } from "@/lib/store";
import TranslationPicker from "@/components/TranslationPicker";

function CompararInner() {
  const sp = useSearchParams();
  const state = useAppState();
  const [bookId, setBookId] = useState(sp.get("livro") || "JHN");
  const [chapter, setChapter] = useState(parseInt(sp.get("capitulo") || "3", 10) || 3);
  const [codes, setCodes] = useState<string[]>(["ARA", "NVT", "NTLH"]);
  const [data, setData] = useState<Record<string, VerseText[] | string>>({});
  const book = BOOKS.find(b => b.id === bookId) ?? BOOKS[42];
  void state;

  useEffect(() => {
    let cancel = false;
    codes.forEach(async code => {
      const t = translationByCode(code);
      if (!t) return;
      try {
        const v = await fetchChapterAny(t, book, Math.min(chapter, book.chapters));
        if (!cancel) setData(d => ({ ...d, [code]: v }));
      } catch (e: any) {
        if (!cancel) setData(d => ({ ...d, [code]: e.message }));
      }
    });
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codes.join(","), bookId, chapter]);

  const maxVerse = Math.max(0, ...codes.map(c => Array.isArray(data[c]) ? (data[c] as VerseText[]).length : 0));
  return (<>
    <h1>Comparador de versões</h1>
    <p className="muted">O mesmo capítulo lado a lado nas traduções que você escolher.</p>
    <div className="row">
      <label>Livro
        <select value={bookId} onChange={e => { setBookId(e.target.value); setChapter(1); }}>
          <optgroup label="Antigo Testamento">{BOOKS.filter(b => b.testament === "AT").map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</optgroup>
          <optgroup label="Novo Testamento">{BOOKS.filter(b => b.testament === "NT").map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</optgroup>
        </select></label>
      <label>Capítulo
        <input type="number" min={1} max={book.chapters} value={chapter}
          onChange={e => setChapter(Math.min(book.chapters, Math.max(1, parseInt(e.target.value, 10) || 1)))} /></label>
    </div>
    {codes.map((code, i) => (
      <div key={i} className="row">
        <TranslationPicker label={`Versão ${i + 1}`} value={code}
          onChange={c => setCodes(codes.map((x, j) => j === i ? c : x))} />
        {codes.length > 2 && <button type="button" onClick={() => setCodes(codes.filter((_, j) => j !== i))}>Remover</button>}
      </div>
    ))}
    {codes.length < 5 && <button type="button" onClick={() => setCodes([...codes, "KJA"])}>+ Adicionar versão</button>}
    <div className="card">
      <h2>{book.name} {chapter}</h2>
      <div className="compare" style={{ gridTemplateColumns: `repeat(${codes.length}, minmax(220px, 1fr))` }}>
        {codes.map(code => {
          const t = translationByCode(code);
          const v = data[code];
          return (
            <div key={code} className="compare-col">
              <h3>{code} — {t?.name}</h3>
              {typeof v === "string" ? <p className="erro">{v}</p>
                : !v ? <p>Carregando…</p>
                : (v as VerseText[]).map(x => <p key={x.verse} className="verse"><sup>{x.verse}</sup>{x.text}</p>)}
            </div>
          );
        })}
      </div>
      {maxVerse === 0 && <p className="muted">Carregando as versões…</p>}
      <p className="muted">Fonte: bolls.life / bible-api.com. Traduções protegidas dependem de licença do editor para uso público/comercial.</p>
    </div>
  </>);
}
export default function Comparar() { return <Suspense><CompararInner /></Suspense>; }

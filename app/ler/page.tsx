"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BOOKS } from "@/lib/bible";
import { CATEGORIES, fetchChapterAny, parseReference, searchKeyword, translationByCode, type SearchHit, type VerseText } from "@/lib/reader";
import { useAppState, update, newId } from "@/lib/store";
import { HIGHLIGHT_COLORS, READ_COLORS } from "@/lib/themes";
import TranslationPicker from "@/components/TranslationPicker";

function LerInner() {
  const sp = useSearchParams();
  const state = useAppState();
  const [code, setCode] = useState(sp.get("traducao") || "");
  const [bookId, setBookId] = useState(sp.get("livro") || "JHN");
  const [chapter, setChapter] = useState(parseInt(sp.get("capitulo") || "3", 10) || 3);
  const [verses, setVerses] = useState<VerseText[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [selected, setSelected] = useState<number | null>(parseInt(sp.get("versiculo") || "", 10) || null);
  const [noteText, setNoteText] = useState("");
  const book = BOOKS.find(b => b.id === bookId) ?? BOOKS[42];
  const translation = translationByCode(code || state.settings.defaultTranslation) ?? translationByCode("ARA")!;
  const effectiveCode = code || state.settings.defaultTranslation;

  useEffect(() => {
    let cancel = false;
    setLoading(true); setError("");
    fetchChapterAny(translation, book, Math.min(chapter, book.chapters))
      .then(v => { if (!cancel) setVerses(v); })
      .catch(e => { if (!cancel) { setVerses([]); setError(e.message); } })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveCode, bookId, chapter]);

  const readChapters = useMemo(() => new Set(
    state.readMarks.filter(r => !r.verse).map(r => `${r.book}:${r.chapter}`)), [state.readMarks]);
  const chapterMark = state.readMarks.find(r => r.book === bookId && r.chapter === chapter && !r.verse);

  async function doSearch() {
    const ref = parseReference(query);
    if (ref) { setBookId(ref.book.id); setChapter(ref.chapter); setSelected(ref.verse ?? null); setHits(null); return; }
    try { setHits(await searchKeyword(translation, query)); setError(""); }
    catch (e: any) { setError(e.message); }
  }
  const go = (b: string, c: number, v?: number) => { setBookId(b); setChapter(c); setSelected(v ?? null); setHits(null); };

  return (<>
    <h1>Leitor bíblico</h1>
    <p className="muted">Progresso de leitura: {readChapters.size}/1189 capítulos marcados como lidos.</p>
    <TranslationPicker value={effectiveCode} onChange={setCode} />
    <form onSubmit={e => { e.preventDefault(); void doSearch(); }} className="searchbar">
      <input placeholder="Buscar referência (João 3:16) ou palavra (amor, fé, graça…)"
        value={query} onChange={e => setQuery(e.target.value)} />
      <button type="submit">Buscar</button>
    </form>
    {hits && (
      <div className="card"><h2>Resultados ({hits.length})</h2>
        {hits.map((h, i) => (
          <p key={i}><button type="button" className="linklike" onClick={() => go(h.book.id, h.chapter, h.verse)}>
            <strong>{h.book.name} {h.chapter}:{h.verse}</strong></button> — {h.text}</p>
        ))}
      </div>
    )}
    <div className="card">
      <h2>Livros</h2>
      {CATEGORIES.map(cat => (
        <div key={cat.name}>
          <h3>{cat.name}</h3>
          <div className="chips">
            {cat.books.map(id => {
              const b = BOOKS.find(x => x.id === id)!;
              return <button key={id} type="button" className={"chip" + (id === bookId ? " selected" : "")}
                onClick={() => go(id, 1)}>{b.name}</button>;
            })}
          </div>
        </div>
      ))}
      <h3>{book.name} — capítulos</h3>
      <div className="chips">
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map(c => {
          const mark = state.readMarks.find(r => r.book === bookId && r.chapter === c && !r.verse);
          return <button key={c} type="button" className={"chip num" + (c === chapter ? " selected" : "")}
            style={mark ? { background: mark.color, color: "#fff" } : undefined}
            onClick={() => go(bookId, c)}>{c}{mark ? " ✓" : ""}</button>;
        })}
      </div>
    </div>
    <div className="card">
      <h2>{book.name} {chapter} <span className="muted">· {translation.code} — {translation.name}</span></h2>
      <div className="row">
        <button type="button" disabled={chapter <= 1} onClick={() => go(bookId, chapter - 1)}>← Anterior</button>
        <button type="button" disabled={chapter >= book.chapters} onClick={() => go(bookId, chapter + 1)}>Próximo →</button>
        <Link href={`/comparar?livro=${bookId}&capitulo=${chapter}`}>Comparar versões</Link>
      </div>
      <div className="row">
        <span>Marcar capítulo como lido:</span>
        {READ_COLORS.map(c => (
          <button key={c} type="button" aria-label={"lido " + c} className="swatch"
            style={{ background: c, outline: chapterMark?.color === c ? "3px solid var(--text)" : "none" }}
            onClick={() => update(s => ({ ...s, readMarks: [
              ...s.readMarks.filter(r => !(r.book === bookId && r.chapter === chapter && !r.verse)),
              ...(chapterMark?.color === c ? [] : [{ book: bookId, chapter, color: c, translation: effectiveCode, at: new Date().toISOString() }]),
            ] }))} />
        ))}
      </div>
      {loading && <p>Carregando…</p>}
      {error && <p className="erro">{error}</p>}
      {verses.map(v => {
        const hl = state.highlights.find(h => h.book === bookId && h.chapter === chapter && h.verse === v.verse);
        const rm = state.readMarks.find(r => r.book === bookId && r.chapter === chapter && r.verse === v.verse);
        return (
          <p key={v.verse} className={"verse" + (selected === v.verse ? " focus" : "")}
            style={{ background: hl ? hl.color + "66" : undefined, borderLeft: rm ? `5px solid ${rm.color}` : undefined }}
            onClick={() => setSelected(selected === v.verse ? null : v.verse)}>
            <sup>{v.verse}</sup>{v.text}{rm ? " ✓" : ""}
          </p>
        );
      })}
      <p className="muted">Toque num versículo para destacar, anotar ou marcar como lido.
        Fonte: {translation.source === "bolls" ? "bolls.life" : "bible-api.com"}
        {translation.license ? ` · ${translation.license}` : ""}. Traduções protegidas dependem de
        licença do editor para uso público/comercial.</p>
      {selected && (
        <div className="verse-tools">
          <h3>{book.name} {chapter}:{selected}</h3>
          <div className="row"><span>Destaque:</span>
            {HIGHLIGHT_COLORS.map(c => (
              <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={"destaque " + c}
                onClick={() => update(s => ({ ...s, highlights: [
                  ...s.highlights.filter(h => !(h.book === bookId && h.chapter === chapter && h.verse === selected)),
                  { book: bookId, chapter, verse: selected, color: c, translation: effectiveCode },
                ] }))} />
            ))}
            <button type="button" onClick={() => update(s => ({ ...s,
              highlights: s.highlights.filter(h => !(h.book === bookId && h.chapter === chapter && h.verse === selected)) }))}>
              Remover destaque</button>
          </div>
          <div className="row"><span>Lido:</span>
            {READ_COLORS.map(c => (
              <button key={c} type="button" className="swatch" style={{ background: c }} aria-label={"lido " + c}
                onClick={() => update(s => ({ ...s, readMarks: [
                  ...s.readMarks.filter(r => !(r.book === bookId && r.chapter === chapter && r.verse === selected)),
                  { book: bookId, chapter, verse: selected, color: c, translation: effectiveCode, at: new Date().toISOString() },
                ] }))} />
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); if (!noteText.trim()) return;
            update(s => ({ ...s, notes: [{ id: newId(), book: bookId, chapter, verse: selected, body: noteText.trim(), createdAt: new Date().toISOString() }, ...s.notes] }));
            setNoteText(""); }}>
            <input placeholder="Nota sobre este versículo…" value={noteText} onChange={e => setNoteText(e.target.value)} />
            <button type="submit">Salvar nota</button>
          </form>
          {state.notes.filter(n => n.book === bookId && n.chapter === chapter && n.verse === selected)
            .map(n => <p key={n.id} className="note">📝 {n.body}</p>)}
        </div>
      )}
    </div>
  </>);
}
export default function Ler() { return <Suspense><LerInner /></Suspense>; }

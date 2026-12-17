"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { BOOKS } from "@/lib/bible";
import { CATALOG } from "@/lib/catalog";
import { fetchChapterAny, translationByCode, verseOfDay } from "@/lib/reader";
import { useAppState } from "@/lib/store";

export default function Home() {
  const state = useAppState();
  const vod = verseOfDay();
  const book = BOOKS.find(b => b.id === vod.book)!;
  const [text, setText] = useState("");
  const code = state.settings.defaultTranslation;
  useEffect(() => {
    const t = translationByCode(code) ?? translationByCode("ARA")!;
    fetchChapterAny(t, book, vod.chapter)
      .then(vs => setText(vs.find(v => v.verse === vod.verse)?.text ?? ""))
      .catch(() => setText(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);
  const readCount = new Set(state.readMarks.filter(r => !r.verse).map(r => `${r.book}:${r.chapter}`)).size;
  const pt = CATALOG.filter(t => t.language === "Portuguese").length;
  // Porta de entrada para quem chega deslogado: convite para conhecer/criar conta,
  // sem mudar a home de quem já usa o app.
  const [loggedOut, setLoggedOut] = useState(false);
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) { setLoggedOut(true); return; }
    sb.auth.getUser().then(({ data }) => setLoggedOut(!data.user));
  }, []);
  return (<>
    <h1>Brasa & Verso IA</h1>
    {loggedOut && (
      <div className="card hero" style={{ textAlign: "center" }}>
        <p className="hero-tagline">
          Leia, compare e estude a Bíblia em <strong>{CATALOG.length} traduções</strong>,
          com planos, medalhas e grupos de estudo — grátis para começar.
        </p>
        <div className="hero-cta">
          <Link className="btn btn-primary" href="/cadastro">Começar grátis</Link>
          <Link className="btn btn-ghost" href="/apresentacao">Conhecer o Brasa & Verso IA</Link>
        </div>
      </div>
    )}
    <div className="card vod">
      <p className="muted">Versículo do dia · {code}</p>
      <p className="verse big">{text || "Carregando…"}</p>
      <p><strong>{book.name} {vod.chapter}:{vod.verse}</strong> ·{" "}
        <Link href={`/ler?livro=${vod.book}&capitulo=${vod.chapter}&versiculo=${vod.verse}`}>Ler o capítulo →</Link></p>
    </div>
    <p>{CATALOG.length} traduções no catálogo ({pt} em português), comparador de versões,
      16 modelos de plano, destaques, notas, marcas de lido, esboços de pregação,
      estudos e medalhas — como no espaço original, agora com login real.</p>
    <p className="muted">Seu progresso: {readCount}/1189 capítulos lidos · {state.notes.length} notas ·
      {state.highlights.length} destaques · {state.plans.length} planos em andamento.</p>
    <div className="grid">
      <div className="card"><h2>📖 Ler a Bíblia</h2><p>AT e NT por categorias, busca por referência e por palavra.</p><Link href="/ler">Abrir o leitor →</Link></div>
      <div className="card"><h2>🔀 Comparar versões</h2><p>O mesmo capítulo em várias traduções, lado a lado.</p><Link href="/comparar">Comparar →</Link></div>
      <div className="card"><h2>🗓 Planos de leitura</h2><p>11 modelos de Bíblia em 1 ano e mais 5 planos.</p><Link href="/planos">Ver planos →</Link></div>
      <div className="card"><h2>📝 Notas e destaques</h2><p>Suas notas, destaques coloridos e capítulos lidos.</p><Link href="/notas">Abrir →</Link></div>
      <div className="card"><h2>🎙 Esboços de pregação</h2><p>Tema, texto-base, pontos, conclusão e apelo.</p><Link href="/esbocos">Montar esboço →</Link></div>
      <div className="card"><h2>🏅 Medalhas</h2><p>Uma para cada plano, estilo, marco e constância.</p><Link href="/medalhas">Ver medalhas →</Link></div>
    </div>
  </>);
}

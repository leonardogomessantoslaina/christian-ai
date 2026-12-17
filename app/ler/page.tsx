import { Suspense } from "react";
import { BOOKS, TRANSLATIONS, fetchChapter } from "@/lib/bible";
import PreferredTranslation from "@/components/PreferredTranslation";
export const dynamic = "force-dynamic";
export default async function Ler({ searchParams }: { searchParams: Promise<Record<string,string|undefined>> }) {
  const sp = await searchParams;
  const translation = TRANSLATIONS.find(t=>t.id===sp.traducao) ?? TRANSLATIONS[0];
  const book = BOOKS.find(b=>b.id===sp.livro) ?? BOOKS.find(b=>b.id==="JHN")!;
  const chapter = Math.min(Math.max(parseInt(sp.capitulo ?? "3",10)||3,1), book.chapters);
  let verses: {verse:number;text:string}[] = []; let error = "";
  try { verses = await fetchChapter(translation.id, book, chapter); }
  catch (e:any) { error = e?.message ?? "Não foi possível carregar o capítulo."; }
  return (<>
    <Suspense><PreferredTranslation /></Suspense>
    <h1>Leitor bíblico</h1>
    <form method="get">
      <label>Tradução (uso livre)
        <select name="traducao" defaultValue={translation.id}>
          {TRANSLATIONS.map(t=><option key={t.id} value={t.id}>{t.name} — {t.license}</option>)}
        </select></label>
      <label>Livro
        <select name="livro" defaultValue={book.id}>
          <optgroup label="Antigo Testamento">{BOOKS.filter(b=>b.testament==="AT").map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</optgroup>
          <optgroup label="Novo Testamento">{BOOKS.filter(b=>b.testament==="NT").map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</optgroup>
        </select></label>
      <label>Capítulo<input name="capitulo" type="number" min={1} max={book.chapters} defaultValue={chapter} /></label>
      <button type="submit">Ler</button>
    </form>
    <div className="card">
      <h2>{book.name} {chapter}</h2>
      {error ? <p>{error}</p> : verses.map(v=>(
        <p className="verse" key={v.verse}><sup>{v.verse}</sup>{v.text}</p>))}
      <p className="muted">{translation.attribution}. Fonte: bible-api.com.</p>
    </div>
  </>);
}

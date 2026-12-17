import { BOOKS, type Book } from "./bible";
import { CATALOG, type CatalogTranslation } from "./catalog";

export const CATEGORIES: { name: string; books: string[] }[] = [
  { name: "Pentateuco", books: ["GEN","EXO","LEV","NUM","DEU"] },
  { name: "Históricos (AT)", books: ["JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST"] },
  { name: "Poéticos e Sabedoria", books: ["JOB","PSA","PRO","ECC","SNG"] },
  { name: "Profetas Maiores", books: ["ISA","JER","LAM","EZK","DAN"] },
  { name: "Profetas Menores", books: ["HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"] },
  { name: "Evangelhos", books: ["MAT","MRK","LUK","JHN"] },
  { name: "Histórico (NT)", books: ["ACT"] },
  { name: "Cartas de Paulo", books: ["ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM"] },
  { name: "Cartas Gerais", books: ["HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD"] },
  { name: "Profecia", books: ["REV"] },
];

export const bookById = (id: string) => BOOKS.find(b => b.id === id);
export const bookIndex = (id: string) => BOOKS.findIndex(b => b.id === id) + 1; // 1-66 p/ bolls
export const translationByCode = (code: string) => CATALOG.find(t => t.code === code);

const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

export interface VerseText { verse: number; text: string }

export async function fetchChapterAny(t: CatalogTranslation, book: Book, chapter: number): Promise<VerseText[]> {
  if (t.unavailable) throw new Error("Texto não liberado na fonte livre para esta tradução (direitos do editor).");
  if (t.source === "bolls") {
    const res = await fetch(`https://bolls.life/get-text/${t.code}/${bookIndex(book.id)}/${chapter}/`);
    if (!res.ok) throw new Error(`Fonte respondeu ${res.status}.`);
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) throw new Error("Capítulo não encontrado nesta tradução (pode ser só NT ou cânon diferente).");
    return data.map((v: any) => ({ verse: v.verse, text: strip(String(v.text)) }));
  }
  const ref = encodeURIComponent(`${book.apiName} ${chapter}`);
  const res = await fetch(`https://bible-api.com/${ref}?translation=${t.code}`);
  if (!res.ok) throw new Error(`Fonte respondeu ${res.status}.`);
  const data = await res.json();
  const verses = (data.verses ?? []).map((v: any) => ({ verse: v.verse, text: strip(String(v.text)) }));
  if (!verses.length) throw new Error("Capítulo não encontrado nesta tradução (pode ser só Novo Testamento).");
  return verses;
}

export interface SearchHit { book: Book; chapter: number; verse: number; text: string }
export async function searchKeyword(t: CatalogTranslation, term: string): Promise<SearchHit[]> {
  if (t.source !== "bolls") throw new Error("Busca por palavra disponível nas traduções da fonte principal (bolls.life). Escolha outra tradução para buscar.");
  const res = await fetch(`https://bolls.life/search/${t.code}/?search=${encodeURIComponent(term)}`);
  if (!res.ok) throw new Error(`Busca respondeu ${res.status}.`);
  const data = await res.json();
  return (Array.isArray(data) ? data : []).slice(0, 100).map((h: any) => ({
    book: BOOKS[h.book - 1], chapter: h.chapter, verse: h.verse, text: strip(String(h.text)),
  })).filter((h: SearchHit) => h.book);
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
export function parseReference(q: string): { book: Book; chapter: number; verse?: number } | null {
  const m = norm(q).match(/^(.+?)\s+(\d+)(?:\s*[:.]\s*(\d+))?$/);
  if (!m) return null;
  const name = m[1];
  const book = BOOKS.find(b => norm(b.name) === name)
    || BOOKS.find(b => norm(b.name).startsWith(name))
    || BOOKS.find(b => norm(b.id) === name);
  if (!book) return null;
  const chapter = Math.min(Math.max(parseInt(m[2], 10), 1), book.chapters);
  return { book, chapter, verse: m[3] ? parseInt(m[3], 10) : undefined };
}

export const VERSE_OF_DAY: { book: string; chapter: number; verse: number }[] = [
  {book:"PSA",chapter:23,verse:1},{book:"JHN",chapter:3,verse:16},{book:"PHP",chapter:4,verse:13},
  {book:"ISA",chapter:41,verse:10},{book:"PRO",chapter:3,verse:5},{book:"ROM",chapter:8,verse:28},
  {book:"JOS",chapter:1,verse:9},{book:"PSA",chapter:46,verse:1},{book:"MAT",chapter:11,verse:28},
  {book:"HEB",chapter:11,verse:1},{book:"1CO",chapter:13,verse:13},{book:"LAM",chapter:3,verse:22},
  {book:"PSA",chapter:119,verse:105},{book:"JHN",chapter:14,verse:6},{book:"GAL",chapter:5,verse:22},
  {book:"EPH",chapter:2,verse:8},{book:"PSA",chapter:37,verse:5},{book:"ROM",chapter:12,verse:2},
  {book:"2TI",chapter:3,verse:16},{book:"MIC",chapter:6,verse:8},{book:"PSA",chapter:19,verse:14},
  {book:"JHN",chapter:1,verse:1},{book:"MAT",chapter:5,verse:9},{book:"PRO",chapter:16,verse:3},
  {book:"ISA",chapter:40,verse:31},{book:"PSA",chapter:121,verse:2},{book:"1JN",chapter:4,verse:19},
  {book:"COL",chapter:3,verse:23},{book:"PSA",chapter:90,verse:12},{book:"JER",chapter:29,verse:11},
];
export const verseOfDay = () => {
  const now = new Date();
  const day = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  return VERSE_OF_DAY[day % VERSE_OF_DAY.length];
};

// Catálogo de traduções de USO LIVRE da Fase 0.
// Regra do projeto: nenhum texto de tradução protegida entra sem licença documentada.
// Fonte dos textos: bible-api.com (serviço gratuito; limite de 15 requisições/30s por IP;
// não usar para baixar a Bíblia inteira em rajada). Licenças conferidas em https://bible-api.com/data
export interface Translation {
  id: string; name: string; language: string; license: string;
  attribution: string; coverage: "completa" | "novo-testamento"; style: string;
}
export const TRANSLATIONS: Translation[] = [
  { id: "arc1911", name: "Almeida Revista e Corrigida (Lisboa, 1911)", language: "Português",
    license: "Domínio público", attribution: "Almeida Revista e Corrigida (1911) — domínio público, via bible-api.com",
    coverage: "completa", style: "histórica" },
  { id: "bdl", name: "Bíblia Desbloqueada Literal", language: "Português (Brasil)",
    license: "CC BY-SA 4.0", attribution: "Bíblia Desbloqueada Literal — CC BY-SA 4.0, via bible-api.com",
    coverage: "completa", style: "literal" },
  { id: "tftp", name: "A Bíblia Sagrada, Tradução para Tradutores (NT)", language: "Português (Brasil)",
    license: "CC BY-SA 4.0", attribution: "Tradução para Tradutores © Ellis W. Deibler, Jr. — CC BY-SA 4.0, via bible-api.com",
    coverage: "novo-testamento", style: "linguagem simples" },
  { id: "web", name: "World English Bible", language: "English",
    license: "Domínio público", attribution: "World English Bible — domínio público, via bible-api.com",
    coverage: "completa", style: "equilíbrio" },
  { id: "kjv", name: "King James Version", language: "English",
    license: "Domínio público", attribution: "King James Version — domínio público, via bible-api.com",
    coverage: "completa", style: "histórica" },
];
// Documentada para integração futura (não servida pela bible-api.com):
// Bíblia Livre (BLIVRE) © 2018 Diego Santos, Mario Sérgio e Marco Teles —
// CC BY 3.0 Brasil (eBible.org). Integrar na Fase 1 a partir dos arquivos oficiais.

export interface Book { id: string; name: string; chapters: number; testament: "AT" | "NT"; apiName: string; }
const B = (id:string,name:string,chapters:number,testament:"AT"|"NT",apiName:string):Book=>({id,name,chapters,testament,apiName});
export const BOOKS: Book[] = [
  B("GEN","Gênesis",50,"AT","genesis"),B("EXO","Êxodo",40,"AT","exodus"),B("LEV","Levítico",27,"AT","leviticus"),
  B("NUM","Números",36,"AT","numbers"),B("DEU","Deuteronômio",34,"AT","deuteronomy"),B("JOS","Josué",24,"AT","joshua"),
  B("JDG","Juízes",21,"AT","judges"),B("RUT","Rute",4,"AT","ruth"),B("1SA","1 Samuel",31,"AT","1 samuel"),
  B("2SA","2 Samuel",24,"AT","2 samuel"),B("1KI","1 Reis",22,"AT","1 kings"),B("2KI","2 Reis",25,"AT","2 kings"),
  B("1CH","1 Crônicas",29,"AT","1 chronicles"),B("2CH","2 Crônicas",36,"AT","2 chronicles"),B("EZR","Esdras",10,"AT","ezra"),
  B("NEH","Neemias",13,"AT","nehemiah"),B("EST","Ester",10,"AT","esther"),B("JOB","Jó",42,"AT","job"),
  B("PSA","Salmos",150,"AT","psalms"),B("PRO","Provérbios",31,"AT","proverbs"),B("ECC","Eclesiastes",12,"AT","ecclesiastes"),
  B("SNG","Cânticos",8,"AT","song of solomon"),B("ISA","Isaías",66,"AT","isaiah"),B("JER","Jeremias",52,"AT","jeremiah"),
  B("LAM","Lamentações",5,"AT","lamentations"),B("EZK","Ezequiel",48,"AT","ezekiel"),B("DAN","Daniel",12,"AT","daniel"),
  B("HOS","Oseias",14,"AT","hosea"),B("JOL","Joel",3,"AT","joel"),B("AMO","Amós",9,"AT","amos"),
  B("OBA","Obadias",1,"AT","obadiah"),B("JON","Jonas",4,"AT","jonah"),B("MIC","Miqueias",7,"AT","micah"),
  B("NAM","Naum",3,"AT","nahum"),B("HAB","Habacuque",3,"AT","habakkuk"),B("ZEP","Sofonias",3,"AT","zephaniah"),
  B("HAG","Ageu",2,"AT","haggai"),B("ZEC","Zacarias",14,"AT","zechariah"),B("MAL","Malaquias",4,"AT","malachi"),
  B("MAT","Mateus",28,"NT","matthew"),B("MRK","Marcos",16,"NT","mark"),B("LUK","Lucas",24,"NT","luke"),
  B("JHN","João",21,"NT","john"),B("ACT","Atos",28,"NT","acts"),B("ROM","Romanos",16,"NT","romans"),
  B("1CO","1 Coríntios",16,"NT","1 corinthians"),B("2CO","2 Coríntios",13,"NT","2 corinthians"),B("GAL","Gálatas",6,"NT","galatians"),
  B("EPH","Efésios",6,"NT","ephesians"),B("PHP","Filipenses",4,"NT","philippians"),B("COL","Colossenses",4,"NT","colossians"),
  B("1TH","1 Tessalonicenses",5,"NT","1 thessalonians"),B("2TH","2 Tessalonicenses",3,"NT","2 thessalonians"),
  B("1TI","1 Timóteo",6,"NT","1 timothy"),B("2TI","2 Timóteo",4,"NT","2 timothy"),B("TIT","Tito",3,"NT","titus"),
  B("PHM","Filemom",1,"NT","philemon"),B("HEB","Hebreus",13,"NT","hebrews"),B("JAS","Tiago",5,"NT","james"),
  B("1PE","1 Pedro",5,"NT","1 peter"),B("2PE","2 Pedro",3,"NT","2 peter"),B("1JN","1 João",5,"NT","1 john"),
  B("2JN","2 João",1,"NT","2 john"),B("3JN","3 João",1,"NT","3 john"),B("JUD","Judas",1,"NT","jude"),
  B("REV","Apocalipse",22,"NT","revelation"),
];
export const TOTAL_CHAPTERS = BOOKS.reduce((s,b)=>s+b.chapters,0); // 1189

export interface Verse { verse: number; text: string; }
export async function fetchChapter(translationId: string, book: Book, chapter: number): Promise<Verse[]> {
  const t = TRANSLATIONS.find(x=>x.id===translationId);
  if (!t) throw new Error("Tradução não permitida nesta fase (sem licença de uso livre documentada).");
  if (t.coverage==="novo-testamento" && book.testament==="AT")
    throw new Error("Esta tradução cobre só o Novo Testamento.");
  if (chapter<1 || chapter>book.chapters) throw new Error("Capítulo fora do intervalo do livro.");
  const ref = encodeURIComponent(`${book.apiName} ${chapter}`);
  const res = await fetch(`https://bible-api.com/${ref}?translation=${t.id}`, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error(`Fonte bíblica respondeu ${res.status}. Tente de novo em instantes.`);
  const data = await res.json();
  return (data.verses ?? []).map((v:any)=>({ verse: v.verse, text: String(v.text).trim() }));
}

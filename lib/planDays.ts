import { BOOKS } from "./bible";
import { CATEGORIES } from "./reader";

export interface DayReading { label: string; refs: { book: string; chapter: number }[] }
const chaptersOf = (ids: string[]) => ids.flatMap(id => {
  const b = BOOKS.find(x => x.id === id)!;
  return Array.from({ length: b.chapters }, (_, i) => ({ book: id, chapter: i + 1 }));
});
const all = () => chaptersOf(BOOKS.map(b => b.id));
const at = () => chaptersOf(BOOKS.filter(b => b.testament === "AT").map(b => b.id));
const nt = () => chaptersOf(BOOKS.filter(b => b.testament === "NT").map(b => b.id));
const split = (list: {book:string;chapter:number}[], days: number) => {
  const out: {book:string;chapter:number}[][] = Array.from({ length: days }, () => []);
  list.forEach((c, i) => out[Math.min(days - 1, Math.floor(i * days / list.length))].push(c));
  return out;
};
const label = (refs: {book:string;chapter:number}[]) => {
  const parts: string[] = [];
  for (const r of refs) {
    const name = BOOKS.find(b => b.id === r.book)!.name;
    const last = parts[parts.length - 1];
    if (last && last.startsWith(name + " ")) parts[parts.length - 1] = `${name} ${last.slice(name.length + 1).split("–")[0]}–${r.chapter}`;
    else parts.push(`${name} ${r.chapter}`);
  }
  return parts.join(" · ");
};
const toDays = (days: {book:string;chapter:number}[][]): DayReading[] =>
  days.map(refs => ({ refs, label: label(refs) || "Descanso / recuperação" }));

export function planDays(slug: string): DayReading[] {
  switch (slug) {
    case "ordem-dos-livros": return toDays(split(all(), 365));
    case "cinco-dias-semana": return toDays(split(all(), 260));
    case "cronologico": {
      const order = ["GEN","JOB","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","PSA","2SA","1KI","PRO","ECC","SNG","2KI","1CH","2CH","OBA","JOL","JON","AMO","HOS","MIC","ISA","NAM","ZEP","HAB","JER","LAM","EZK","DAN","EST","EZR","HAG","ZEC","NEH","MAL","MAT","MRK","LUK","JHN","ACT","JAS","GAL","1TH","2TH","1CO","2CO","ROM","PHP","COL","PHM","EPH","1TI","TIT","1PE","HEB","2TI","2PE","JUD","1JN","2JN","3JN","REV"];
      return toDays(split(chaptersOf(order), 365));
    }
    case "at-nt-diario": {
      const a = split(at(), 365), n = split(nt(), 365);
      return toDays(a.map((d, i) => [...d, ...n[i]]));
    }
    case "at-nt-salmos-proverbios": {
      const a = split(chaptersOf(BOOKS.filter(b => b.testament === "AT" && !["PSA","PRO"].includes(b.id)).map(b => b.id)), 365);
      const n = split(nt(), 365);
      return toDays(a.map((d, i) => [...d, ...n[i],
        { book: "PSA", chapter: (i % 150) + 1 }, { book: "PRO", chapter: (i % 31) + 1 }]));
    }
    case "mcheyne": {
      const t1 = split(chaptersOf(["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"]), 365);
      const t2 = split(chaptersOf(["MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV","MAT","MRK","LUK","JHN"]), 365);
      const t3 = split(chaptersOf(["PSA","PRO","ECC","SNG","PSA","PRO"]), 365);
      const t4 = split(nt(), 365);
      return toDays(t1.map((d, i) => [...d, ...t2[i], ...t3[i], ...t4[i]]));
    }
    case "horner": {
      const lists = [
        ["MAT","MRK","LUK","JHN"],["GEN","EXO","LEV","NUM","DEU"],["ROM","1CO","2CO","GAL","EPH","PHP","COL","HEB"],
        ["1TH","2TH","1TI","2TI","TIT","PHM","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"],
        ["JOB","ECC","SNG"],["PSA"],["PRO"],["JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST"],
        ["ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL"],
        ["ACT"],
      ].map(chaptersOf);
      return toDays(Array.from({ length: 365 }, (_, i) => lists.map(l => l[i % l.length])));
    }
    case "52-semanas-genero": {
      const weeks = CATEGORIES.flatMap(c => split(chaptersOf(c.books), Math.max(1, Math.round(52 * chaptersOf(c.books).length / 1189)) * 7));
      const days = weeks.slice(0, 364);
      while (days.length < 364) days.push([]);
      return toDays(days);
    }
    case "nt-primeiro": return toDays(split([...nt(), ...at()], 365));
    case "salmos-todo-mes": {
      const base = split(all(), 365);
      return toDays(base.map((d, i) => [...d, ...Array.from({ length: 5 }, (_, k) => ({ book: "PSA", chapter: ((i * 5 + k) % 150) + 1 }))]));
    }
    case "proverbio-do-dia": {
      const base = split(all(), 365);
      return toDays(base.map((d, i) => [...d, { book: "PRO", chapter: (i % 31) + 1 }]));
    }
    case "nt-um-ano-leve": return toDays(split(nt(), 365));
    case "5x5x5": return toDays(split(nt(), 260));
    case "evangelhos-30": return toDays(split(chaptersOf(["MAT","MRK","LUK","JHN"]), 30));
    case "salmos-30": return toDays(split(chaptersOf(["PSA"]), 30));
    case "proverbios-31": return toDays(split(chaptersOf(["PRO"]), 31));
    default: return toDays(split(all(), 365));
  }
}
export function currentPlanDay(startedOn: string, totalDays: number): number {
  const start = new Date(startedOn + "T00:00:00");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.min(totalDays, Math.max(1, Math.floor((today.getTime() - start.getTime()) / 86400000) + 1));
}

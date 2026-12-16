import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const bible = readFileSync(new URL("../lib/bible.ts", import.meta.url), "utf8");
const plans = readFileSync(new URL("../lib/plans.ts", import.meta.url), "utf8");
const medals = readFileSync(new URL("../lib/medals.ts", import.meta.url), "utf8");

test("catálogo só tem traduções de uso livre documentadas", () => {
  for (const id of ["arc1911","bdl","tftp","web","kjv"]) assert.ok(bible.includes(`id: "${id}"`), id);
  assert.ok(!/id: "(nvi|ara|nvt|naa|ntlh)"/.test(bible), "nenhuma tradução protegida ativa");
  assert.ok(bible.includes("Domínio público") && bible.includes("CC BY-SA 4.0"));
});
test("66 livros somando 1189 capítulos", () => {
  const chapters = [...bible.matchAll(/B\("[A-Z0-9]+","[^"]+",(\d+),/g)].map(m=>Number(m[1]));
  assert.equal(chapters.length, 66);
  assert.equal(chapters.reduce((a,b)=>a+b,0), 1189);
});
test("16 planos catalogados", () => {
  assert.equal([...plans.matchAll(/slug:"/g)].length, 16);
});
test("medalhas cobrem planos, estilos e constância", () => {
  assert.ok(medals.includes("plano-") && medals.includes("estilo-") && medals.includes("constancia-"));
});
test("schema tem RLS e tabelas centrais", () => {
  const sql = readFileSync(new URL("../supabase/migrations/0001_fundacao.sql", import.meta.url), "utf8");
  for (const t of ["profiles","consents","reading_progress","plans","medals","groups","group_members"])
    assert.ok(sql.includes(`create table public.${t}`), t);
  assert.ok((sql.match(/enable row level security/g) ?? []).length >= 10);
});

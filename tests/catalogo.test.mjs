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
test("fase 1: login real, consentimentos e migração 0003", () => {
  const auth = readFileSync(new URL("../lib/auth.ts", import.meta.url), "utf8");
  for (const kind of ["termos", "privacidade", "dado_sensivel_religioso", "comunicacoes"])
    assert.ok(auth.includes(kind), kind);
  const sql3 = readFileSync(new URL("../supabase/migrations/0003_fase1.sql", import.meta.url), "utf8");
  assert.ok(sql3.includes("on_auth_user_created") && sql3.includes("handle_new_user"));
  assert.ok(sql3.includes("insert into public.plans") && sql3.includes("insert into public.medals"));
  assert.ok((sql3.match(/on conflict/g) ?? []).length >= 3, "seed idempotente");
  for (const route of ["app/entrar/page.tsx", "app/cadastro/page.tsx", "app/conta/page.tsx",
                       "app/auth/callback/route.ts", "app/api/conta/excluir/route.ts", "proxy.ts"])
    assert.ok(readFileSync(new URL(`../${route}`, import.meta.url), "utf8").length > 0, route);
  const del = readFileSync(new URL("../app/api/conta/excluir/route.ts", import.meta.url), "utf8");
  assert.ok(!del.includes("NEXT_PUBLIC_SUPABASE_SERVICE"), "service_role nunca pública");
});
test("paridade: catálogo completo, comparador e rotas restauradas", () => {
  const catalog = readFileSync(new URL("../lib/catalog.ts", import.meta.url), "utf8");
  assert.ok((catalog.match(/language:"Portuguese"/g) ?? []).length >= 24, "24 em português");
  assert.ok((catalog.match(/code:"/g) ?? []).length >= 159, "catálogo completo");
  assert.ok(catalog.includes("PT_GUIDE") && catalog.includes("UNAVAILABLE_GUIDE"));
  for (const route of ["app/comparar/page.tsx", "app/notas/page.tsx", "app/estudos/page.tsx",
                       "app/esbocos/page.tsx", "lib/store.ts", "lib/planDays.ts", "lib/reader.ts"])
    assert.ok(readFileSync(new URL(`../${route}`, import.meta.url), "utf8").length > 0, route);
});

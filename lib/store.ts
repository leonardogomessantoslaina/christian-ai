"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "./supabase/client";

export interface Highlight { book: string; chapter: number; verse: number; color: string; translation: string }
export interface Note { id: string; book?: string; chapter?: number; verse?: number; body: string; createdAt: string }
export interface ReadMark { book: string; chapter: number; verse?: number; color: string; translation: string; at: string }
export interface PlanState { slug: string; startedOn: string; done: number[] }
export interface Study { id: string; kind: string; title: string; body: string; createdAt: string }
export interface Outline { id: string; theme: string; baseText: string; points: string; conclusion: string; appeal: string; createdAt: string }
export interface Settings {
  theme: string; customBg?: string; customAccent?: string; font: string; fontSize: number;
  lineHeight: number; defaultTranslation: string; logoVariant: string;
}
export interface AppState {
  highlights: Highlight[]; notes: Note[]; readMarks: ReadMark[]; plans: PlanState[];
  studies: Study[]; outlines: Outline[]; settings: Settings;
}
export const DEFAULT_SETTINGS: Settings = {
  theme: "pergaminho", font: "serif", fontSize: 18, lineHeight: 1.75,
  defaultTranslation: "ARA", logoVariant: "noite",
};
const EMPTY: AppState = { highlights: [], notes: [], readMarks: [], plans: [], studies: [], outlines: [], settings: DEFAULT_SETTINGS };
const KEY = "christian-ai-state-v1";

let state: AppState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw), settings: { ...DEFAULT_SETTINGS, ...(JSON.parse(raw).settings ?? {}) } };
  } catch {}
  emit();
  void syncFromAccount();
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  emit();
}
export function useAppState(): AppState {
  const [, force] = useState(0);
  useEffect(() => {
    load();
    const l = () => force(x => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return state;
}
export function update(mut: (s: AppState) => AppState) {
  load();
  state = mut(state);
  persist();
  void pushToAccount();
}

// ---- Supabase: logado sincroniza; primeiro login migra o local ----
let syncing = false;
async function currentUser() {
  const sb = supabaseBrowser();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ? { sb, user: data.user } : null;
}
async function syncFromAccount() {
  if (syncing) return; syncing = true;
  try {
    const ctx = await currentUser();
    if (!ctx) return;
    const { sb, user } = ctx;
    const migratedKey = `christian-ai-migrated-${user.id}`;
    const [notes, highlights, progress, enrollments, completions, studies, profile] = await Promise.all([
      sb.from("notes").select("*").eq("user_id", user.id),
      sb.from("highlights").select("*").eq("user_id", user.id),
      sb.from("reading_progress").select("*").eq("user_id", user.id),
      sb.from("plan_enrollments").select("*").eq("user_id", user.id),
      sb.from("plan_day_completions").select("*").eq("user_id", user.id),
      sb.from("studies").select("*").eq("user_id", user.id),
      sb.from("profiles").select("theme,preferred_translation").eq("id", user.id).maybeSingle(),
    ]);
    const remoteEmpty = !(notes.data?.length || highlights.data?.length || progress.data?.length || enrollments.data?.length || studies.data?.length);
    const localHas = state.notes.length || state.highlights.length || state.readMarks.length || state.plans.length || state.studies.length || state.outlines.length;
    if (remoteEmpty && localHas && !localStorage.getItem(migratedKey)) {
      await pushToAccount(true);
      localStorage.setItem(migratedKey, "1");
      return;
    }
    // Conta é a fonte quando já tem dados; mescla sem apagar o local.
    const key = (x: any) => JSON.stringify(x);
    const merge = <T,>(local: T[], remote: T[], k: (x: T) => string) => {
      const seen = new Set(remote.map(k));
      return [...remote, ...local.filter(x => !seen.has(k(x)))];
    };
    state = {
      ...state,
      notes: merge(state.notes, (notes.data ?? []).map((n: any) => ({ id: n.id, book: n.book_id ?? undefined, chapter: n.chapter ?? undefined, verse: n.verse ?? undefined, body: n.body, createdAt: n.created_at })), n => n.id),
      highlights: merge(state.highlights, (highlights.data ?? []).map((h: any) => ({ book: h.book_id, chapter: h.chapter, verse: h.verse, color: h.color, translation: h.translation_id })), key),
      readMarks: merge(state.readMarks, (progress.data ?? []).map((p: any) => ({ book: p.book_id, chapter: p.chapter, verse: p.verse ?? undefined, color: p.color ?? "#d4a017", translation: p.translation_id, at: p.read_at })), key),
      plans: merge(state.plans, (enrollments.data ?? []).map((e: any) => ({
        slug: e.plan_slug, startedOn: e.started_on,
        done: (completions.data ?? []).filter((c: any) => c.enrollment_id === e.id).map((c: any) => c.day_number),
      })), p => p.slug),
      studies: merge(state.studies, (studies.data ?? []).filter((s: any) => s.kind !== "esboco").map((s: any) => ({ id: s.id, kind: s.kind, title: s.title, body: s.body, createdAt: s.created_at })), s => s.id),
      outlines: merge(state.outlines, (studies.data ?? []).filter((s: any) => s.kind === "esboco").map((s: any) => {
        try { return { id: s.id, createdAt: s.created_at, ...JSON.parse(s.body) }; }
        catch { return { id: s.id, theme: s.title, baseText: "", points: s.body, conclusion: "", appeal: "", createdAt: s.created_at }; }
      }), o => o.id),
      settings: { ...state.settings, ...((profile.data?.theme as object) ?? {}),
        defaultTranslation: profile.data?.preferred_translation || state.settings.defaultTranslation },
    };
    persist();
  } catch {} finally { syncing = false; }
}
async function pushToAccount(force = false) {
  try {
    const ctx = await currentUser();
    if (!ctx) return;
    const { sb, user } = ctx;
    const uid = user.id;
    await Promise.allSettled([
      state.notes.length ? sb.from("notes").upsert(state.notes.map(n => ({
        id: /^[0-9a-f-]{36}$/.test(n.id) ? n.id : undefined, user_id: uid,
        book_id: n.book ?? null, chapter: n.chapter ?? null, verse: n.verse ?? null, body: n.body,
      }))) : Promise.resolve(),
      state.highlights.length ? sb.from("highlights").upsert(state.highlights.map(h => ({
        user_id: uid, book_id: h.book, chapter: h.chapter, verse: h.verse, color: h.color, translation_id: h.translation,
      })), { onConflict: "user_id,book_id,chapter,verse,translation_id" }) : Promise.resolve(),
      state.readMarks.length ? sb.from("reading_progress").upsert(state.readMarks.map(r => ({
        user_id: uid, book_id: r.book, chapter: r.chapter, verse: r.verse ?? null,
        color: r.color, translation_id: r.translation,
      })), { onConflict: "user_id,book_id,chapter,verse,translation_id" }) : Promise.resolve(),
      state.studies.length ? sb.from("studies").upsert(state.studies.map(s => ({
        id: /^[0-9a-f-]{36}$/.test(s.id) ? s.id : undefined, user_id: uid,
        kind: ["tema","passagem","pergunta"].includes(s.kind) ? s.kind : "tema",
        title: s.title, body: s.body, ai_generated: false,
      }))) : Promise.resolve(),
      state.outlines.length ? sb.from("studies").upsert(state.outlines.map(o => ({
        id: /^[0-9a-f-]{36}$/.test(o.id) ? o.id : undefined, user_id: uid, kind: "esboco",
        title: o.theme || "Esboço", body: JSON.stringify(o), ai_generated: false,
      }))) : Promise.resolve(),
      sb.from("profiles").update({ theme: state.settings, preferred_translation: state.settings.defaultTranslation }).eq("id", uid),
    ]);
    for (const p of state.plans) {
      const { data: existing } = await sb.from("plan_enrollments").select("id")
        .eq("user_id", uid).eq("plan_slug", p.slug).maybeSingle();
      let enrollmentId = existing?.id;
      if (!enrollmentId) {
        const { data } = await sb.from("plan_enrollments")
          .insert({ user_id: uid, plan_slug: p.slug, started_on: p.startedOn }).select("id").single();
        enrollmentId = data?.id;
      }
      if (enrollmentId && p.done.length) {
        await sb.from("plan_day_completions").upsert(
          p.done.map(d => ({ enrollment_id: enrollmentId, user_id: uid, day_number: d })),
          { onConflict: "enrollment_id,user_id,day_number" });
      }
    }
    void force;
  } catch {}
}
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

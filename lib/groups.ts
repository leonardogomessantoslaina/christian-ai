"use client";
import { supabaseBrowser } from "./supabase/client";

export interface Group { id: string; name: string; description: string | null; privacy: "aberto" | "fechado"; created_by: string; created_at: string }
export interface Member { group_id: string; user_id: string; role: string; joined_at: string; name?: string }
export interface Post { id: string; group_id: string; author_id: string; kind: string; body: string; pinned: boolean; created_at: string; authorName?: string }
export interface Goal { id: string; group_id: string; title: string; target: number; unit: string; current: number; completed_at: string | null }

export async function ctx() {
  const sb = supabaseBrowser();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ? { sb, user: data.user } : null;
}
export function inviteCode() {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => abc[b % abc.length]).join("");
}
export async function namesFor(ids: string[]): Promise<Record<string, string>> {
  const c = await ctx(); if (!c || !ids.length) return {};
  const { data } = await c.sb.from("profiles").select("id,display_name").in("id", [...new Set(ids)]);
  return Object.fromEntries((data ?? []).map(p => [p.id, p.display_name || "Membro"]));
}
export async function awardMedal(slug: string) {
  const c = await ctx(); if (!c) return;
  await c.sb.from("user_medals").insert({ user_id: c.user.id, medal_slug: slug }).then(() => {}, () => {});
}
export const roleLabel = (g: Group, m: Member) =>
  m.user_id === g.created_by ? "Dono" : m.role === "admin" ? "Admin" : m.role === "moderador" ? "Moderador" : "Membro";
export const isAdmin = (g: Group, me: Member | undefined, uid: string) =>
  g.created_by === uid || me?.role === "admin" || me?.role === "moderador";

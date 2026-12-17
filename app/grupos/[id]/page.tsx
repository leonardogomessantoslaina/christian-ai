"use client";
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ctx, namesFor, inviteCode, roleLabel, isAdmin, awardMedal,
  type Group, type Member, type Post, type Goal } from "@/lib/groups";
import { PLANS } from "@/lib/plans";
import { supabaseBrowser } from "@/lib/supabase/client";

interface Enrollment { id: string; plan_slug: string; started_on: string }
const KIND: Record<string, string> = { aviso: "Aviso", oracao: "Oração", comentario: "Comentário", estudo: "Estudo" };

export default function Grupo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); const router = useRouter();
  const [uid, setUid] = useState(""); const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]); const [posts, setPosts] = useState<Post[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]); const [enroll, setEnroll] = useState<Enrollment | null>(null);
  const [done, setDone] = useState<{ user_id: string; day_number: number }[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]); const [invites, setInvites] = useState<{ id: string; code: string; uses: number }[]>([]);
  const [body, setBody] = useState(""); const [kind, setKind] = useState("comentario");
  const [planSlug, setPlanSlug] = useState(PLANS[0].slug);
  const [goalTitle, setGoalTitle] = useState(""); const [goalTarget, setGoalTarget] = useState(100);
  const [msg, setMsg] = useState(""); const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const c = await ctx();
    if (!c) { router.replace(`/entrar?next=${encodeURIComponent(`/grupos/${id}`)}`); return; }
    setUid(c.user.id);
    const { data: g } = await c.sb.from("groups").select("*").eq("id", id).maybeSingle();
    if (!g) { setMsg("Grupo não encontrado ou privado. Entre com um convite."); setLoading(false); return; }
    setGroup(g);
    const [{ data: mem }, { data: ps }, { data: gs }, { data: en }, { data: bl }, { data: inv }] = await Promise.all([
      c.sb.from("group_members").select("*").eq("group_id", id).order("joined_at"),
      c.sb.from("group_posts").select("*").eq("group_id", id).order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(100),
      c.sb.from("group_goals").select("*").eq("group_id", id).order("created_at"),
      c.sb.from("plan_enrollments").select("*").eq("group_id", id).order("started_on", { ascending: false }).limit(1),
      c.sb.from("user_blocks").select("blocked_id").eq("blocker_id", c.user.id),
      c.sb.from("group_invites").select("id,code,uses").eq("group_id", id),
    ]);
    const names = await namesFor([...(mem ?? []).map(m => m.user_id), ...(ps ?? []).map(p => p.author_id)]);
    setMembers((mem ?? []).map(m => ({ ...m, name: names[m.user_id] })));
    setPosts((ps ?? []).map(p => ({ ...p, authorName: names[p.author_id] })));
    setGoals(gs ?? []); setBlocked((bl ?? []).map(b => b.blocked_id)); setInvites(inv ?? []);
    const e = en?.[0] ?? null; setEnroll(e);
    if (e) {
      const { data: comp } = await c.sb.from("plan_day_completions")
        .select("user_id,day_number").eq("enrollment_id", e.id);
      setDone(comp ?? []);
    } else setDone([]);
    setLoading(false);
  }, [id, router]);
  useEffect(() => { void load(); }, [load]);

  // Mural em tempo real
  useEffect(() => {
    const sb = supabaseBrowser(); if (!sb) return;
    const ch = sb.channel(`grupo-${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "group_posts", filter: `group_id=eq.${id}` },
        () => { void load(); })
      .subscribe();
    return () => { void sb.removeChannel(ch); };
  }, [id, load]);

  if (loading) return <><h1>Grupo</h1><p>Carregando…</p></>;
  if (!group) return <><h1>Grupo</h1><div className="card"><p>{msg}</p>
    <Link href="/grupos"><button type="button">Meus grupos</button></Link></div></>;

  const me = members.find(m => m.user_id === uid);
  const admin = isAdmin(group, me, uid); const owner = group.created_by === uid;
  const plan = PLANS.find(p => p.slug === enroll?.plan_slug);
  const myDone = done.filter(d => d.user_id === uid).length;
  const today = enroll ? Math.min(plan?.days ?? 1,
    Math.floor((Date.now() - new Date(enroll.started_on + "T12:00").getTime()) / 864e5) + 1) : 0;

  async function act(fn: () => PromiseLike<{ error: unknown }>, ok = "") {
    const { error } = await fn();
    if (error) { setMsg("Não foi possível concluir. Verifique sua permissão e tente de novo."); return false; }
    setMsg(ok); await load(); return true;
  }
  const post = async () => { const c = await ctx(); if (!c || !body.trim()) return;
    if (await act(() => c.sb.from("group_posts").insert({ group_id: id, author_id: uid, kind, body: body.trim() }))) setBody(""); };
  const report = async (p?: Post, userId?: string) => { const c = await ctx(); if (!c) return;
    const reason = prompt("Motivo da denúncia:"); if (!reason) return;
    await act(() => c.sb.from("reports").insert({ reporter_id: uid, group_id: id,
      post_id: p?.id ?? null, reported_user_id: userId ?? p?.author_id ?? null, reason }), "Denúncia enviada para a moderação do grupo."); };
  const block = async (userId: string) => { const c = await ctx(); if (!c) return;
    if (!confirm("Bloquear este usuário? Você deixará de ver as mensagens dele.")) return;
    await act(() => c.sb.from("user_blocks").insert({ blocker_id: uid, blocked_id: userId }), "Usuário bloqueado."); };
  const newInvite = async () => { const c = await ctx(); if (!c) return;
    await act(() => c.sb.from("group_invites").insert({ group_id: id, code: inviteCode(), created_by: uid,
      expires_at: new Date(Date.now() + 30 * 864e5).toISOString() }), "Convite criado (válido por 30 dias)."); };
  const share = (code: string) => {
    const url = `${location.origin}/convite/${code}`;
    const text = `Venha estudar a Bíblia comigo no grupo "${group.name}" do Brasa & Verso IA: ${url} (código ${code})`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (<>
    <p><Link href="/grupos">← Meus grupos</Link></p>
    <h1>{group.name}</h1>
    {group.description && <p>{group.description}</p>}
    <p className="muted">{group.privacy === "aberto" ? "Grupo público" : "Grupo privado"} · {members.length} membro(s)
      {me ? ` · você é ${roleLabel(group, me).toLowerCase()}` : ""}</p>
    {msg && <p className="ok">{msg}</p>}
    {!me && group.privacy === "aberto" && <button type="button" onClick={async () => {
      const c = await ctx(); if (c) await act(() => c.sb.from("group_members")
        .insert({ group_id: id, user_id: uid, role: "membro" }), "Você entrou no grupo!"); }}>Entrar no grupo</button>}

    {me && (<>
    <div className="card"><h2>Mural</h2>
      <div className="auth-form">
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} maxLength={2000}
          placeholder="Compartilhe um estudo, pedido de oração ou aviso…" />
        <div className="row">
          <select value={kind} onChange={e => setKind(e.target.value)} aria-label="Tipo da mensagem">
            {Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button type="button" disabled={!body.trim()} onClick={post}>Publicar</button>
        </div>
      </div>
      {posts.filter(p => !blocked.includes(p.author_id)).map(p => (
        <div key={p.id} style={{ borderTop: "1px solid var(--border)", padding: "10px 0" }}>
          <p className="muted">{p.pinned ? "📌 " : ""}<strong>{p.authorName ?? "Membro"}</strong> · {KIND[p.kind] ?? p.kind}
            {" · "}{new Date(p.created_at).toLocaleString("pt-BR")}</p>
          <p style={{ whiteSpace: "pre-wrap" }}>{p.body}</p>
          <div className="row">
            {(p.author_id === uid || admin) && <button type="button" className="btn-danger" onClick={async () => {
              const c = await ctx(); if (c && confirm("Apagar esta mensagem?"))
                await act(() => c.sb.from("group_posts").delete().eq("id", p.id)); }}>Apagar</button>}
            {admin && <button type="button" onClick={async () => { const c = await ctx();
              if (c) await act(() => c.sb.from("group_posts").update({ pinned: !p.pinned }).eq("id", p.id)); }}>
              {p.pinned ? "Desafixar" : "Fixar"}</button>}
            {p.author_id !== uid && <button type="button" onClick={() => report(p)}>Denunciar</button>}
            {p.author_id !== uid && <button type="button" onClick={() => block(p.author_id)}>Bloquear autor</button>}
          </div>
        </div>))}
      {posts.length === 0 && <p className="muted">Nenhuma mensagem ainda. Seja o primeiro a compartilhar.</p>}
    </div>

    <div className="card"><h2>Plano de leitura do grupo</h2>
      {enroll && plan ? (<>
        <p><strong>{plan.name}</strong> · começou em {new Date(enroll.started_on + "T12:00").toLocaleDateString("pt-BR")}
          {" "}· hoje é o dia {today} de {plan.days}</p>
        {members.map(m => { const n = done.filter(d => d.user_id === m.user_id).length; return (
          <div key={m.user_id}><p className="muted">{m.name ?? "Membro"}: {n}/{plan.days} dias</p>
          <progress value={n} max={plan.days} style={{ width: "100%" }} /></div>); })}
        <div className="row">
          <button type="button" disabled={done.some(d => d.user_id === uid && d.day_number === today)}
            onClick={async () => { const c = await ctx(); if (!c) return;
              const ok = await act(() => c.sb.from("plan_day_completions")
                .insert({ enrollment_id: enroll.id, user_id: uid, day_number: today }), "Dia marcado. Continue firme!");
              if (ok && myDone + 1 >= plan.days) await awardMedal("grupo-plano-concluido"); }}>
            Marcar dia {today} como lido</button>
          {admin && <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
            if (c && confirm("Encerrar o plano do grupo? O progresso será apagado."))
              await act(() => c.sb.from("plan_enrollments").delete().eq("id", enroll.id)); }}>Encerrar plano</button>}
        </div></>) : admin ? (<div className="row">
          <select value={planSlug} onChange={e => setPlanSlug(e.target.value)} aria-label="Modelo de plano">
            {PLANS.map(p => <option key={p.slug} value={p.slug}>{p.name} ({p.days} dias)</option>)}
          </select>
          <button type="button" onClick={async () => { const c = await ctx(); if (c)
            await act(() => c.sb.from("plan_enrollments").insert({ group_id: id, plan_slug: planSlug }),
              "Plano do grupo iniciado!"); }}>Iniciar plano do grupo</button></div>)
        : <p className="muted">Nenhum plano ativo. O dono ou um admin pode iniciar um dos 16 modelos.</p>}
    </div>

    <div className="card"><h2>Metas coletivas</h2>
      {goals.map(g => (<div key={g.id}>
        <p><strong>{g.title}</strong>: {g.current}/{g.target} {g.unit}
          {g.completed_at ? " · concluída 🎉" : ""}</p>
        <progress value={Math.min(g.current, g.target)} max={g.target} style={{ width: "100%" }} />
        <div className="row">
          <button type="button" onClick={async () => { const c = await ctx(); if (!c) return;
            const next = g.current + 1;
            await act(() => c.sb.from("group_goals").update({ current: next,
              completed_at: next >= g.target ? new Date().toISOString() : null }).eq("id", g.id)); }}>+1</button>
          {admin && <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
            if (c && confirm("Apagar esta meta?")) await act(() => c.sb.from("group_goals").delete().eq("id", g.id)); }}>Apagar</button>}
        </div></div>))}
      {goals.length === 0 && <p className="muted">Nenhuma meta ainda.</p>}
      {admin && <div className="auth-form">
        <input value={goalTitle} onChange={e => setGoalTitle(e.target.value)} placeholder="Nova meta (ex.: Ler 500 capítulos juntos)" maxLength={120} />
        <label>Objetivo <input type="number" min={1} value={goalTarget}
          onChange={e => setGoalTarget(Number(e.target.value))} style={{ width: 110 }} /></label>
        <button type="button" disabled={!goalTitle.trim() || goalTarget < 1} onClick={async () => {
          const c = await ctx(); if (!c) return;
          if (await act(() => c.sb.from("group_goals").insert({ group_id: id, title: goalTitle.trim(),
            target: goalTarget, created_by: uid }), "Meta criada!")) setGoalTitle(""); }}>Criar meta</button>
      </div>}
    </div>

    {admin && <div className="card"><h2>Convites</h2>
      {invites.map(inv => (<div key={inv.id} className="row">
        <strong>{inv.code}</strong><span className="muted">{inv.uses} uso(s)</span>
        <button type="button" onClick={() => share(inv.code)}>Enviar no WhatsApp</button>
        <button type="button" onClick={async () => {
          await navigator.clipboard.writeText(`${location.origin}/convite/${inv.code}`);
          setMsg("Link de convite copiado."); }}>Copiar link</button>
        <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
          if (c && confirm("Revogar este convite?"))
            await act(() => c.sb.from("group_invites").delete().eq("id", inv.id)); }}>Revogar</button>
      </div>))}
      <button type="button" onClick={newInvite}>Gerar novo convite</button>
    </div>}

    <div className="card"><h2>Membros</h2>
      {members.map(m => (<div key={m.user_id} className="row">
        <span><strong>{m.name ?? "Membro"}</strong> <span className="muted">· {roleLabel(group, m)}</span></span>
        {admin && m.user_id !== group.created_by && m.user_id !== uid && (<>
          <select value={m.role} aria-label="Papel do membro" onChange={async e => { const c = await ctx();
            if (c) await act(() => c.sb.from("group_members").update({ role: e.target.value })
              .eq("group_id", id).eq("user_id", m.user_id), "Papel atualizado."); }}>
            <option value="membro">Membro</option><option value="moderador">Moderador</option>
            <option value="admin">Admin</option></select>
          <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
            if (c && confirm(`Remover ${m.name ?? "este membro"} do grupo?`))
              await act(() => c.sb.from("group_members").delete().eq("group_id", id).eq("user_id", m.user_id)); }}>Remover</button>
        </>)}
        {m.user_id !== uid && <button type="button" onClick={() => report(undefined, m.user_id)}>Denunciar</button>}
        {m.user_id !== uid && !blocked.includes(m.user_id) &&
          <button type="button" onClick={() => block(m.user_id)}>Bloquear</button>}
      </div>))}
      <div className="row" style={{ marginTop: 14 }}>
        {!owner && <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
          if (c && confirm("Sair deste grupo?")) {
            const { error } = await c.sb.from("group_members").delete().eq("group_id", id).eq("user_id", uid);
            if (!error) router.push("/grupos"); else setMsg("Não foi possível sair do grupo."); } }}>Sair do grupo</button>}
        {owner && <button type="button" className="btn-danger" onClick={async () => { const c = await ctx();
          if (c && confirm("Excluir o grupo para todos? Mural, metas e plano serão apagados.")) {
            const { error } = await c.sb.from("groups").delete().eq("id", id);
            if (!error) router.push("/grupos"); else setMsg("Não foi possível excluir o grupo."); } }}>Excluir grupo</button>}
      </div>
    </div>
    </>)}
  </>);
}

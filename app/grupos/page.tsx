"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ctx, awardMedal, type Group } from "@/lib/groups";

export default function Grupos() {
  const router = useRouter();
  const [state, setState] = useState<"carregando" | "deslogado" | "ok">("carregando");
  const [mine, setMine] = useState<(Group & { role: string; members: number })[]>([]);
  const [open, setOpen] = useState<Group[]>([]);
  const [name, setName] = useState(""); const [desc, setDesc] = useState("");
  const [privacy, setPrivacy] = useState("fechado"); const [code, setCode] = useState("");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);

  async function load() {
    const c = await ctx();
    if (!c) { setState("deslogado"); return; }
    const { data: mem } = await c.sb.from("group_members").select("group_id,role").eq("user_id", c.user.id);
    const ids = (mem ?? []).map(m => m.group_id);
    const [{ data: groups }, { data: counts }, { data: abertos }] = await Promise.all([
      ids.length ? c.sb.from("groups").select("*").in("id", ids) : Promise.resolve({ data: [] as Group[] }),
      ids.length ? c.sb.from("group_members").select("group_id").in("group_id", ids) : Promise.resolve({ data: [] as { group_id: string }[] }),
      c.sb.from("groups").select("*").eq("privacy", "aberto").order("created_at", { ascending: false }).limit(20),
    ]);
    setMine((groups ?? []).map(g => ({ ...g, role: mem!.find(m => m.group_id === g.id)?.role ?? "membro",
      members: (counts ?? []).filter(x => x.group_id === g.id).length })));
    setOpen((abertos ?? []).filter(g => !ids.includes(g.id)));
    setState("ok");
  }
  useEffect(() => { void load(); }, []);

  async function create() {
    const c = await ctx(); if (!c || !name.trim()) return;
    setBusy(true); setMsg("");
    const { data: g, error } = await c.sb.from("groups")
      .insert({ name: name.trim(), description: desc.trim() || null, privacy, created_by: c.user.id })
      .select().single();
    if (error || !g) { setMsg("Não foi possível criar o grupo. Tente de novo."); setBusy(false); return; }
    await c.sb.from("group_members").insert({ group_id: g.id, user_id: c.user.id, role: "admin" });
    await awardMedal("grupo-criado");
    router.push(`/grupos/${g.id}`);
  }
  async function joinByCode() {
    const c = await ctx(); if (!c || !code.trim()) return;
    setBusy(true); setMsg("");
    const { data, error } = await c.sb.rpc("redeem_group_invite", { invite_code: code.trim() });
    setBusy(false);
    if (error) { setMsg(error.message || "Convite inválido."); return; }
    router.push(`/grupos/${data}`);
  }
  async function joinOpen(g: Group) {
    const c = await ctx(); if (!c) return;
    const { error } = await c.sb.from("group_members").insert({ group_id: g.id, user_id: c.user.id, role: "membro" });
    if (error) { setMsg("Não foi possível entrar neste grupo."); return; }
    router.push(`/grupos/${g.id}`);
  }

  if (state === "carregando") return <><h1>Grupos de estudo</h1><p>Carregando…</p></>;
  if (state === "deslogado") return (<>
    <h1>Grupos de estudo</h1>
    <div className="card"><p>Grupos reais entre usuários cadastrados: mural, plano de leitura do grupo,
      metas coletivas, convite por link/WhatsApp e medalhas de grupo.</p>
      <p>Entre na sua conta para criar ou participar de um grupo.</p>
      <div className="row"><Link href="/entrar?next=/grupos"><button type="button">Entrar</button></Link>
      <Link href="/cadastro"><button type="button">Criar conta</button></Link></div></div></>);

  return (<>
    <h1>Grupos de estudo</h1>
    {msg && <p className="erro">{msg}</p>}
    <h2>Meus grupos</h2>
    {mine.length === 0 && <p className="muted">Você ainda não participa de nenhum grupo. Crie o primeiro abaixo ou entre com um convite.</p>}
    <div className="grid">{mine.map(g => (
      <div className="card" key={g.id}>
        <h3>{g.name}</h3>
        {g.description && <p>{g.description}</p>}
        <p className="muted">{g.privacy === "aberto" ? "Público" : "Privado"} · {g.members} membro(s)</p>
        <Link href={`/grupos/${g.id}`}><button type="button">Abrir grupo</button></Link>
      </div>))}</div>

    <div className="card"><h2>Entrar com convite</h2>
      <div className="searchbar"><input value={code} onChange={e => setCode(e.target.value.toUpperCase())}
        placeholder="Código do convite (ex.: AB3K9XYZ)" aria-label="Código do convite" />
      <button type="button" disabled={busy || !code.trim()} onClick={joinByCode}>Entrar</button></div>
    </div>

    <div className="card"><h2>Criar grupo</h2>
      <div className="auth-form">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nome do grupo" maxLength={80} />
        <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descrição (opcional)" rows={2} maxLength={300} />
        <label>Visibilidade
          <select value={privacy} onChange={e => setPrivacy(e.target.value)}>
            <option value="fechado">Privado — só entra por convite</option>
            <option value="aberto">Público — qualquer usuário pode entrar</option>
          </select></label>
        <button type="button" disabled={busy || !name.trim()} onClick={create}>Criar grupo</button>
      </div></div>

    {open.length > 0 && (<><h2>Grupos públicos</h2><div className="grid">{open.map(g => (
      <div className="card" key={g.id}><h3>{g.name}</h3>
        {g.description && <p>{g.description}</p>}
        <button type="button" onClick={() => joinOpen(g)}>Entrar no grupo</button></div>))}</div></>)}
  </>);
}

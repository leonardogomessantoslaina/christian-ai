"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ctx } from "@/lib/groups";

export default function Convite({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const [msg, setMsg] = useState("Conferindo o convite…");
  const [needLogin, setNeedLogin] = useState(false);
  useEffect(() => { void (async () => {
    const c = await ctx();
    if (!c) { setNeedLogin(true); setMsg("Entre na sua conta para aceitar o convite do grupo."); return; }
    const { data, error } = await c.sb.rpc("redeem_group_invite", { invite_code: code });
    if (error) { setMsg(error.message || "Convite inválido ou expirado."); return; }
    router.replace(`/grupos/${data}`);
  })(); }, [code, router]);
  return (<><h1>Convite para grupo de estudo</h1><div className="card"><p>{msg}</p>
    {needLogin && <div className="row">
      <Link href={`/entrar?next=${encodeURIComponent(`/convite/${code}`)}`}><button type="button">Entrar e aceitar</button></Link>
      <Link href="/cadastro"><button type="button">Criar conta</button></Link></div>}
    <p><Link href="/grupos">Ver meus grupos</Link></p></div></>);
}

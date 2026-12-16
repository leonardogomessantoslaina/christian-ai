import { PLANS } from "@/lib/plans";
export default function Planos(){return(<><h1>Planos de leitura</h1>
<p>16 modelos catalogados. A inscrição, o progresso dia a dia e as medalhas entram na Fase 2, com a conta do usuário.</p>
<div className="grid">{PLANS.map(p=>(<div className="card" key={p.slug}><h2>{p.name}</h2>
<p>{p.description}</p><p className="muted">{p.days} dias · {p.kind}</p></div>))}</div></>);}

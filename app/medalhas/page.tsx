import { MEDALS } from "@/lib/medals";
export default function Medalhas(){return(<><h1>Medalhas</h1>
<p>Catálogo da fundação: uma medalha para cada plano, estilo de tradução, marco de leitura e constância. A conquista e a vitrine no perfil entram na Fase 2.</p>
<div className="grid">{MEDALS.map(m=>(<div className="card" key={m.slug}><h2>🏅 {m.name}</h2>
<p>{m.description}</p><p className="muted">{m.category} · {m.rarity}</p></div>))}</div></>);}

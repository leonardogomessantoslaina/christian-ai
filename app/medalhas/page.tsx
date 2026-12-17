"use client";
import { MEDALS } from "@/lib/medals";
import { PLANS } from "@/lib/plans";
import { useAppState } from "@/lib/store";

export default function Medalhas() {
  const state = useAppState();
  const chapters = new Set(state.readMarks.filter(r => !r.verse).map(r => `${r.book}:${r.chapter}`)).size;
  const days = new Set(state.readMarks.map(r => r.at.slice(0, 10))).size;
  const earned = new Set<string>();
  for (const m of MEDALS) {
    if (m.slug.startsWith("capitulos-") && chapters >= parseInt(m.slug.split("-")[1], 10)) earned.add(m.slug);
    if (m.slug.startsWith("constancia-") && days >= parseInt(m.slug.split("-")[1], 10)) earned.add(m.slug);
    if (m.slug.startsWith("plano-")) {
      const plan = PLANS.find(p => "plano-" + p.slug === m.slug);
      const mine = state.plans.find(x => x.slug === plan?.slug);
      if (plan && mine && mine.done.length >= plan.days) earned.add(m.slug);
    }
  }
  if (state.studies.length) earned.add("primeiro-estudo");
  if (state.outlines.length) earned.add("primeiro-esboco");
  const groups = [...new Set(MEDALS.map(m => m.category))];
  return (<>
    <h1>Medalhas</h1>
    <p>Uma para cada plano, estilo de tradução, marco de leitura e constância.
      Você já conquistou <strong>{earned.size} de {MEDALS.length}</strong> —
      {chapters} capítulos lidos, {days} dias de leitura registrados.</p>
    {groups.map(g => (
      <div key={g}>
        <h2 style={{ textTransform: "capitalize" }}>{g}</h2>
        <div className="grid">
          {MEDALS.filter(m => m.category === g).map(m => (
            <div className={"card medal" + (earned.has(m.slug) ? " earned" : "")} key={m.slug}>
              <h3>{earned.has(m.slug) ? "🏅" : "🔒"} {m.name}</h3>
              <p>{m.description}</p>
              <p className="muted">{m.rarity}{earned.has(m.slug) ? " · conquistada ✓" : ""}</p>
            </div>
          ))}
        </div>
      </div>
    ))}
    <p className="muted">Medalhas de estilo e de grupo são avaliadas quando essas leituras/grupos forem
      concluídos na conta; as demais já refletem seu progresso neste aparelho/conta.</p>
  </>);
}

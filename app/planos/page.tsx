"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { planDays, currentPlanDay } from "@/lib/planDays";
import { useAppState, update } from "@/lib/store";

const GROUPS = [
  { kind: "anual", name: "Bíblia em 1 ano (11 modelos)" },
  { kind: "nt", name: "Novo Testamento" },
  { kind: "curto", name: "Planos curtos" },
];
export default function Planos() {
  const state = useAppState();
  const [open, setOpen] = useState<string | null>(null);
  const days = useMemo(() => open ? planDays(open) : [], [open]);
  return (<>
    <h1>Planos de leitura</h1>
    <p>16 modelos, como no espaço original. Inicie um plano, marque os dias e acompanhe o progresso.
      Sem login fica neste aparelho; logado, sincroniza com sua conta.</p>
    {GROUPS.map(g => (
      <div key={g.kind}>
        <h2>{g.name}</h2>
        <div className="grid">
          {PLANS.filter(p => p.kind === g.kind).map(p => {
            const mine = state.plans.find(x => x.slug === p.slug);
            const today = mine ? currentPlanDay(mine.startedOn, p.days) : 0;
            return (
              <div className="card" key={p.slug}>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <p className="muted">{p.days} dias</p>
                {mine ? (<>
                  <p><strong>{mine.done.length}/{p.days} dias concluídos</strong> · hoje é o dia {today}</p>
                  <progress value={mine.done.length} max={p.days} style={{ width: "100%" }} />
                  <div className="row">
                    <button type="button" onClick={() => setOpen(open === p.slug ? null : p.slug)}>
                      {open === p.slug ? "Fechar dias" : "Ver dias"}</button>
                    <button type="button" onClick={() => {
                      if (confirm("Reiniciar este plano? Os dias marcados serão apagados."))
                        update(s => ({ ...s, plans: s.plans.filter(x => x.slug !== p.slug) }));
                    }}>Reiniciar</button>
                  </div>
                </>) : (
                  <button type="button" onClick={() => update(s => ({ ...s, plans: [
                    ...s.plans, { slug: p.slug, startedOn: new Date().toISOString().slice(0, 10), done: [] }] }))}>
                    Iniciar plano</button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    ))}
    {open && (() => {
      const mine = state.plans.find(x => x.slug === open);
      const plan = PLANS.find(p => p.slug === open)!;
      const today = mine ? currentPlanDay(mine.startedOn, plan.days) : 1;
      return (
        <div className="card">
          <h2>{plan.name} — dia a dia</h2>
          {days.map((d, i) => {
            const day = i + 1;
            const done = mine?.done.includes(day);
            return (
              <div key={day} className={"plan-day" + (day === today ? " today" : "")}>
                <label className="consent">
                  <input type="checkbox" checked={!!done} onChange={() => update(s => ({ ...s, plans: s.plans.map(x =>
                    x.slug === open ? { ...x, done: done ? x.done.filter(n => n !== day) : [...x.done, day].sort((a, b) => a - b) } : x) }))} />
                  <span><strong>Dia {day}</strong>{day === today ? " (hoje)" : ""} — {d.label}</span>
                </label>
                {d.refs[0] && <Link href={`/ler?livro=${d.refs[0].book}&capitulo=${d.refs[0].chapter}`}>Ler →</Link>}
              </div>
            );
          })}
        </div>
      );
    })()}
  </>);
}

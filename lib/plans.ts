// Catálogo dos 16 modelos de plano (Fase 2 implementa a geração dia a dia).
export interface ReadingPlan { slug: string; name: string; days: number; kind: string; description: string; }
export const PLANS: ReadingPlan[] = [
  { slug:"ordem-dos-livros", name:"Bíblia em 1 ano — ordem dos livros", days:365, kind:"anual", description:"Gênesis a Apocalipse, ~3-4 capítulos por dia." },
  { slug:"cronologico", name:"Bíblia em 1 ano — cronológico", days:365, kind:"anual", description:"Na ordem histórica dos acontecimentos." },
  { slug:"at-nt-diario", name:"Bíblia em 1 ano — AT + NT todo dia", days:365, kind:"anual", description:"Antigo e Novo Testamento em paralelo." },
  { slug:"at-nt-salmos-proverbios", name:"Bíblia em 1 ano — AT + NT + Salmos + Provérbios", days:365, kind:"anual", description:"Quatro trilhas diárias com sabedoria." },
  { slug:"mcheyne", name:"Método M'Cheyne", days:365, kind:"anual", description:"4 capítulos/dia; NT e Salmos duas vezes no ano." },
  { slug:"horner", name:"Sistema Horner (10 listas)", days:365, kind:"anual", description:"10 listas simultâneas, um capítulo de cada por dia." },
  { slug:"cinco-dias-semana", name:"Bíblia em 1 ano — 5 dias por semana", days:260, kind:"anual", description:"Fim de semana livre para recuperar o atraso." },
  { slug:"52-semanas-genero", name:"52 semanas por gênero literário", days:364, kind:"anual", description:"Uma semana por bloco: Lei, História, Poesia, Profetas…" },
  { slug:"nt-primeiro", name:"Novo Testamento primeiro", days:365, kind:"anual", description:"Começa pelos Evangelhos, depois o AT." },
  { slug:"salmos-todo-mes", name:"Bíblia em 1 ano + Salmos todo mês", days:365, kind:"anual", description:"Plano anual com os 150 Salmos a cada mês." },
  { slug:"proverbio-do-dia", name:"Bíblia em 1 ano + Provérbio do dia", days:365, kind:"anual", description:"O capítulo de Provérbios do dia do mês, todo dia." },
  { slug:"nt-um-ano-leve", name:"Novo Testamento em 1 ano (leve)", days:365, kind:"nt", description:"Menos de um capítulo por dia, sem pressa." },
  { slug:"5x5x5", name:"5x5x5 — NT em 5 minutos", days:260, kind:"nt", description:"5 minutos, 5 dias por semana, 5 formas de interagir." },
  { slug:"evangelhos-30", name:"Evangelhos em 30 dias", days:30, kind:"curto", description:"Mateus, Marcos, Lucas e João em um mês." },
  { slug:"salmos-30", name:"Salmos em 30 dias", days:30, kind:"curto", description:"Cinco Salmos por dia." },
  { slug:"proverbios-31", name:"Provérbios em 31 dias", days:31, kind:"curto", description:"Um capítulo por dia do mês." },
];

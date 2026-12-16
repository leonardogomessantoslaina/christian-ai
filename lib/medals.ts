// Catálogo de medalhas (regras completas na Fase 2; aqui, a fundação tipada).
export type Rarity = "bronze" | "prata" | "ouro" | "especial";
export interface Medal { slug: string; name: string; category: string; rarity: Rarity; description: string; }
const planMedals: Medal[] = [
  "ordem-dos-livros","cronologico","at-nt-diario","at-nt-salmos-proverbios","mcheyne","horner",
  "cinco-dias-semana","52-semanas-genero","nt-primeiro","salmos-todo-mes","proverbio-do-dia",
  "nt-um-ano-leve","5x5x5","evangelhos-30","salmos-30","proverbios-31",
].map(slug=>({ slug:`plano-${slug}`, name:`Plano concluído: ${slug}`, category:"plano",
  rarity: slug.includes("30")||slug.includes("31") ? "bronze" : "ouro",
  description:"Concluir todos os dias deste modelo de leitura." }));
export const MEDALS: Medal[] = [
  ...planMedals,
  ...[10,50,100,250,500,750,1000,1189].map(n=>({ slug:`capitulos-${n}`, name:`${n} capítulos lidos`,
    category:"leitura", rarity: (n>=1000?"especial":n>=250?"ouro":n>=50?"prata":"bronze") as Rarity,
    description:`Ler ${n} capítulos únicos.` })),
  ...["literal","equilibrio","linguagem-simples","parafrase","catolica","historica"].map(s=>({
    slug:`estilo-${s}`, name:`Estilo de tradução: ${s}`, category:"estilo", rarity:"prata" as Rarity,
    description:`Concluir um livro numa tradução de estilo ${s}.` })),
  ...[7,30,90,180,365].map(n=>({ slug:`constancia-${n}`, name:`${n} dias de constância`,
    category:"constancia", rarity: (n>=180?"ouro":n>=30?"prata":"bronze") as Rarity,
    description:`${n} dias de leitura (com dias de descanso permitidos).` })),
  { slug:"primeiro-estudo", name:"Primeiro estudo bíblico", category:"estudo", rarity:"bronze", description:"Concluir o primeiro estudo com IA." },
  { slug:"primeiro-esboco", name:"Primeiro esboço de pregação", category:"estudo", rarity:"bronze", description:"Montar o primeiro esboço." },
  { slug:"grupo-criado", name:"Fundador de grupo", category:"grupo", rarity:"prata", description:"Criar um grupo de estudo." },
  { slug:"grupo-plano-concluido", name:"Plano em grupo concluído", category:"grupo", rarity:"ouro", description:"Concluir um plano junto com o grupo." },
];

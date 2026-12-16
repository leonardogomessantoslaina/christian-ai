import Link from "next/link";
export default function Home() {
  return (<>
    <h1>Christian AI</h1>
    <p>Leitura bíblica em traduções de uso livre, 16 modelos de plano de leitura,
    medalhas por cada leitura concluída, grupos de estudo e estudos com IA —
    construído em fases, com login real na Fase 1.</p>
    <div className="grid">
      <div className="card"><h2>Ler a Bíblia</h2><p>Antigo e Novo Testamento, por livro e capítulo.</p><Link href="/ler">Abrir o leitor →</Link></div>
      <div className="card"><h2>Planos de leitura</h2><p>11 modelos de Bíblia em 1 ano e mais 5 planos.</p><Link href="/planos">Ver planos →</Link></div>
      <div className="card"><h2>Medalhas</h2><p>Uma para cada plano, estilo, marco e constância.</p><Link href="/medalhas">Ver medalhas →</Link></div>
      <div className="card"><h2>Grupos de estudo</h2><p>Chega na Fase 3, depois do login real.</p><Link href="/grupos">Como vai funcionar →</Link></div>
    </div>
  </>);
}

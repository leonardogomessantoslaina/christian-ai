# Christian AI — app (Fase 0: fundação local)

Aplicativo web instalável (PWA) de leitura bíblica, planos de leitura, medalhas,
grupos de estudo e estudos com IA — construído fora do Muse, em fases.
Plano completo: `~/workspace/your_files/christian-ai-plano-do-app/christian-ai-plano-do-app.md`.

**Estado atual: Fase 0.** O app abre e lê a Bíblia em traduções de uso livre,
sem login. Login real é a Fase 1; planos/medalhas na conta, Fase 2; grupos
reais, Fase 3; IA de estudos, Fase 4; lojas, Fase 5. Nada foi publicado,
nenhum repositório foi criado e nenhuma conta externa foi aberta nesta fase.

## Rodar localmente

Pré-requisito: Node.js 20+.

```bash
npm install
cp .env.example .env.local   # pode ficar vazio na Fase 0
npm run dev                  # http://localhost:3000
npm run build                # build de produção local
npm test                     # testes do catálogo (livros, planos, medalhas, licenças)
npm run typecheck
```

## Estrutura

```
app/                  rotas: / (início), /ler, /planos, /medalhas, /grupos, /configuracoes
components/Logo.tsx   logo (livro aberto, cruz dourada, nós de circuito)
lib/bible.ts          catálogo de traduções livres + 66 livros + busca de capítulo
lib/plans.ts          os 16 modelos de plano de leitura
lib/medals.ts         catálogo de medalhas
lib/supabase/         cliente Supabase (null sem variáveis — nenhum login fingido)
supabase/migrations/  schema SQL inicial com RLS (aplicar no seu projeto Supabase)
docs/                 licenças bíblicas e checklist do que só o Leonardo cria
tests/                testes automatizados do catálogo
public/icons/         ícone do PWA
```

## Texto bíblico e licenças

Somente traduções de domínio público ou licença livre, servidas pela
bible-api.com, com crédito junto ao texto. Detalhes em `docs/licencas-biblia.md`.
Traduções protegidas (NVI, ARA, NVT etc.) só entram com licença da editora.

## Próximos passos

1. Leonardo: itens de `docs/checklist-leonardo.md` (domínio, GitHub, Supabase…).
2. Fase 1: login real (e-mail, telefone, Google, Apple, Microsoft), perfil,
   consentimento LGPD e sincronização de progresso/anotações.

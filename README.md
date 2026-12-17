# Brasa & Verso IA — app (Fase 1: login real)

Aplicativo web instalável (PWA) de leitura bíblica, planos de leitura, medalhas,
grupos de estudo e estudos com IA — construído fora do Muse, em fases.
Plano completo: `~/workspace/your_files/christian-ai-plano-do-app/christian-ai-plano-do-app.md`.

**Estado atual: Fase 1.** Login real com **e-mail e senha** e **Continuar com
Google** (OAuth via Supabase), cadastro com nome e consentimentos LGPD
registrados, recuperação de senha, sessão persistente em cookies, rota
privada `/conta` (perfil, tradução/tema preferidos, consentimentos, exclusão
de conta) e sincronização básica do perfil ao logar. Por decisão do Leonardo,
só Google e e-mail por enquanto (sem Apple/Microsoft). Planos/medalhas na conta
são a Fase 2; IA de estudos, Fase 4; lojas, Fase 5. **Grupos de estudo
reais (Fase 3) implementados**: criar/entrar por convite ou grupo público,
mural em tempo real, papéis dono/admin/moderador/membro, plano do grupo com
progresso dos membros, metas coletivas, denúncia, bloqueio e moderação —
requer a migração `0004_grupos.sql` aplicada.

## Rodar localmente

Pré-requisito: Node.js 20+.

```bash
npm install
cp .env.example .env.local   # preencha URL e chave publicável do seu Supabase
npm run dev                  # http://localhost:3000
npm run build                # build de produção local
npm test                     # testes do catálogo (livros, planos, medalhas, licenças)
npm run typecheck
```

## Banco de dados (Supabase)

Aplique as migrações em ordem no SQL Editor do seu projeto (ou `supabase db push`):

1. `supabase/migrations/0001_fundacao.sql` — tabelas + RLS
2. `supabase/migrations/0002_permissoes.sql` — GRANTs de acesso da API
3. `supabase/migrations/0003_fase1.sql` — trigger que cria o perfil no cadastro
   + seed dos 16 planos e 39 medalhas (idempotente, pode rodar de novo)
4. `supabase/migrations/0004_grupos.sql` — grupos reais: metas, bloqueios,
   políticas de dono/admin, resgate de convite, realtime do mural

## O que o Leonardo precisa configurar no painel do Supabase

### URLs de autenticação (obrigatório para os links funcionarem)

Em **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000` no desenvolvimento; troque pelo domínio
  real quando publicar.
- **Redirect URLs**: adicione
  - `http://localhost:3000/auth/callback`
  - `https://SEU-DOMINIO/auth/callback` (quando houver domínio publicado)

Sem isso, confirmação de e-mail, recuperação de senha e o retorno do Google
são recusados pelo Supabase.

### Login com Google

O botão já está no app, mas só funciona depois de ativar o provedor:

1. No **Google Cloud Console**, crie um projeto (ou use um existente) e, em
   **APIs e serviços → Credenciais**, crie um **ID do cliente OAuth** do tipo
   *Aplicativo da Web*.
2. Em **URIs de redirecionamento autorizados** desse cliente, adicione a URL
   de callback que o Supabase mostra na tela do provedor Google
   (formato `https://SEU-PROJETO.supabase.co/auth/v1/callback`).
3. No **Supabase → Authentication → Providers → Google**: ative o provedor e
   cole o **Client ID** e o **Client Secret** do Google. O segredo fica só no
   painel do Supabase — nunca no código nem por chat.
4. Confira se as Redirect URLs acima incluem `/auth/callback` do app.

### E-mail e senha

Funciona sem configuração extra. Em **Authentication → Providers → Email**
você decide se a confirmação por e-mail fica ligada (recomendado). Com ela
ligada, o usuário confirma pelo link e os consentimentos aceitos no cadastro
são gravados no primeiro login; desligada, a sessão começa na hora.

### Exclusão completa da conta (opcional)

`/api/conta/excluir` apaga todos os dados do usuário. Para apagar também o
usuário de autenticação, defina `SUPABASE_SERVICE_ROLE_KEY` **somente no
servidor** (variável de ambiente da hospedagem, nunca `NEXT_PUBLIC_`, nunca
commitada). Sem ela, a rota apaga os dados, desconecta e avisa que o login
restou para remoção manual em **Authentication → Users**.

## Estrutura

```
app/                  rotas: / (início), /ler, /planos, /medalhas, /grupos,
                      /configuracoes, /entrar, /cadastro, /recuperar-senha,
                      /redefinir-senha, /conta (privada), /auth/callback,
                      /api/conta/excluir
proxy.ts              renova a sessão (cookies) e protege rotas privadas
components/           Logo, AuthNav, ProfileSync, SocialButtons,
                      ConsentCheckboxes, PreferredTranslation
lib/bible.ts          catálogo de traduções livres + 66 livros + busca de capítulo
lib/plans.ts          os 16 modelos de plano de leitura
lib/medals.ts         catálogo de medalhas
lib/auth.ts           erros pt-BR, validação, consentimentos LGPD, temas
lib/supabase/         cliente do navegador (@supabase/ssr) e do servidor
supabase/migrations/  0001 tabelas+RLS, 0002 permissões, 0003 trigger+seed
docs/                 licenças bíblicas e checklist do que só o Leonardo cria
tests/                testes automatizados do catálogo
public/icons/         ícone do PWA
```

## Texto bíblico e licenças

Somente traduções de domínio público ou licença livre, servidas pela
bible-api.com, com crédito junto ao texto. Detalhes em `docs/licencas-biblia.md`.
Traduções protegidas (NVI, ARA, NVT etc.) só entram com licença da editora.

## Próximos passos

1. Aplicar `0003_fase1.sql` no Supabase e configurar URLs/provedor Google (acima).
2. Fase 2: planos e medalhas na conta, progresso de leitura sincronizado.
3. Apple/Microsoft fora do escopo por enquanto; acesso só por Google
   e e-mail.

## Paridade com o espaço original (restaurada em 2026-12-16)

Catálogo completo de traduções (bolls.life + traduções livres da bible-api.com,
24 em português primeiro, guia de estilos e versões sem texto liberado marcadas),
leitor com AT/NT por categorias, busca por referência e palavra-chave, versículo
do dia, comparador de versões lado a lado, destaques, notas, marcas de lido em
12 cores, progresso x/1189, 16 planos com dia a dia e marcação, esboços de
pregação, biblioteca de estudos (IA na fase 4), medalhas por progresso,
configurações (logo em 5 variantes, 11 temas, cores personalizadas, fonte/
tamanho/espaçamento, tradução padrão) e navegação por abas.
Persistência: deslogado em localStorage; logado sincroniza com o Supabase
(notes, highlights, reading_progress, planos, studies, profiles.theme) e o
conteúdo local migra para a conta no primeiro login.
Aviso: traduções protegidas dependem de licença do editor para uso
público/comercial; créditos da fonte aparecem junto ao texto.

## Página de apresentação e monetização (2026-12-17)

Rota pública `/apresentacao` para divulgação: hero, recursos reais, como
funciona, planos Gratuito vs Premium (R$ 9,90/mês ou R$ 79,90/ano) e doações
por Pix — modelo freemium com doações. A assinatura ainda NÃO está aberta:
a página avisa "em breve", não simula pagamento nem coleta cartão; a chave
Pix de doações entra na página quando configurada (nenhuma chave inventada).
Compartilhamento por WhatsApp, copiar link e Web Share API, com metadados
Open Graph/Twitter. Home deslogada mostra convite para `/apresentacao`.
Premium cobra pelos recursos, nunca pelo texto de traduções protegidas.

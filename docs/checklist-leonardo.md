# Checklist — o que só o Leonardo pode criar

Nada aqui foi criado por mim, e **nenhuma senha ou chave deve ser enviada por
chat**. Quando criar cada item, você cola os valores públicos no `.env.local`
(ou no painel da Vercel/Supabase) você mesmo.

## Fase 0 → 1 (para o login real funcionar)

- [ ] **Domínio** do app (ex.: christianai.com.br, se disponível) num registrador.
      Antes: conferir disponibilidade de domínio e de marca "Christian AI".
- [ ] **GitHub:** concluir a seleção de repositórios do Muse e autorizar a
      criação do repositório `christian-ai-app` (ainda não criado).
- [ ] **Supabase:** criar conta e projeto (grátis), guardar URL e chave anon
      no `.env.local`, aplicar `supabase/migrations/0001_fundacao.sql`.
- [ ] **Vercel:** ligar o repositório ao projeto (conta você já tem) — só
      publicar depois que o repositório existir.
- [ ] **Google Cloud:** projeto + tela de consentimento OAuth para "Continuar com Google".
- [ ] **Microsoft Entra ID:** registro do aplicativo para login Microsoft.
- [ ] **Apple Developer Program:** US$ 99/ano — necessário para login Apple e App Store.
- [ ] **E-mail transacional** (confirmação/recuperação de senha) com domínio verificado.

## Fases seguintes

- [ ] **Gateway de SMS** (Twilio ou brasileiro) com saldo e teto diário — Fase 1/2, se o telefone entrar no MVP.
- [ ] **API.Bible:** conta de desenvolvedor e escolha das traduções licenciadas.
- [ ] **Google Play Console:** US$ 25 uma vez — Fase 5.
- [ ] **CNPJ**, se for cobrar assinatura ou negociar licenças (ex.: NVI) — licença de Bíblia completa não é concedida a pessoa física.
- [ ] **Revisão jurídica** de política de privacidade, termos e consentimento LGPD antes do lançamento público.

## Decisões pendentes (do plano)

1. Nome público e domínio. 2. Gratuito, assinatura ou doação.
3. Telefone/SMS já no MVP ou depois. 4. Idade mínima (13/16/18). 5. Quem modera os grupos.

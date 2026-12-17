# Mercado Pago — preparação e checklist do Leonardo

Estado em 2026-12-17: código preparado e **desligado por padrão**. Nenhuma
cobrança real foi ativada, nenhuma conta foi criada e nenhum segredo foi
pedido ou exposto. Premium: R$ 9,90/mês ou R$ 79,90/ano. Doações Pix avulsas
opcionais. Conta/grupos/Premium inicialmente para maiores de 18 anos; no
checkout Premium o usuário logado declara maioridade e isso é registrado.

## Rota escolhida

- **Premium recorrente:** assinatura Mercado Pago **sem plano associado**
  (`POST /preapproval`, `status: pending`), criada no servidor com valor e
  frequência do plano; o usuário conclui o meio de pagamento no checkout
  hospedado (`init_point`). Evita coletar cartão no nosso site.
- **Doação simples:** chave Pix pública de recebimento autorizada, exibida em
  `/apresentacao` somente quando `NEXT_PUBLIC_PIX_DONATION_KEY` estiver
  configurada.
- **Doação rastreada opcional:** Checkout Pro (`POST /checkout/preferences`),
  desligado salvo `MERCADO_PAGO_DONATIONS_ENABLED=true`.
- **Confirmação:** webhook validado por `x-signature` (HMAC-SHA256) +
  reconciliação buscando assinatura/cobrança/pagamento na API com Access
  Token. Retorno do navegador nunca libera Premium.
- **Liberação:** somente estado persistido no Supabase após cobrança aprovada
  com valor/moeda conferidos. Cancelamento para cobranças futuras e mantém
  acesso já pago até o fim do período.

Fontes oficiais consultadas em 2026-12-17:

- Criar assinatura: https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/create-preapproval/post
- Assinatura sem plano: https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/introduction
- Atualizar/cancelar assinatura: https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/update-preapproval/put
- Obter assinatura: https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-preapproval/get
- Obter cobrança autorizada: https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-authorized-payment/get
- Gestão de assinaturas: https://www.mercadopago.com.br/developers/en/docs/subscriptions/subscription-management
- Preferências/Checkout Pro: https://www.mercadopago.com.br/developers/en/reference/online-payments/checkout-pro-preferences/create-preference/post
- Obter pagamento: https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-pro-preferences/get-payment/get.md
- Webhooks/assinatura: https://www.mercadopago.com.br/developers/en/docs/checkout-pro-preferences/additional-settings/optional-notifications

## O que só o Leonardo faz

Não envie senha, Access Token, assinatura secreta do webhook nem chave
service_role por chat. Cole cada valor direto no painel indicado.

1. **Conta Mercado Pago:** abrir/confirmar a conta de vendedor, concluir
   verificação de identidade/dados que o Mercado Pago pedir e confirmar que
   a conta pode receber assinaturas no Brasil.
2. **Aplicação:** em Mercado Pago Developers → Suas integrações, criar uma
   aplicação para o Brasa & Verso IA (produto Assinaturas; Checkout Pro se
   for usar doação rastreada). Guarde as credenciais de teste e produção no
   seu gerenciador de senhas.
3. **Chave Pix de doações:** cadastrar/confirmar no banco/Mercado Pago a
   chave Pix de recebimento que você autoriza publicar. Essa chave é pública;
   senha e tokens não são.
4. **Supabase:** aplicar `supabase/migrations/0005_mercado_pago.sql` no SQL
   Editor do projeto (ou `supabase db push`), depois de conferir que é o
   projeto certo. Sem isso, checkout/status de cobrança não funcionam.
5. **Vercel:** em Project → Settings → Environment Variables, criar as
   variáveis abaixo primeiro com credenciais de **teste** e flags `false`;
   depois do teste sandbox, trocar para produção e só então ligar as flags.
6. **Webhook:** na aplicação do Mercado Pago, configurar notificações para
   `https://christian-ai-leonardo-laina.vercel.app/api/billing/mercadopago/webhook`
   nos tópicos de pagamentos, `subscription_preapproval` e
   `subscription_authorized_payment` (nomes exibidos podem variar no painel).
   Copiar a assinatura secreta gerada direto para a Vercel.
7. **Sandbox:** com usuário de teste do Mercado Pago, assinar mensal e anual,
   cancelar, simular pagamento recusado/estorno quando o painel permitir e
   conferir em `/conta` que Premium só libera após aprovação.
8. **Produção:** trocar Access Token/assinatura secreta para produção,
   `MERCADO_PAGO_ENVIRONMENT=production`, flags `true`, redeploy e fazer uma
   compra real pequena controlada somente com sua autorização expressa.

## Variáveis na Vercel (só nomes)

Servidor, secretas quando indicado:

- `MERCADO_PAGO_PREMIUM_ENABLED` — `false` até ativar; `true` liga Premium.
- `MERCADO_PAGO_DONATIONS_ENABLED` — `false` até ativar doação Checkout Pro.
- `MERCADO_PAGO_ENVIRONMENT` — `test` ou `production` (rótulo do ambiente).
- `MERCADO_PAGO_ACCESS_TOKEN` — secreto, somente servidor.
- `MERCADO_PAGO_WEBHOOK_SECRET` — secreto, somente servidor.
- `SUPABASE_SERVICE_ROLE_KEY` — secreto, somente servidor.
- `APP_BASE_URL` — `https://christian-ai-leonardo-laina.vercel.app`.

Públicas:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_PIX_DONATION_KEY` — somente a chave Pix de recebimento
  autorizada; deixe vazia enquanto não autorizar publicar.

## Pendências antes de cobrar de verdade

- Definir pessoa física/CNPJ, emissão de recibo/nota, impostos e conta de
  recebimento. Isto não é parecer jurídico/fiscal; validar com contador.
- Revisar Termos/Privacidade para assinatura, renovação, cancelamento,
  reembolso, arrependimento, falha de cobrança, período de graça e suporte.
- Confirmar taxas, prazos de repasse, chargeback e elegibilidade da conta no
  painel do Mercado Pago; valores líquidos podem diferir do preço exibido.
- Testar sandbox completo e webhook com simulação do painel.
- Garantir suporte para troca de meio de pagamento e reembolso manual no
  painel até existir tela própria.

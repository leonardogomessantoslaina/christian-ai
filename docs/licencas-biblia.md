# Licenças do texto bíblico — Fase 0

Regra: **só entra texto de tradução de uso livre ou domínio público, com fonte e
licença documentadas.** Nenhum texto de NVI, ARA, ARC (moderna), NAA, NTLH, NVT,
CNBB, Ave-Maria, Bíblia de Jerusalém etc. está neste repositório ou é buscado
pelo app. Essas exigem licença da editora (ver plano, seção "Bíblia e licenças").

## Traduções ativas no leitor (via bible-api.com)

Fonte: https://bible-api.com — serviço gratuito, sem chave, limite de
15 requisições/30s por IP; não usar para baixar a Bíblia inteira em rajada.
Licenças conferidas em https://bible-api.com/data em dez/2026:

| ID | Tradução | Idioma | Licença |
|---|---|---|---|
| arc1911 | Almeida Revista e Corrigida (Lisboa, 1911) | Português | Domínio público |
| bdl | Bíblia Desbloqueada Literal | Português (Brasil) | CC BY-SA 4.0 |
| tftp | Tradução para Tradutores (só NT) © Ellis W. Deibler, Jr. | Português (Brasil) | CC BY-SA 4.0 |
| web | World English Bible | Inglês | Domínio público |
| kjv | King James Version | Inglês | Domínio público |

O crédito de cada tradução aparece junto ao texto no leitor (`lib/bible.ts`).

## Documentada para a Fase 1

- **Bíblia Livre (BLIVRE)** © 2018 Diego Santos, Mario Sérgio e Marco Teles —
  Creative Commons Atribuição 3.0 Brasil, arquivos oficiais no eBible.org.
  Integrar a partir da fonte oficial, com o crédito obrigatório, em vez de
  depender de API de terceiros.
- **Biblica Open Nova Bíblia Viva** — CC BY-SA 4.0, com aviso obrigatório da
  Biblica. Avaliar os termos antes de ativar, principalmente para uso com IA.

## Próximos passos de licenciamento (fora da Fase 0)

1. Conta de desenvolvedor na API.Bible e seleção das traduções licenciáveis
   (ARA, ARC, NAA, NTLH, NVT) conforme o plano.
2. NVI em português: negociação direta com a Biblica, como pessoa jurídica,
   incluindo licença expressa para IA — sem isso, o texto não entra.

import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import ShareButtons from "@/components/ShareButtons";
import { billingPublicState } from "@/lib/billing/config";

// Página pública de apresentação/divulgação do Brasa & Verso IA.
// Modelo: freemium com doações. A assinatura Premium ainda NÃO está aberta:
// nada de pagamento simulado nem coleta de cartão aqui — o cadastro gratuito
// já garante acesso, e o Premium entra quando o meio de pagamento estiver ligado.
const SITE = "https://christian-ai-leonardo-laina.vercel.app";
const PAGE_URL = `${SITE}/apresentacao`;
const TITLE = "Brasa & Verso IA — Leia, compare e estude a Bíblia, grátis";
const DESCRIPTION =
  "165 traduções da Bíblia (24 em português), comparador de versões, 16 planos de leitura, notas, medalhas e grupos de estudo. Comece grátis, no celular, tablet ou computador.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/apresentacao" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Brasa & Verso IA",
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    images: [{ url: "/icons/icon.svg", alt: "Brasa & Verso IA — livro aberto com cruz dourada" }],
  },
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/icons/icon.svg"],
  },
};

const FEATURES: [string, string, string][] = [
  ["📖", "165 traduções", "Catálogo com 165 traduções do Brasil e do mundo, 24 em português, com guia de estilos: literal, equilíbrio, linguagem simples, paráfrase, católicas e históricas."],
  ["🔀", "Comparador de versões", "O mesmo capítulo ou versículo em 2 a 5 traduções, lado a lado no computador e empilhado no celular."],
  ["🔎", "Busca completa", "Encontre por referência (João 3:16) ou por palavra em toda a Bíblia, com Antigo e Novo Testamento organizados por categorias."],
  ["🗓", "16 planos de leitura", "11 modelos para ler a Bíblia em 1 ano — cronológico, M'Cheyne, Horner e mais — além de planos do Novo Testamento e planos curtos."],
  ["📝", "Notas e destaques", "Destaque versículos em cores, anote junto à passagem e marque capítulos e versículos lidos em 12 cores, com progresso de 1.189 capítulos."],
  ["🏅", "Medalhas", "Uma medalha para cada plano concluído, estilo de leitura, marco de capítulos e constância — um incentivo para não parar."],
  ["👥", "Grupos de estudo", "Crie um grupo público ou privado, convide pelo WhatsApp, converse no mural, leiam o mesmo plano e acompanhem o progresso de todos."],
  ["🎙", "Esboços de pregação", "Monte esboços com tema, texto-base, pontos, conclusão e apelo, prontos para copiar e pregar."],
  ["🎨", "Do seu jeito", "Logo com variantes de cor, 11 temas de fundo, cores personalizadas, fonte e tamanho de leitura ajustáveis — em qualquer tela."],
];

const STEPS: [string, string][] = [
  ["Crie sua conta grátis", "Entre com Google ou e-mail e senha em menos de um minuto. Sem cartão, sem compromisso."],
  ["Escolha sua tradução e um plano", "Comece pela tradução que você já conhece e um dos 16 planos — ou leia livremente, no seu ritmo."],
  ["Leia, marque e compartilhe", "Destaque, anote, ganhe medalhas e convide amigos e sua igreja para um grupo de estudo."],
];

const FAQ: [string, string][] = [
  ["O Brasa & Verso IA é gratuito?", "Sim. Leitura nas traduções livres, comparador, busca, os 16 planos, notas, destaques, medalhas e um grupo de estudo são gratuitos para sempre. O Premium, quando abrir, adiciona recursos avançados — sem tirar nada do gratuito."],
  ["Preciso de cartão para começar?", "Não. O cadastro gratuito não pede cartão nem dados de pagamento. A assinatura Premium ainda não está aberta; quando abrir, avisaremos dentro do aplicativo."],
  ["Quais traduções posso ler?", "O catálogo lista 165 traduções, 24 em português. As traduções de uso livre são lidas gratuitamente no aplicativo. Versões protegidas por direitos autorais aparecem no catálogo/guia e só terão texto quando houver licença do editor — o Premium cobra pelos recursos do aplicativo, nunca pelo texto protegido."],
  ["Funciona no meu celular?", "Sim. O Brasa & Verso IA se ajusta sozinho a celular, tablet, notebook e desktop, e pode ser instalado na tela inicial como aplicativo."],
  ["Meus dados ficam privados?", "Suas notas, destaques e progresso são privados por padrão e sincronizam só na sua conta. Convicção religiosa é dado sensível pela LGPD: pedimos consentimento específico no cadastro, não vendemos dados e não fazemos publicidade direcionada por fé. Você pode excluir sua conta quando quiser."],
  ["Posso apoiar sem assinar?", "Sim, com doações avulsas por Pix, quando a chave estiver configurada nesta página. Doar é opcional e não muda seu acesso."],
];

export default function Apresentacao() {
  const billing = billingPublicState();
  return (
    <div className="landing">
      <section className="hero">
        <Logo size={88} />
        <h1>Brasa & Verso IA</h1>
        <p className="hero-tagline">
          Leia, compare e estude a Bíblia em <strong>165 traduções</strong> — com planos,
          medalhas e grupos de estudo, no celular, tablet ou computador.
        </p>
        <div className="hero-cta">
          <Link className="btn btn-primary" href="/cadastro">Começar grátis</Link>
          <Link className="btn btn-ghost" href="/entrar">Entrar</Link>
        </div>
        <p className="muted">Grátis para começar · sem cartão · login com Google ou e-mail</p>
        <ShareButtons url={PAGE_URL} />
      </section>

      <section aria-labelledby="recursos">
        <h2 id="recursos" className="landing-h2">Tudo para a sua leitura diária</h2>
        <div className="grid landing-grid">
          {FEATURES.map(([icon, title, text]) => (
            <article className="card feature" key={title}>
              <div className="feature-icon" aria-hidden="true">{icon}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="landing-h2">Como funciona</h2>
        <ol className="steps">
          {STEPS.map(([title, text], i) => (
            <li className="card step" key={title}>
              <span className="step-num" aria-hidden="true">{i + 1}</span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="planos">
        <h2 id="planos" className="landing-h2">Gratuito para sempre, Premium para ir além</h2>
        <div className="pricing">
          <article className="card price-card">
            <h3>Gratuito</h3>
            <p className="price">R$ 0<span> para sempre</span></p>
            <ul>
              <li>Leitura nas traduções livres e catálogo completo</li>
              <li>Comparador de versões e busca</li>
              <li>16 planos de leitura</li>
              <li>Notas, destaques e marcas de lido</li>
              <li>Medalhas e progresso</li>
              <li>1 grupo de estudo</li>
            </ul>
            <Link className="btn btn-primary" href="/cadastro">Criar conta grátis</Link>
          </article>
          <article className="card price-card price-premium">
            <p className="price-badge">{billing.premiumEnabled ? "Mercado Pago" : "Em breve"}</p>
            <h3>Premium</h3>
            <p className="price">R$ 9,90<span>/mês</span></p>
            <p className="muted">ou R$ 79,90/ano</p>
            <ul>
              <li>Tudo do Gratuito</li>
              <li>Estudos bíblicos com IA</li>
              <li>Esboços de pregação assistidos</li>
              <li>Grupos de estudo ilimitados</li>
              <li>Personalização completa</li>
            </ul>
            {billing.premiumEnabled ? (
              <>
                <p className="muted">
                  Assinatura para maiores de 18 anos, paga no checkout seguro
                  do Mercado Pago. Entre na sua conta para assinar e cancelar
                  quando quiser.
                </p>
                <Link className="btn btn-primary" href="/conta">Assinar Premium</Link>
              </>
            ) : (
              <>
                <p className="muted">
                  A assinatura Premium abre em breve. Crie sua conta gratuita agora:
                  seu acesso já está garantido e você será avisado quando ela abrir.
                </p>
                <Link className="btn btn-ghost" href="/cadastro">Garantir meu acesso grátis</Link>
              </>
            )}
          </article>
        </div>
        <p className="muted license-note">
          As traduções de uso livre são gratuitas para todos. O Premium cobra pelos
          recursos do aplicativo — estudos com IA, grupos e personalização — nunca
          pelo texto de traduções protegidas, que dependem de licença dos editores.
        </p>
      </section>

      <section className="card donate" aria-labelledby="doacoes">
        <h2 id="doacoes">Apoie o Brasa & Verso IA</h2>
        <p>
          O Brasa & Verso IA é mantido de forma independente. Se ele tem abençoado a sua
          leitura, você pode apoiar com uma doação avulsa por <strong>Pix</strong> —
          qualquer valor ajuda a manter servidores, novas traduções licenciadas e
          novos recursos. Doar é opcional e não altera o seu acesso.
        </p>
        {billing.pixDonationKey ? (
          <p>
            Chave Pix de doações: <strong>{billing.pixDonationKey}</strong>
          </p>
        ) : (
          <p className="muted">
            A chave Pix de doações está sendo configurada e aparecerá aqui em breve.
            Enquanto isso, a melhor ajuda é compartilhar com amigos e com a sua igreja:
          </p>
        )}
        <ShareButtons url={PAGE_URL} />
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq" className="landing-h2">Perguntas frequentes</h2>
        {FAQ.map(([q, a]) => (
          <details className="card faq" key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <section className="hero hero-final">
        <Logo size={64} />
        <h2>Comece hoje a sua leitura</h2>
        <p className="hero-tagline">Conta gratuita, sem cartão. Sua próxima leitura está a um toque.</p>
        <div className="hero-cta">
          <Link className="btn btn-primary" href="/cadastro">Começar grátis</Link>
          <Link className="btn btn-ghost" href="/ler">Ler agora</Link>
        </div>
        <ShareButtons url={PAGE_URL} />
      </section>

      <p className="muted landing-legal">
        <Link href="/privacidade">Política de Privacidade</Link>{" · "}
        <Link href="/termos">Termos de Serviço</Link>
      </p>
    </div>
  );
}

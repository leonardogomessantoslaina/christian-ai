import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import AuthNav from "@/components/AuthNav";
import ProfileSync from "@/components/ProfileSync";
import SettingsProvider from "@/components/SettingsProvider";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://christian-ai-leonardo-laina.vercel.app"),
  title: "Christian AI",
  description: "Leitura bíblica em todas as traduções, comparador de versões, planos, medalhas, grupos de estudo e estudos com IA.",
  openGraph: {
    type: "website", locale: "pt_BR", siteName: "Christian AI",
    title: "Christian AI — Leia, compare e estude a Bíblia, grátis",
    description: "165 traduções (24 em português), comparador de versões, 16 planos, medalhas e grupos de estudo. Comece grátis.",
    images: [{ url: "/icons/icon.svg", alt: "Christian AI" }],
  },
  twitter: { card: "summary", title: "Christian AI", images: ["/icons/icon.svg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };
const TABS: [string, string][] = [
  ["/", "Início"], ["/ler", "Ler"], ["/comparar", "Comparar"], ["/planos", "Planos"],
  ["/notas", "Notas"], ["/estudos", "Estudos"], ["/esbocos", "Esboços"],
  ["/medalhas", "Medalhas"], ["/grupos", "Grupos"], ["/configuracoes", "Configurações"],
];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><body>
    <ProfileSync /><SettingsProvider />
    <header><Logo /><strong className="brand">Christian AI</strong>
      <nav className="topnav">
        {TABS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <AuthNav />
      </nav></header>
    <main>{children}</main>
    <footer>Textos servidos pela fonte pública bolls.life e, nas traduções livres, pela bible-api.com,
      com crédito junto ao texto. Traduções protegidas dependem de licença do editor para uso
      público/comercial. Login real por Google e e-mail.
      <div style={{marginTop:10}}>
        <Link href="/apresentacao">Apresentação e planos</Link>{" · "}
        <Link href="/privacidade">Política de Privacidade</Link>{" · "}
        <Link href="/termos">Termos de Serviço</Link>
      </div></footer>
    <nav className="tabbar">
      {TABS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <Link href="/conta">Conta</Link>
    </nav>
  </body></html>);
}

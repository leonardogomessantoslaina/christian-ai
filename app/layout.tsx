import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import AuthNav from "@/components/AuthNav";
import ProfileSync from "@/components/ProfileSync";
import SettingsProvider from "@/components/SettingsProvider";
import "./globals.css";
export const metadata: Metadata = { title: "Christian AI",
  description: "Leitura bíblica em todas as traduções, comparador de versões, planos, medalhas, grupos de estudo e estudos com IA." };
const TABS: [string, string][] = [
  ["/", "Início"], ["/ler", "Ler"], ["/comparar", "Comparar"], ["/planos", "Planos"],
  ["/notas", "Notas"], ["/estudos", "Estudos"], ["/esbocos", "Esboços"],
  ["/medalhas", "Medalhas"], ["/grupos", "Grupos"], ["/configuracoes", "Configurações"],
];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><body>
    <ProfileSync /><SettingsProvider />
    <header><Logo /><strong style={{fontSize:20}}>Christian AI</strong>
      <nav className="topnav">
        {TABS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <AuthNav />
      </nav></header>
    <main>{children}</main>
    <footer>Textos servidos pela fonte pública bolls.life e, nas traduções livres, pela bible-api.com,
      com crédito junto ao texto. Traduções protegidas dependem de licença do editor para uso
      público/comercial. Login real por e-mail e Google; telefone, Apple e Microsoft em breve.
      <div style={{marginTop:10}}>
        <Link href="/privacidade">Política de Privacidade</Link>{" · "}
        <Link href="/termos">Termos de Serviço</Link>
      </div></footer>
    <nav className="tabbar">
      {TABS.slice(0, 5).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <Link href="/configuracoes">Mais</Link>
    </nav>
  </body></html>);
}

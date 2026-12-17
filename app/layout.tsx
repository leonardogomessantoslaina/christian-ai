import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import AuthNav from "@/components/AuthNav";
import ProfileSync from "@/components/ProfileSync";
import "./globals.css";
export const metadata: Metadata = { title: "Christian AI",
  description: "Leitura bíblica, planos, medalhas, grupos de estudo e estudos com IA." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><body>
    <ProfileSync />
    <header><Logo /><strong style={{fontSize:20}}>Christian AI</strong>
      <nav><Link href="/ler">Ler</Link><Link href="/planos">Planos</Link>
      <Link href="/medalhas">Medalhas</Link><Link href="/grupos">Grupos</Link>
      <Link href="/configuracoes">Configurações</Link><AuthNav /></nav></header>
    <main>{children}</main>
    <footer>Texto bíblico somente de traduções de uso livre/domínio público, com fonte e licença junto ao texto. Fase 1 — login real (e-mail e Google); telefone, Apple e Microsoft em breve.</footer>
  </body></html>);
}

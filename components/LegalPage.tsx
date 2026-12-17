import Link from "next/link";
import Logo from "@/components/Logo";

export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <article className="card legal">
      <div className="legal-head">
        <Logo size={52} />
        <div>
          <h1>{title}</h1>
          <p className="muted">Brasa & Verso IA · Última atualização: 17 de dezembro de 2026</p>
        </div>
      </div>
      <p>{intro}</p>
      {children}
      <hr />
      <p className="muted">
        Veja também: <Link href="/privacidade">Política de Privacidade</Link> ·{" "}
        <Link href="/termos">Termos de Serviço</Link>
      </p>
    </article>
  );
}

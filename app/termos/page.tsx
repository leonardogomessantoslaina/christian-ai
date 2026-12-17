import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Termos de Serviço — Brasa & Verso IA",
  description:
    "Condições de uso do Brasa & Verso IA: conta, leitura bíblica, grupos de estudo, conteúdo do usuário e licenças das traduções.",
};

export default function Termos() {
  return (
    <LegalPage
      title="Termos de Serviço"
      intro="Estes Termos regulam o uso do site e do aplicativo Brasa & Verso IA, de leitura e estudo bíblico. Ao criar uma conta ou usar o aplicativo, você concorda com estes Termos e com a Política de Privacidade."
    >
      <h2>1. O serviço</h2>
      <p>
        O Brasa & Verso IA, mantido por <strong>Leonardo Gomes Santos Laina</strong>, oferece leitura da
        Bíblia em diversas traduções, comparador de versões, busca, planos de leitura, destaques,
        notas, estudos, esboços de pregação, medalhas e grupos de estudo. Alguns recursos podem ser
        disponibilizados, alterados ou descontinuados ao longo do tempo, e funções em
        desenvolvimento podem ser identificadas como tal no aplicativo.
      </p>

      <h2>2. Uso pessoal</h2>
      <p>
        O aplicativo destina-se ao uso pessoal de leitura e estudo. Você não deve usá-lo para fins
        ilícitos, para prejudicar terceiros ou para tentar acessar dados, contas ou sistemas sem
        autorização. O uso deve respeitar a legislação aplicável; crianças e adolescentes devem
        utilizá-lo com o conhecimento e o acompanhamento de seus responsáveis, quando exigido por
        lei.
      </p>

      <h2>3. Sua conta</h2>
      <ul>
        <li>
          Você pode criar conta com e-mail e senha ou entrar com o Google, informando dados
          verdadeiros e mantendo-os atualizados.
        </li>
        <li>
          Você é responsável por manter a confidencialidade da sua senha e por toda atividade
          realizada na sua conta. Avise pelo aplicativo se suspeitar de acesso não autorizado.
        </li>
        <li>
          Ao entrar com o Google, você autoriza o compartilhamento do seu nome, e-mail e foto de
          perfil para identificação da conta, conforme a{" "}
          <Link href="/privacidade">Política de Privacidade</Link>.
        </li>
        <li>
          Você pode excluir sua conta a qualquer momento em Minha conta. A exclusão remove o acesso
          e os dados associados, conforme a Política de Privacidade.
        </li>
      </ul>

      <h2>4. Conduta e grupos de estudo</h2>
      <p>
        Nos grupos e em qualquer espaço de interação, você concorda em tratar os demais com respeito
        e em não publicar conteúdo ilícito, ofensivo, discriminatório, difamatório, que incite
        violência, que viole direitos de terceiros ou que exponha dados pessoais de outras pessoas
        sem autorização. Também são proibidos spam, fraude, tentativas de invasão, automação abusiva
        e qualquer uso que comprometa a segurança ou o funcionamento do serviço.
      </p>
      <p>
        Administradores de grupo podem gerenciar membros e conteúdos do seu grupo. O Brasa & Verso IA
        pode remover conteúdos, restringir recursos ou encerrar contas que violem estes Termos ou a
        lei, inclusive a partir de denúncias de usuários. Você pode denunciar conteúdos e sair de
        grupos a qualquer momento pelos recursos do aplicativo, quando disponíveis.
      </p>

      <h2>5. Seu conteúdo</h2>
      <p>
        Notas, destaques, estudos, esboços, mensagens e demais conteúdos criados por você continuam
        sendo seus. Ao salvá-los ou publicá-los no aplicativo, você concede ao Brasa & Verso IA uma
        licença limitada, não exclusiva e gratuita apenas para armazenar, processar e exibir esse
        conteúdo na medida necessária para operar o serviço — por exemplo, sincronizar entre seus
        aparelhos e mostrar a membros do grupo aquilo que você publicar em um grupo. Você é
        responsável pelo conteúdo que cria e compartilha e declara ter os direitos necessários para
        isso.
      </p>

      <h2>6. Textos bíblicos e licenças de terceiros</h2>
      <p>
        As traduções da Bíblia pertencem aos seus respectivos detentores de direitos. Os textos são
        exibidos com crédito e indicação de licença junto ao conteúdo, quando aplicável. Traduções
        em domínio público ou sob licenças livres podem ser usadas conforme os termos dessas
        licenças. Traduções protegidas por direitos autorais são exibidas apenas para leitura e
        estudo pessoal dentro do aplicativo, na medida permitida pela fonte ou licença aplicável;
        você não deve copiar, redistribuir, publicar ou explorar comercialmente textos protegidos
        sem autorização do detentor dos direitos. Versões sem texto liberado podem aparecer apenas
        no catálogo ou guia, sem o texto integral.
      </p>
      <p>
        O nome, o logotipo e a identidade visual do Brasa & Verso IA não podem ser usados para sugerir
        vínculo ou endosso sem autorização prévia.
      </p>

      <h2>7. Recursos de inteligência artificial</h2>
      <p>
        Quando recursos de IA estiverem disponíveis — como sugestões de estudo ou de esboço — eles
        servem como apoio ao estudo e podem conter imprecisões. Confira sempre as referências e o
        texto bíblico na tradução de sua preferência. O conteúdo gerado não substitui o estudo
        pessoal, a orientação pastoral ou aconselhamento profissional de qualquer natureza.
      </p>

      <h2>8. Disponibilidade e alterações do serviço</h2>
      <p>
        Trabalhamos para manter o aplicativo disponível e seguro, mas ele é fornecido “como está” e
        pode passar por manutenções, falhas de fornecedores, indisponibilidade de fontes de texto ou
        interrupções temporárias, sem garantia de funcionamento ininterrupto. Podemos alterar,
        suspender ou descontinuar recursos; quando uma mudança afetar de forma relevante o uso da
        sua conta, procuraremos avisar pelo aplicativo.
      </p>

      <h2>9. Limitação de responsabilidade</h2>
      <p>
        Na máxima extensão permitida pela lei, o Brasa & Verso IA não se responsabiliza por danos
        indiretos decorrentes do uso ou da impossibilidade de uso do aplicativo, por conteúdos
        publicados por usuários em grupos, por decisões tomadas com base em estudos ou sugestões do
        aplicativo, nem por serviços de terceiros (como provedores de login e fontes de texto).
        Nada nestes Termos limita direitos que a legislação brasileira garante a você, inclusive os
        de consumidor e os previstos na LGPD.
      </p>

      <h2>10. Privacidade</h2>
      <p>
        O tratamento dos seus dados pessoais, incluindo o dado sensível de convicção religiosa e o
        login com Google, é descrito na <Link href="/privacidade">Política de Privacidade</Link>,
        que faz parte destes Termos.
      </p>

      <h2>11. Encerramento</h2>
      <p>
        Você pode deixar de usar o aplicativo e excluir sua conta a qualquer momento. Podemos
        suspender ou encerrar o acesso em caso de violação destes Termos, risco à segurança ou
        exigência legal. As disposições sobre conteúdo, licenças, responsabilidade e privacidade
        permanecem aplicáveis após o encerramento, no que couber.
      </p>

      <h2>12. Alterações destes Termos</h2>
      <p>
        Podemos atualizar estes Termos para refletir mudanças no serviço ou na legislação. A versão
        vigente fica publicada nesta página, com a data de atualização. Alterações relevantes serão
        comunicadas no aplicativo; continuar usando o Brasa & Verso IA após a publicação significa
        concordar com a nova versão. Se você não concordar, pode excluir sua conta.
      </p>

      <h2>13. Lei aplicável e contato</h2>
      <p>
        Estes Termos são regidos pela legislação brasileira. Dúvidas sobre estes Termos podem ser
        encaminhadas pelo próprio aplicativo, na área Minha conta.
      </p>
    </LegalPage>
  );
}

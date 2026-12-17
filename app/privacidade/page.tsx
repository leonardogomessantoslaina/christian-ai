import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Política de Privacidade — Brasa & Verso IA",
  description:
    "Como o Brasa & Verso IA coleta, usa, armazena e protege dados pessoais, incluindo login com Google e dados de leitura bíblica.",
};

export default function Privacidade() {
  return (
    <LegalPage
      title="Política de Privacidade"
      intro="Esta Política explica, de forma direta, quais dados pessoais o Brasa & Verso IA trata, para quê, com quem eles são compartilhados para o aplicativo funcionar e quais são os seus direitos. Ela se aplica ao site e ao aplicativo Brasa & Verso IA."
    >
      <h2>1. Quem é o responsável</h2>
      <p>
        O responsável pelo Brasa & Verso IA é <strong>Leonardo Gomes Santos Laina</strong>, pessoa
        física desenvolvedora do aplicativo. Solicitações sobre privacidade e sobre os seus dados
        podem ser feitas pelo próprio aplicativo, na área <Link href="/conta">Minha conta</Link>,
        onde também é possível gerenciar consentimentos e excluir a conta.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <ul>
        <li>
          <strong>Dados da conta:</strong> nome de exibição, endereço de e-mail e, quando você entra
          com o Google, a foto de perfil associada à sua Conta do Google. A senha, no cadastro por
          e-mail, é tratada pelo serviço de autenticação de forma protegida e nunca é exibida no
          aplicativo.
        </li>
        <li>
          <strong>Dados de uso e estudo:</strong> progresso e marcas de leitura, tradução preferida,
          planos de leitura e dias concluídos, destaques, notas, estudos bíblicos salvos, esboços de
          pregação, medalhas e preferências de aparência e leitura.
        </li>
        <li>
          <strong>Dados de grupos:</strong> participação em grupos de estudo, papel no grupo,
          mensagens e conteúdos que você publicar para os membros, convites e registros necessários
          para moderação e segurança.
        </li>
        <li>
          <strong>Dados técnicos mínimos:</strong> registros de sessão e de funcionamento necessários
          para autenticação, segurança, prevenção de abuso e diagnóstico de erros.
        </li>
        <li>
          <strong>Dados no seu aparelho:</strong> quando você usa o aplicativo sem entrar na conta,
          preferências e conteúdos podem ficar salvos localmente no navegador/aparelho. Ao entrar,
          esses dados podem ser sincronizados com a sua conta.
        </li>
      </ul>
      <p>
        Não pedimos acesso aos seus contatos, arquivos, calendário ou outros serviços do Google, e
        não coletamos dados que não sejam necessários para as funções descritas nesta Política.
      </p>

      <h2>3. Login com Google</h2>
      <p>
        Ao escolher “Continuar com Google”, o Brasa & Verso IA solicita apenas as permissões básicas de
        identificação — nome, endereço de e-mail e foto de perfil (escopos de perfil e e-mail).
        Usamos essas informações somente para criar e identificar a sua conta, permitir o seu acesso
        e exibir o seu perfil no aplicativo. Não usamos os dados recebidos do Google para
        publicidade, não os vendemos e não os compartilhamos com terceiros para fins de marketing.
        Você pode revogar o acesso do Brasa & Verso IA à sua Conta do Google a qualquer momento nas
        configurações de segurança da sua conta Google; a revogação não apaga automaticamente os
        dados já salvos no Brasa & Verso IA, que podem ser excluídos em Minha conta.
      </p>

      <h2>4. Para que usamos os dados</h2>
      <ul>
        <li>criar e manter a sua conta e permitir o login por e-mail ou Google;</li>
        <li>salvar e sincronizar leituras, planos, notas, destaques, estudos, esboços e medalhas;</li>
        <li>permitir grupos de estudo, convites, participação e moderação;</li>
        <li>manter suas preferências de tradução, tema e leitura;</li>
        <li>proteger a conta, prevenir abuso e corrigir falhas;</li>
        <li>
          enviar comunicações sobre o aplicativo somente quando você autorizar essa opção, com
          possibilidade de cancelamento.
        </li>
      </ul>

      <h2>5. Dado sensível: convicção religiosa</h2>
      <p>
        Leituras bíblicas, notas, destaques, estudos, esboços e participação em grupos podem revelar
        convicção religiosa. Pela Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018), esse é
        um <strong>dado pessoal sensível</strong>. Por isso, o tratamento desses dados no Brasa & Verso IA depende do seu <strong>consentimento específico e destacado</strong>, solicitado no
        cadastro conforme o art. 11 da LGPD, e eles são usados somente para o funcionamento do
        aplicativo. Seus dados de estudo são privados por padrão: só ficam visíveis para outras
        pessoas quando você os compartilha, por exemplo ao publicar em um grupo.
      </p>
      <p>
        Você pode revogar esse consentimento em Minha conta. Com a revogação, o tratamento desses
        dados para as finalidades do aplicativo é interrompido, e você pode excluir a conta e os
        dados associados. A revogação não afeta tratamentos já realizados de forma lícita antes dela.
      </p>

      <h2>6. Bases legais</h2>
      <p>
        Tratamos dados pessoais com base, conforme o caso: no seu consentimento, inclusive o
        consentimento específico para dado sensível; na execução do serviço que você solicita ao
        criar a conta e usar o aplicativo; no cumprimento de obrigações legais; e no legítimo
        interesse de manter a segurança e prevenir abuso, sempre respeitados os seus direitos.
      </p>

      <h2>7. Compartilhamento e fornecedores</h2>
      <p>
        Não vendemos dados pessoais e não fazemos publicidade direcionada com base na sua fé ou nos
        seus hábitos de leitura. Compartilhamos dados apenas com fornecedores necessários para o
        funcionamento do serviço, na medida do necessário:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> — autenticação, banco de dados e armazenamento dos dados da conta
          e do estudo;
        </li>
        <li>
          <strong>Vercel</strong> — hospedagem e entrega do aplicativo;
        </li>
        <li>
          <strong>Google</strong> — somente para o login com Google, quando você escolhe essa opção;
        </li>
        <li>
          <strong>Fontes de texto bíblico</strong> — ao ler um capítulo, o aplicativo solicita o
          texto à fonte da tradução; essa solicitação não inclui suas notas nem o conteúdo da sua
          conta.
        </li>
      </ul>
      <p>
        Esses fornecedores podem processar dados em servidores fora do Brasil. Nesses casos, a
        transferência internacional ocorre para viabilizar o serviço, com as salvaguardas previstas
        na LGPD e nos contratos com esses fornecedores. Também podemos compartilhar dados quando
        exigido por lei ou ordem de autoridade competente.
      </p>

      <h2>8. Cookies e armazenamento local</h2>
      <p>
        Usamos cookies e armazenamento local estritamente necessários para manter a sua sessão
        conectada, lembrar preferências (como tradução, tema e posição de leitura) e guardar dados
        de estudo no aparelho quando você não está logado. Não usamos cookies de publicidade nem de
        rastreamento para fins de marketing. Você pode limpar esses dados nas configurações do seu
        navegador; ao fazer isso, pode ser necessário entrar novamente e preferências locais podem
        ser perdidas.
      </p>

      <h2>9. Por quanto tempo guardamos</h2>
      <p>
        Guardamos os dados da conta e de estudo enquanto a sua conta existir ou enquanto forem
        necessários para as finalidades desta Política. Ao excluir a conta em Minha conta, os dados
        associados são removidos dos sistemas ativos do aplicativo. Registros mínimos podem ser
        mantidos pelo prazo exigido por lei ou para comprovação de consentimentos e segurança, e
        cópias de segurança são eliminadas no ciclo normal de retenção dos fornecedores.
      </p>

      <h2>10. Segurança</h2>
      <p>
        Adotamos medidas técnicas e organizacionais proporcionais ao serviço, como conexão
        criptografada (HTTPS), autenticação gerenciada por fornecedor especializado, regras de
        acesso que limitam cada usuário aos próprios dados e acesso de grupos restrito aos membros.
        Nenhum sistema é totalmente imune a incidentes; se ocorrer um incidente de segurança
        relevante envolvendo dados pessoais, adotaremos as medidas de contenção e comunicação
        previstas na LGPD.
      </p>

      <h2>11. Seus direitos</h2>
      <p>
        Nos termos da LGPD, você pode solicitar: confirmação e acesso aos seus dados; correção de
        dados incompletos ou desatualizados; anonimização, bloqueio ou eliminação de dados
        desnecessários ou tratados em desconformidade; portabilidade, quando aplicável; informação
        sobre compartilhamentos; revogação do consentimento; e eliminação dos dados tratados com
        base no consentimento. Grande parte dessas ações pode ser feita diretamente em{" "}
        <Link href="/conta">Minha conta</Link>, incluindo a exclusão da conta. Você também pode
        apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).
      </p>

      <h2>12. Crianças e adolescentes</h2>
      <p>
        O Brasa & Verso IA deve ser usado em conformidade com a legislação aplicável. Crianças e
        adolescentes devem utilizá-lo com o conhecimento e o acompanhamento de seus responsáveis,
        quando exigido por lei, em especial para a criação de conta e participação em grupos.
      </p>

      <h2>13. Textos bíblicos e direitos de terceiros</h2>
      <p>
        As traduções da Bíblia exibidas no aplicativo pertencem aos seus respectivos detentores de
        direitos e são apresentadas com crédito e licença junto ao texto, quando aplicável. Esta
        Política trata de dados pessoais; as condições de uso dos textos estão nos{" "}
        <Link href="/termos">Termos de Serviço</Link>.
      </p>

      <h2>14. Alterações desta Política</h2>
      <p>
        Podemos atualizar esta Política para refletir mudanças no aplicativo ou na legislação. A
        versão vigente fica publicada nesta página, com a data de atualização. Mudanças relevantes
        serão comunicadas no aplicativo e, quando exigido, um novo consentimento será solicitado.
      </p>
    </LegalPage>
  );
}

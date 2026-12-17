// Utilitários da Fase 1 (login real): erros em pt-BR, validação,
// consentimentos LGPD e preferências de perfil.

export const CONSENT_VERSION = "2026-12-16-v1";

export type ConsentKind =
  | "termos"
  | "privacidade"
  | "dado_sensivel_religioso"
  | "comunicacoes";

export interface ConsentDef {
  kind: ConsentKind;
  title: string;
  text: string;
  required: boolean;
}

// Textos exibidos no cadastro e em /conta. O de dado sensível é específico,
// como pede a LGPD (art. 11): convicção religiosa é dado pessoal sensível.
export const CONSENTS: ConsentDef[] = [
  {
    kind: "termos",
    title: "Termos de uso",
    text: "Li e aceito os Termos de Uso do Brasa & Verso IA.",
    required: true,
  },
  {
    kind: "privacidade",
    title: "Política de privacidade",
    text: "Li e aceito a Política de Privacidade: meus dados ficam privados por padrão, não são vendidos e posso excluí-los quando quiser em Minha conta.",
    required: true,
  },
  {
    kind: "dado_sensivel_religioso",
    title: "Dado sensível: convicção religiosa (LGPD)",
    text: "Autorizo, de forma específica e destacada, o tratamento dos dados que revelam minha convicção religiosa (leituras, anotações, destaques, estudos, esboços e participação em grupos de estudo) somente para o funcionamento do Brasa & Verso IA, conforme a LGPD (Lei 13.709/2018, art. 11). Posso revogar esta autorização em Minha conta; ao revogar, esses dados deixam de ser tratados e posso excluí-los.",
    required: true,
  },
  {
    kind: "comunicacoes",
    title: "Comunicações (opcional)",
    text: "Quero receber e-mails sobre novidades, planos de leitura e lembretes do Brasa & Verso IA. Posso cancelar quando quiser.",
    required: false,
  },
];

export const THEMES = [
  { id: "aparelho", name: "Seguir o aparelho (claro/escuro automático)" },
  { id: "claro", name: "Claro (pergaminho)" },
  { id: "escuro", name: "Escuro (noite azul)" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  preferred_translation: string;
  theme: { mode?: ThemeId } & Record<string, unknown>;
  ranking_opt_in: boolean;
  created_at: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) return "Informe seu e-mail.";
  if (!EMAIL_RE.test(email.trim())) return "E-mail inválido. Confira e tente de novo.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Informe uma senha.";
  if (password.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))
    return "Use letras e números na senha.";
  return null;
}

// Traduz as mensagens mais comuns do Supabase Auth para pt-BR.
export function authErrorPt(message: string | undefined | null): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials"))
    return "E-mail ou senha incorretos. Confira e tente de novo.";
  if (m.includes("email not confirmed"))
    return "Seu e-mail ainda não foi confirmado. Abra o link que enviamos para sua caixa de entrada (confira também o spam).";
  if (m.includes("user already registered") || m.includes("already been registered"))
    return "Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.";
  if (m.includes("password should be") || m.includes("weak password"))
    return "Senha fraca demais. Use pelo menos 8 caracteres, com letras e números.";
  const waitSeconds = m.match(/only request this after (\d+) seconds?/);
  if (waitSeconds)
    return `Aguarde ${waitSeconds[1]} segundos para tentar de novo.`;
  if (m.includes("rate limit") || m.includes("too many requests"))
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
  if (m.includes("error sending") || m.includes("failed to send"))
    return "Não conseguimos enviar o e-mail agora. Confira o endereço e tente de novo em instantes.";
  if (m.includes("network") || m.includes("fetch"))
    return "Falha de conexão. Verifique sua internet e tente de novo.";
  if (m.includes("token has expired") || m.includes("expired"))
    return "Este link expirou. Peça um novo link e tente de novo.";
  if (m.includes("same password"))
    return "A nova senha precisa ser diferente da atual.";
  return message
    ? `Não foi possível concluir: ${message}`
    : "Não foi possível concluir. Tente de novo em instantes.";
}

// Só aceita caminhos internos como destino pós-login (evita open redirect).
export function safeNext(next: string | null | undefined, fallback = "/conta"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}

export const PENDING_CONSENTS_KEY = "christian-ai:consentimentos-pendentes";
export const PENDING_DISPLAY_NAME_KEY = "christian-ai:nome-pendente";
export const PREFERRED_TRANSLATION_KEY = "christian-ai:traducao-preferida";

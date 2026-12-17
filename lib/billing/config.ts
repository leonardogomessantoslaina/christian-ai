// Configuração de cobrança — SOMENTE servidor.
// Desligado por padrão: sem as variáveis e sem a flag explícita, nenhuma
// rota cria checkout/assinatura e a interface continua "Em breve".
// Nunca importe este arquivo em componente client.

const DEFAULT_BASE_URL = "https://christian-ai-leonardo-laina.vercel.app";

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

function validBaseUrl(value: string): string {
  try {
    const url = new URL(value || DEFAULT_BASE_URL);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !local) return DEFAULT_BASE_URL;
    return url.origin;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export interface BillingConfig {
  baseUrl: string;
  environment: "test" | "production";
  accessToken: string;
  webhookSecret: string;
  premiumEnabled: boolean;
  donationsCheckoutEnabled: boolean;
  pixDonationKey: string;
  missingPremium: string[];
  missingDonations: string[];
}

export function billingConfig(): BillingConfig {
  const accessToken = clean(process.env.MERCADO_PAGO_ACCESS_TOKEN);
  const webhookSecret = clean(process.env.MERCADO_PAGO_WEBHOOK_SECRET);
  const serviceRole = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const supabaseUrl = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  const missingPremium: string[] = [];
  if (process.env.MERCADO_PAGO_PREMIUM_ENABLED !== "true")
    missingPremium.push("MERCADO_PAGO_PREMIUM_ENABLED");
  if (!accessToken) missingPremium.push("MERCADO_PAGO_ACCESS_TOKEN");
  if (!webhookSecret) missingPremium.push("MERCADO_PAGO_WEBHOOK_SECRET");
  if (!serviceRole) missingPremium.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl) missingPremium.push("NEXT_PUBLIC_SUPABASE_URL");

  const missingDonations: string[] = [];
  if (process.env.MERCADO_PAGO_DONATIONS_ENABLED !== "true")
    missingDonations.push("MERCADO_PAGO_DONATIONS_ENABLED");
  if (!accessToken) missingDonations.push("MERCADO_PAGO_ACCESS_TOKEN");
  if (!webhookSecret) missingDonations.push("MERCADO_PAGO_WEBHOOK_SECRET");
  if (!serviceRole) missingDonations.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl) missingDonations.push("NEXT_PUBLIC_SUPABASE_URL");

  return {
    baseUrl: validBaseUrl(
      clean(process.env.APP_BASE_URL) || clean(process.env.NEXT_PUBLIC_SITE_URL),
    ),
    environment:
      process.env.MERCADO_PAGO_ENVIRONMENT === "production"
        ? "production"
        : "test",
    accessToken,
    webhookSecret,
    premiumEnabled: missingPremium.length === 0,
    donationsCheckoutEnabled: missingDonations.length === 0,
    // Chave Pix de RECEBIMENTO autorizada pelo Leonardo. É pública por
    // natureza; nunca coloque aqui senha, token ou chave secreta.
    pixDonationKey: clean(process.env.NEXT_PUBLIC_PIX_DONATION_KEY),
    missingPremium,
    missingDonations,
  };
}

export function billingPublicState() {
  const config = billingConfig();
  return {
    premiumEnabled: config.premiumEnabled,
    donationsCheckoutEnabled: config.donationsCheckoutEnabled,
    pixDonationKey: config.pixDonationKey || null,
    environment: config.environment,
  };
}

import { createClient } from "@supabase/supabase-js";

// Cliente administrativo — SOMENTE servidor, para escrita sensível de
// cobrança via service_role. Nunca importe em componente client e nunca
// prefixe a chave com NEXT_PUBLIC_.
export function supabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const serviceRole = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceRole) return null;
  return createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

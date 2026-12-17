import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Cliente do servidor: lê/grava a sessão nos cookies da requisição.
// Usado em páginas protegidas, no /auth/callback e em rotas de API.
// Nunca usa a service_role — aqui vale o RLS do usuário logado.
export async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  const cookieStore = await cookies();
  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chamado de um Server Component (cookies somente leitura):
          // o proxy.ts renova a sessão, então ignorar aqui é seguro.
        }
      },
    },
  });
}

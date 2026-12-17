import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

// Exclusão de conta (LGPD). Roda só no servidor.
// 1) Apaga os dados do usuário nas tabelas (com a sessão dele; RLS vale).
// 2) Apaga o usuário de autenticação — isso exige a service_role, que
//    NUNCA vai para o navegador. Sem SUPABASE_SERVICE_ROLE_KEY no servidor,
//    os dados são apagados e a resposta traz um aviso claro de que o
//    login em si ainda existe e precisa ser removido no painel.
export async function POST() {
  const supabase = await supabaseServer();
  if (!supabase)
    return NextResponse.json(
      { ok: false, error: "Login ainda não configurado neste ambiente." },
      { status: 501 },
    );
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json(
      { ok: false, error: "Você precisa estar logado para excluir a conta." },
      { status: 401 },
    );

  // Ordem respeita as chaves estrangeiras de 0001.
  const deletions: [string, string][] = [
    ["reports", "reporter_id"],
    ["group_posts", "author_id"],
    ["group_invites", "created_by"],
    ["group_members", "user_id"],
    ["plan_day_completions", "user_id"],
    ["plan_enrollments", "user_id"],
    ["user_medals", "user_id"],
    ["studies", "user_id"],
    ["highlights", "user_id"],
    ["notes", "user_id"],
    ["reading_progress", "user_id"],
    ["consents", "user_id"],
    ["groups", "created_by"], // cascata: membros, convites, mural, inscrições do grupo
    ["profiles", "id"],
  ];
  for (const [table, column] of deletions) {
    const { error } = await supabase.from(table).delete().eq(column, user.id);
    if (error)
      return NextResponse.json(
        {
          ok: false,
          error: `Não foi possível apagar os dados em ${table}: ${error.message}`,
        },
        { status: 500 },
      );
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!serviceKey || !url) {
    await supabase.auth.signOut();
    return NextResponse.json({
      ok: true,
      authUserDeleted: false,
      warning:
        "Seus dados foram apagados e você foi desconectado. O login em si (e-mail/senha) ainda existe porque a exclusão do usuário de autenticação exige a chave service_role configurada no servidor (SUPABASE_SERVICE_ROLE_KEY), que não está definida. Para removê-lo por completo, o administrador precisa excluir o usuário em Supabase → Authentication → Users, ou configurar a chave no servidor.",
    });
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error: adminError } = await admin.auth.admin.deleteUser(user.id);
  await supabase.auth.signOut();
  if (adminError)
    return NextResponse.json({
      ok: true,
      authUserDeleted: false,
      warning: `Seus dados foram apagados, mas a exclusão do usuário de autenticação falhou: ${adminError.message}. Remova em Supabase → Authentication → Users.`,
    });
  return NextResponse.json({ ok: true, authUserDeleted: true });
}

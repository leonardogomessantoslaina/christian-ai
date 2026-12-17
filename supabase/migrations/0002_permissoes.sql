-- Christian AI — permissões de acesso (Fase 0/1).
-- As tabelas foram criadas em 0001, mas o Supabase atual não concede acesso
-- automaticamente: sem estes GRANTs a API responde "permission denied".
-- Quem filtra as linhas continua sendo o RLS de 0001 (só o dono / membros).

-- Catálogos públicos de leitura (planos e medalhas)
grant select on public.plans, public.medals to anon, authenticated;

-- Tabelas do usuário: acesso para logados; RLS limita às próprias linhas
grant select, insert, update, delete on
  public.profiles,
  public.consents,
  public.reading_progress,
  public.notes,
  public.highlights,
  public.plan_enrollments,
  public.plan_day_completions,
  public.user_medals,
  public.groups,
  public.group_members,
  public.group_invites,
  public.group_posts,
  public.reports,
  public.studies
to authenticated;

-- Função auxiliar de membros de grupo, usada pelas políticas
grant execute on function public.is_group_member(uuid) to authenticated;

-- service_role (somente servidor) com acesso total
grant all on all tables in schema public to service_role;

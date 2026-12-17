-- Christian AI — Fase 3: grupos de estudo reais.
-- Reaproveita groups/group_members/group_invites/group_posts/reports de 0001.
-- Adiciona: metas coletivas, bloqueios, políticas de dono/admin/moderador,
-- entrada só por convite ou grupo aberto, resgate de convite seguro,
-- leitura de perfil/progresso apenas entre membros do mesmo grupo, realtime.

create table if not exists public.group_goals (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  title text not null,
  target int not null check (target > 0),
  unit text not null default 'capítulos',
  current int not null default 0 check (current >= 0),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create table if not exists public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.group_goals enable row level security;
alter table public.user_blocks enable row level security;

create or replace function public.group_role(g uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from public.group_members where group_id = g and user_id = auth.uid();
$$;
create or replace function public.is_group_admin(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.groups where id = g and created_by = auth.uid())
      or public.group_role(g) in ('admin','moderador');
$$;
create or replace function public.shares_group_with(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.group_members a
    join public.group_members b on b.group_id = a.group_id
    where a.user_id = auth.uid() and b.user_id = u);
$$;

-- Entrada direta só em grupo aberto; fechado entra pelo resgate de convite.
drop policy if exists members_self_join on public.group_members;
create policy members_self_join on public.group_members for insert
  with check (auth.uid() = user_id and role = 'membro'
    and exists (select 1 from public.groups g where g.id = group_id and g.privacy = 'aberto'));
create policy members_creator_join on public.group_members for insert
  with check (auth.uid() = user_id
    and exists (select 1 from public.groups g where g.id = group_id and g.created_by = auth.uid()));
-- Dono/admin remove membro e muda papel (não o dono do grupo).
create policy members_admin_delete on public.group_members for delete
  using (public.is_group_admin(group_id)
    and user_id <> (select created_by from public.groups where id = group_id));
create policy members_admin_update on public.group_members for update
  using (public.is_group_admin(group_id)
    and user_id <> (select created_by from public.groups where id = group_id))
  with check (public.is_group_admin(group_id));

-- Grupo: dono edita/exclui; admin/moderador edita.
create policy groups_admin_update on public.groups for update
  using (public.is_group_admin(id)) with check (public.is_group_admin(id));
create policy groups_owner_delete on public.groups for delete
  using (auth.uid() = created_by);

-- Convites: admin/moderador cria e revoga; membro lê.
create policy invites_admin_insert on public.group_invites for insert
  with check (auth.uid() = created_by and public.is_group_admin(group_id));
create policy invites_admin_delete on public.group_invites for delete
  using (public.is_group_admin(group_id));

-- Resgate de convite (security definer valida código, validade e usos).
create or replace function public.redeem_group_invite(invite_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare inv public.group_invites%rowtype;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta para aceitar o convite.'; end if;
  select * into inv from public.group_invites where code = upper(trim(invite_code)) for update;
  if not found then raise exception 'Convite não encontrado. Confira o código.'; end if;
  if inv.expires_at is not null and inv.expires_at < now() then raise exception 'Este convite expirou.'; end if;
  if inv.max_uses is not null and inv.uses >= inv.max_uses then raise exception 'Este convite atingiu o limite de usos.'; end if;
  if exists (select 1 from public.user_blocks b
             join public.groups g on g.id = inv.group_id
             where b.blocker_id = g.created_by and b.blocked_id = auth.uid()) then
    raise exception 'Não foi possível entrar neste grupo.';
  end if;
  insert into public.group_members (group_id, user_id, role)
  values (inv.group_id, auth.uid(), 'membro') on conflict do nothing;
  update public.group_invites set uses = uses + 1 where id = inv.id;
  return inv.group_id;
end $$;
revoke all on function public.redeem_group_invite(text) from public, anon;
grant execute on function public.redeem_group_invite(text) to authenticated;

-- Mural: dono/admin apaga qualquer mensagem e fixa.
create policy posts_admin_delete on public.group_posts for delete
  using (public.is_group_admin(group_id));
create policy posts_admin_update on public.group_posts for update
  using (public.is_group_admin(group_id)) with check (public.is_group_admin(group_id));

-- Perfil (nome/foto) e progresso do plano só entre membros do mesmo grupo.
create policy profiles_group_read on public.profiles for select
  using (public.shares_group_with(id));
create policy enrollments_group_read on public.plan_enrollments for select
  using (group_id is not null and public.is_group_member(group_id));
create policy enrollments_group_admin_insert on public.plan_enrollments for insert
  with check (group_id is not null and public.is_group_admin(group_id));
create policy enrollments_group_admin_delete on public.plan_enrollments for delete
  using (group_id is not null and public.is_group_admin(group_id));
create policy completions_group_read on public.plan_day_completions for select
  using (exists (select 1 from public.plan_enrollments e
                 where e.id = enrollment_id and e.group_id is not null
                   and public.is_group_member(e.group_id)));
create policy completions_group_insert on public.plan_day_completions for insert
  with check (auth.uid() = user_id and exists (
    select 1 from public.plan_enrollments e
    where e.id = enrollment_id and e.group_id is not null
      and public.is_group_member(e.group_id)));

-- Metas coletivas: membro lê e avança; admin cria/apaga.
create policy goals_member_read on public.group_goals for select
  using (public.is_group_member(group_id));
create policy goals_admin_insert on public.group_goals for insert
  with check (auth.uid() = created_by and public.is_group_admin(group_id));
create policy goals_member_update on public.group_goals for update
  using (public.is_group_member(group_id)) with check (public.is_group_member(group_id));
create policy goals_admin_delete on public.group_goals for delete
  using (public.is_group_admin(group_id));

-- Bloqueios: cada um gere os seus.
create policy blocks_own on public.user_blocks for all
  using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);

-- Denúncias do grupo visíveis para dono/admin do grupo.
create policy reports_group_admin_read on public.reports for select
  using (group_id is not null and public.is_group_admin(group_id));
create policy reports_group_admin_update on public.reports for update
  using (group_id is not null and public.is_group_admin(group_id))
  with check (group_id is not null and public.is_group_admin(group_id));

grant select, insert, update, delete on public.group_goals, public.user_blocks to authenticated;
grant all on public.group_goals, public.user_blocks to service_role;
grant execute on function public.group_role(uuid), public.is_group_admin(uuid),
  public.shares_group_with(uuid) to authenticated;

-- Mural em tempo real (se a publicação ainda não tiver a tabela).
do $$ begin
  alter publication supabase_realtime add table public.group_posts;
exception when duplicate_object then null; end $$;

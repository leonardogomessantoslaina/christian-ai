-- Christian AI — schema inicial (Fase 0). Aplicar no projeto Supabase do Leonardo
-- (SQL Editor ou `supabase db push`) somente depois que ele criar o projeto.
-- Princípios: privado por padrão; RLS em todas as tabelas de usuário;
-- convicção religiosa é dado sensível (LGPD art. 5º, II) -> consentimentos registrados.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, avatar_url text,
  preferred_translation text not null default 'arc1911',
  theme jsonb not null default '{}'::jsonb,
  ranking_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('termos','privacidade','dado_sensivel_religioso','comunicacoes')),
  granted boolean not null, version text not null,
  created_at timestamptz not null default now()
);

create table public.reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null, chapter int not null check (chapter > 0),
  verse int, color text, translation_id text not null,
  read_at timestamptz not null default now(),
  primary key (user_id, book_id, chapter, verse, translation_id)
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text, chapter int, verse int, body text not null,
  is_private boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null, chapter int not null, verse int not null,
  color text not null, translation_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, book_id, chapter, verse, translation_id)
);

create table public.plans (
  slug text primary key, name text not null, days int not null,
  kind text not null, description text not null
);
create table public.plan_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  group_id uuid, plan_slug text not null references public.plans(slug),
  started_on date not null default current_date,
  completed_at timestamptz,
  check (user_id is not null or group_id is not null)
);
create table public.plan_day_completions (
  enrollment_id uuid not null references public.plan_enrollments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number int not null check (day_number > 0),
  completed_at timestamptz not null default now(),
  primary key (enrollment_id, user_id, day_number)
);

create table public.medals (
  slug text primary key, name text not null, category text not null,
  rarity text not null check (rarity in ('bronze','prata','ouro','especial')),
  description text not null
);
create table public.user_medals (
  user_id uuid not null references auth.users(id) on delete cascade,
  medal_slug text not null references public.medals(slug),
  earned_at timestamptz not null default now(),
  showcase boolean not null default false,
  primary key (user_id, medal_slug)
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null, description text, cover_url text,
  privacy text not null default 'fechado' check (privacy in ('fechado','aberto')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
alter table public.plan_enrollments
  add constraint plan_enrollments_group_fk foreign key (group_id) references public.groups(id) on delete cascade;

create table public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'membro' check (role in ('admin','moderador','membro')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table public.group_invites (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  code text not null unique, expires_at timestamptz, max_uses int, uses int not null default 0,
  created_by uuid not null references auth.users(id) on delete cascade
);
create table public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'aviso' check (kind in ('aviso','oracao','comentario','estudo')),
  body text not null, pinned boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  group_id uuid references public.groups(id) on delete cascade,
  post_id uuid references public.group_posts(id) on delete cascade,
  reported_user_id uuid references auth.users(id) on delete cascade,
  reason text not null, status text not null default 'aberta',
  created_at timestamptz not null default now()
);
create table public.studies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('tema','passagem','pergunta','esboco')),
  title text not null, body text not null, ai_generated boolean not null default true,
  created_at timestamptz not null default now()
);

-- RLS: ligar em tudo que guarda dado de usuário
alter table public.profiles enable row level security;
alter table public.consents enable row level security;
alter table public.reading_progress enable row level security;
alter table public.notes enable row level security;
alter table public.highlights enable row level security;
alter table public.plan_enrollments enable row level security;
alter table public.plan_day_completions enable row level security;
alter table public.user_medals enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_invites enable row level security;
alter table public.group_posts enable row level security;
alter table public.reports enable row level security;
alter table public.studies enable row level security;
-- Catálogos públicos de leitura
alter table public.plans enable row level security;
alter table public.medals enable row level security;
create policy plans_read on public.plans for select using (true);
create policy medals_read on public.medals for select using (true);

-- Políticas "só o dono" (perfil, consentimento, progresso, notas, destaques, medalhas, estudos)
create policy profiles_own on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy consents_own on public.consents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy progress_own on public.reading_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy notes_own on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy highlights_own on public.highlights for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy user_medals_own on public.user_medals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy studies_own on public.studies for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy enrollments_own on public.plan_enrollments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy completions_own on public.plan_day_completions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Grupos: membro enxerga o grupo e o mural; só admin/moderador gere convites.
create or replace function public.is_group_member(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members m where m.group_id = g and m.user_id = auth.uid());
$$;
create policy groups_member_read on public.groups for select using (public.is_group_member(id) or privacy = 'aberto');
create policy groups_create on public.groups for insert with check (auth.uid() = created_by);
create policy members_read on public.group_members for select using (public.is_group_member(group_id));
create policy members_self_join on public.group_members for insert with check (auth.uid() = user_id);
create policy members_self_leave on public.group_members for delete using (auth.uid() = user_id);
create policy posts_member_read on public.group_posts for select using (public.is_group_member(group_id));
create policy posts_member_write on public.group_posts for insert
  with check (auth.uid() = author_id and public.is_group_member(group_id));
create policy posts_author_delete on public.group_posts for delete using (auth.uid() = author_id);
create policy invites_member_read on public.group_invites for select using (public.is_group_member(group_id));
create policy reports_own on public.reports for all using (auth.uid() = reporter_id) with check (auth.uid() = reporter_id);
-- TODO Fase 1/3: políticas de admin/moderador (aprovar, remover, fixar), trigger de perfil
-- no cadastro, seed de plans/medals a partir de lib/plans.ts e lib/medals.ts.

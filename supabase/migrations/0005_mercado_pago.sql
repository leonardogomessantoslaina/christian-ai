-- Brasa & Verso IA — preparação Mercado Pago (Premium + doações).
-- Aplicar no Supabase somente na etapa de ativação, depois de conferir o
-- projeto e fazer backup. Idempotente para tabelas/índices/políticas.
-- Escrita sensível: somente service_role/servidor. Usuário lê só o próprio.

create extension if not exists pgcrypto;

create table if not exists public.age_declarations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  declared_adult boolean not null check (declared_adult = true),
  version text not null,
  declared_at timestamptz not null default now()
);

create table if not exists public.billing_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'mercado_pago' check (provider = 'mercado_pago'),
  provider_subscription_id text unique,
  plan_id text not null check (plan_id in ('mensal','anual')),
  status text not null default 'pending'
    check (status in ('pending','authorized','active','past_due','paused','cancelled','expired','failed')),
  external_reference text not null unique,
  payer_email text not null,
  amount_cents int not null check (amount_cents > 0),
  currency text not null default 'BRL',
  frequency int not null check (frequency > 0),
  frequency_type text not null default 'months',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  last_payment_id text,
  last_payment_status text,
  provider_raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  subscription_id uuid references public.billing_subscriptions(id) on delete set null,
  provider text not null default 'mercado_pago' check (provider = 'mercado_pago'),
  provider_payment_id text unique,
  provider_authorized_payment_id text unique,
  kind text not null check (kind in ('subscription','donation')),
  status text not null,
  amount_cents int check (amount_cents is null or amount_cents >= 0),
  currency text not null default 'BRL',
  external_reference text,
  paid_at timestamptz,
  provider_raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  provider text not null default 'mercado_pago' check (provider = 'mercado_pago'),
  provider_preference_id text,
  provider_payment_id text unique,
  external_reference text not null unique,
  amount_cents int not null check (amount_cents > 0),
  currency text not null default 'BRL',
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','cancelled','refunded','charged_back','failed')),
  provider_raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'mercado_pago' check (provider = 'mercado_pago'),
  event_key text not null unique,
  topic text,
  resource_id text,
  request_id text,
  signature_valid boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  processing_error text,
  created_at timestamptz not null default now()
);

create index if not exists billing_subscriptions_user_idx
  on public.billing_subscriptions (user_id, created_at desc);
create index if not exists billing_payments_user_idx
  on public.billing_payments (user_id, created_at desc);
create index if not exists billing_payments_subscription_idx
  on public.billing_payments (subscription_id, created_at desc);
create index if not exists donations_user_idx
  on public.donations (user_id, created_at desc);
create index if not exists billing_webhook_events_created_idx
  on public.billing_webhook_events (created_at desc);

create or replace function public.billing_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists billing_subscriptions_touch on public.billing_subscriptions;
create trigger billing_subscriptions_touch
  before update on public.billing_subscriptions
  for each row execute function public.billing_touch_updated_at();
drop trigger if exists billing_payments_touch on public.billing_payments;
create trigger billing_payments_touch
  before update on public.billing_payments
  for each row execute function public.billing_touch_updated_at();
drop trigger if exists donations_touch on public.donations;
create trigger donations_touch
  before update on public.donations
  for each row execute function public.billing_touch_updated_at();

alter table public.age_declarations enable row level security;
alter table public.billing_subscriptions enable row level security;
alter table public.billing_payments enable row level security;
alter table public.donations enable row level security;
alter table public.billing_webhook_events enable row level security;

-- Somente leitura do próprio registro. Sem políticas de insert/update/delete:
-- escrita fica restrita à service_role no servidor.
drop policy if exists age_declarations_own_read on public.age_declarations;
create policy age_declarations_own_read on public.age_declarations
  for select using (auth.uid() = user_id);
drop policy if exists billing_subscriptions_own_read on public.billing_subscriptions;
create policy billing_subscriptions_own_read on public.billing_subscriptions
  for select using (auth.uid() = user_id);
drop policy if exists billing_payments_own_read on public.billing_payments;
create policy billing_payments_own_read on public.billing_payments
  for select using (auth.uid() = user_id);
drop policy if exists donations_own_read on public.donations;
create policy donations_own_read on public.donations
  for select using (auth.uid() = user_id);
-- billing_webhook_events: nenhuma política para usuários comuns.

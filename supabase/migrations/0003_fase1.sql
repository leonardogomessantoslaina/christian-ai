-- Christian AI — Fase 1 (login real). Aplicar no projeto Supabase do Leonardo
-- (SQL Editor ou `supabase db push`) depois de 0001 e 0002. Idempotente:
-- pode rodar de novo sem duplicar nada.
-- 1) Perfil automático no cadastro; 2) seed dos catálogos de planos e medalhas
-- gerado a partir de lib/plans.ts (16 planos) e lib/medals.ts (39 medalhas).

-- 1) Ao criar um usuário em auth.users (e-mail/senha ou Google), cria o perfil.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name',
             new.raw_user_meta_data ->> 'full_name',
             new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Perfis para usuários que já existiam antes do trigger.
insert into public.profiles (id, display_name, avatar_url)
select id,
       coalesce(raw_user_meta_data ->> 'display_name',
                raw_user_meta_data ->> 'full_name',
                raw_user_meta_data ->> 'name'),
       raw_user_meta_data ->> 'avatar_url'
from auth.users
on conflict (id) do nothing;

-- 2) Seed: planos de leitura (lib/plans.ts)
insert into public.plans (slug, name, days, kind, description) values
  ('ordem-dos-livros', 'Bíblia em 1 ano — ordem dos livros', 365, 'anual', 'Gênesis a Apocalipse, ~3-4 capítulos por dia.'),
  ('cronologico', 'Bíblia em 1 ano — cronológico', 365, 'anual', 'Na ordem histórica dos acontecimentos.'),
  ('at-nt-diario', 'Bíblia em 1 ano — AT + NT todo dia', 365, 'anual', 'Antigo e Novo Testamento em paralelo.'),
  ('at-nt-salmos-proverbios', 'Bíblia em 1 ano — AT + NT + Salmos + Provérbios', 365, 'anual', 'Quatro trilhas diárias com sabedoria.'),
  ('mcheyne', 'Método M''Cheyne', 365, 'anual', '4 capítulos/dia; NT e Salmos duas vezes no ano.'),
  ('horner', 'Sistema Horner (10 listas)', 365, 'anual', '10 listas simultâneas, um capítulo de cada por dia.'),
  ('cinco-dias-semana', 'Bíblia em 1 ano — 5 dias por semana', 260, 'anual', 'Fim de semana livre para recuperar o atraso.'),
  ('52-semanas-genero', '52 semanas por gênero literário', 364, 'anual', 'Uma semana por bloco: Lei, História, Poesia, Profetas…'),
  ('nt-primeiro', 'Novo Testamento primeiro', 365, 'anual', 'Começa pelos Evangelhos, depois o AT.'),
  ('salmos-todo-mes', 'Bíblia em 1 ano + Salmos todo mês', 365, 'anual', 'Plano anual com os 150 Salmos a cada mês.'),
  ('proverbio-do-dia', 'Bíblia em 1 ano + Provérbio do dia', 365, 'anual', 'O capítulo de Provérbios do dia do mês, todo dia.'),
  ('nt-um-ano-leve', 'Novo Testamento em 1 ano (leve)', 365, 'nt', 'Menos de um capítulo por dia, sem pressa.'),
  ('5x5x5', '5x5x5 — NT em 5 minutos', 260, 'nt', '5 minutos, 5 dias por semana, 5 formas de interagir.'),
  ('evangelhos-30', 'Evangelhos em 30 dias', 30, 'curto', 'Mateus, Marcos, Lucas e João em um mês.'),
  ('salmos-30', 'Salmos em 30 dias', 30, 'curto', 'Cinco Salmos por dia.'),
  ('proverbios-31', 'Provérbios em 31 dias', 31, 'curto', 'Um capítulo por dia do mês.')
on conflict (slug) do update set
  name = excluded.name, days = excluded.days,
  kind = excluded.kind, description = excluded.description;

-- Seed: medalhas (lib/medals.ts)
insert into public.medals (slug, name, category, rarity, description) values
  ('plano-ordem-dos-livros', 'Plano concluído: ordem-dos-livros', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-cronologico', 'Plano concluído: cronologico', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-at-nt-diario', 'Plano concluído: at-nt-diario', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-at-nt-salmos-proverbios', 'Plano concluído: at-nt-salmos-proverbios', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-mcheyne', 'Plano concluído: mcheyne', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-horner', 'Plano concluído: horner', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-cinco-dias-semana', 'Plano concluído: cinco-dias-semana', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-52-semanas-genero', 'Plano concluído: 52-semanas-genero', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-nt-primeiro', 'Plano concluído: nt-primeiro', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-salmos-todo-mes', 'Plano concluído: salmos-todo-mes', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-proverbio-do-dia', 'Plano concluído: proverbio-do-dia', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-nt-um-ano-leve', 'Plano concluído: nt-um-ano-leve', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-5x5x5', 'Plano concluído: 5x5x5', 'plano', 'ouro', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-evangelhos-30', 'Plano concluído: evangelhos-30', 'plano', 'bronze', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-salmos-30', 'Plano concluído: salmos-30', 'plano', 'bronze', 'Concluir todos os dias deste modelo de leitura.'),
  ('plano-proverbios-31', 'Plano concluído: proverbios-31', 'plano', 'bronze', 'Concluir todos os dias deste modelo de leitura.'),
  ('capitulos-10', '10 capítulos lidos', 'leitura', 'bronze', 'Ler 10 capítulos únicos.'),
  ('capitulos-50', '50 capítulos lidos', 'leitura', 'prata', 'Ler 50 capítulos únicos.'),
  ('capitulos-100', '100 capítulos lidos', 'leitura', 'prata', 'Ler 100 capítulos únicos.'),
  ('capitulos-250', '250 capítulos lidos', 'leitura', 'ouro', 'Ler 250 capítulos únicos.'),
  ('capitulos-500', '500 capítulos lidos', 'leitura', 'ouro', 'Ler 500 capítulos únicos.'),
  ('capitulos-750', '750 capítulos lidos', 'leitura', 'ouro', 'Ler 750 capítulos únicos.'),
  ('capitulos-1000', '1000 capítulos lidos', 'leitura', 'especial', 'Ler 1000 capítulos únicos.'),
  ('capitulos-1189', '1189 capítulos lidos', 'leitura', 'especial', 'Ler 1189 capítulos únicos.'),
  ('estilo-literal', 'Estilo de tradução: literal', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo literal.'),
  ('estilo-equilibrio', 'Estilo de tradução: equilibrio', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo equilibrio.'),
  ('estilo-linguagem-simples', 'Estilo de tradução: linguagem-simples', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo linguagem-simples.'),
  ('estilo-parafrase', 'Estilo de tradução: parafrase', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo parafrase.'),
  ('estilo-catolica', 'Estilo de tradução: catolica', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo catolica.'),
  ('estilo-historica', 'Estilo de tradução: historica', 'estilo', 'prata', 'Concluir um livro numa tradução de estilo historica.'),
  ('constancia-7', '7 dias de constância', 'constancia', 'bronze', '7 dias de leitura (com dias de descanso permitidos).'),
  ('constancia-30', '30 dias de constância', 'constancia', 'prata', '30 dias de leitura (com dias de descanso permitidos).'),
  ('constancia-90', '90 dias de constância', 'constancia', 'prata', '90 dias de leitura (com dias de descanso permitidos).'),
  ('constancia-180', '180 dias de constância', 'constancia', 'ouro', '180 dias de leitura (com dias de descanso permitidos).'),
  ('constancia-365', '365 dias de constância', 'constancia', 'ouro', '365 dias de leitura (com dias de descanso permitidos).'),
  ('primeiro-estudo', 'Primeiro estudo bíblico', 'estudo', 'bronze', 'Concluir o primeiro estudo com IA.'),
  ('primeiro-esboco', 'Primeiro esboço de pregação', 'estudo', 'bronze', 'Montar o primeiro esboço.'),
  ('grupo-criado', 'Fundador de grupo', 'grupo', 'prata', 'Criar um grupo de estudo.'),
  ('grupo-plano-concluido', 'Plano em grupo concluído', 'grupo', 'ouro', 'Concluir um plano junto com o grupo.')
on conflict (slug) do update set
  name = excluded.name, category = excluded.category,
  rarity = excluded.rarity, description = excluded.description;

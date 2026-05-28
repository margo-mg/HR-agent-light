-- Запустите в Supabase: SQL Editor → New query → Run
-- Если редактор показывает «destructive operations» — это из‑за DROP POLICY ниже;
-- для этого файла это ожидаемо (повторный запуск). Можно подтвердить Run.
-- Таблица сессий интервью: вставка с фронта (anon), чтение только из панели / service_role.

create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  participant_name text not null,
  profession text not null,
  recruiter_id text not null check (recruiter_id in ('C', 'D', 'H')),
  messages jsonb not null,
  rating_comfort smallint not null check (rating_comfort between 1 and 5),
  rating_continuation smallint not null check (rating_continuation between 1 and 5),
  rating_human_like smallint not null check (rating_human_like between 1 and 5)
);

create index if not exists interview_sessions_created_at_idx
  on public.interview_sessions (created_at desc);

alter table public.interview_sessions enable row level security;

drop policy if exists "anon_insert_interview_sessions" on public.interview_sessions;

-- Анонимные пользователи приложения могут только добавлять строки
create policy "anon_insert_interview_sessions"
  on public.interview_sessions
  for insert
  to anon
  with check (true);

-- Явные права на вставку (RLS всё равно проверяет политику)
grant usage on schema public to anon;
grant insert on table public.interview_sessions to anon;

-- SELECT для anon не выдаём — скачать все ответы через API с anon-ключом нельзя

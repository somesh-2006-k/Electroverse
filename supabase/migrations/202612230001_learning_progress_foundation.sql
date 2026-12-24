-- ============================================================================
-- Electroverse — Phase 7.3.1: Learning Progress & Database Foundation
-- Migration: 202612230001_learning_progress_foundation.sql
--
-- IMPORTANT:
--   - Review this file carefully before executing it in Supabase SQL Editor.
--   - Non-destructive: contains NO DROP TABLE, DROP COLUMN, or TRUNCATE.
--   - Content stays in the frontend ES modules (no lesson/question/component
--     text is duplicated in PostgreSQL).
--   - All access is enforced server-side with Row Level Security (RLS).
--   - No public / anon read or write policies are created.
--   - Profiles are auto-created by a narrowly scoped SECURITY DEFINER trigger.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Helper function: maintain updated_at timestamps
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- Trigger helper does not need to be directly callable by API roles.
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Table: public.profiles
--    Stores minimal student profile metadata linked 1:1 to auth.users.
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint profiles_display_name_length_chk
    check (display_name is null or pg_catalog.char_length(display_name) <= 80)
);

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_trigger t
    join pg_catalog.pg_class c on c.oid = t.tgrelid
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'profiles'
      and t.tgname = 'trg_profiles_set_updated_at'
  ) then
    create trigger trg_profiles_set_updated_at
      before update on public.profiles
      for each row
      execute function public.set_updated_at();
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Table: public.lesson_progress
--    Tracks completed lessons per authenticated student.
--    Uses existing Electroverse subject/lesson string IDs (no content copy).
--
--    Index note:
--      The UNIQUE constraint on (user_id, lesson_id) automatically creates
--      a B-tree composite index on (user_id, lesson_id), which also serves
--      leftmost-prefix lookups by user_id alone. No redundant separate
--      index on user_id or (user_id, lesson_id) is added.
-- ----------------------------------------------------------------------------
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null,
  subject_id text not null,
  completed boolean not null default true,
  completed_at timestamptz not null default pg_catalog.now(),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint lesson_progress_user_lesson_unique unique (user_id, lesson_id),
  constraint lesson_progress_lesson_id_nonempty_chk
    check (pg_catalog.char_length(pg_catalog.btrim(lesson_id)) > 0),
  constraint lesson_progress_subject_id_nonempty_chk
    check (pg_catalog.char_length(pg_catalog.btrim(subject_id)) > 0)
);

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_trigger t
    join pg_catalog.pg_class c on c.oid = t.tgrelid
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'lesson_progress'
      and t.tgname = 'trg_lesson_progress_set_updated_at'
  ) then
    create trigger trg_lesson_progress_set_updated_at
      before update on public.lesson_progress
      for each row
      execute function public.set_updated_at();
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. Table: public.quiz_attempts
--    Append-only self-study quiz attempt history (client-computed scores).
--    Not an authoritative proctored examination record.
-- ----------------------------------------------------------------------------
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id text not null,
  subject_id text,
  score integer not null,
  total_questions integer not null,
  percentage numeric(5, 2) not null,
  created_at timestamptz not null default pg_catalog.now(),
  constraint quiz_attempts_quiz_id_nonempty_chk
    check (pg_catalog.char_length(pg_catalog.btrim(quiz_id)) > 0),
  constraint quiz_attempts_subject_id_nonempty_chk
    check (subject_id is null or pg_catalog.char_length(pg_catalog.btrim(subject_id)) > 0),
  constraint quiz_attempts_score_nonnegative_chk
    check (score >= 0),
  constraint quiz_attempts_total_positive_chk
    check (total_questions > 0),
  constraint quiz_attempts_score_lte_total_chk
    check (score <= total_questions),
  constraint quiz_attempts_percentage_range_chk
    check (percentage >= 0 and percentage <= 100)
);

-- Indexes for quiz_attempts:
--   - idx_quiz_attempts_user_created serves both (user_id) leftmost-prefix
--     queries and recent-history sorting by (user_id, created_at desc).
--   - idx_quiz_attempts_user_quiz serves per-quiz history lookups.
create index if not exists idx_quiz_attempts_user_created
  on public.quiz_attempts (user_id, created_at desc);

create index if not exists idx_quiz_attempts_user_quiz
  on public.quiz_attempts (user_id, quiz_id);

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) & Privileges
--    Deny-by-default: anon has no table access; authenticated users may only
--    access rows where auth.uid() matches their own account / user_id.
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;

revoke all on table public.profiles from public, anon;
revoke all on table public.lesson_progress from public, anon;
revoke all on table public.quiz_attempts from public, anon;

grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.lesson_progress to authenticated;
grant select, insert on table public.quiz_attempts to authenticated;

-- Policies for public.profiles (SELECT & UPDATE own row only)
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'profiles_select_own'
  ) then
    create policy profiles_select_own
      on public.profiles
      for select
      to authenticated
      using (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'profiles_update_own'
  ) then
    create policy profiles_update_own
      on public.profiles
      for update
      to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;
end;
$$;

-- Policies for public.lesson_progress (full CRUD on own rows only)
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'lesson_progress'
      and policyname = 'lesson_progress_select_own'
  ) then
    create policy lesson_progress_select_own
      on public.lesson_progress
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'lesson_progress'
      and policyname = 'lesson_progress_insert_own'
  ) then
    create policy lesson_progress_insert_own
      on public.lesson_progress
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'lesson_progress'
      and policyname = 'lesson_progress_update_own'
  ) then
    create policy lesson_progress_update_own
      on public.lesson_progress
      for update
      to authenticated
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'lesson_progress'
      and policyname = 'lesson_progress_delete_own'
  ) then
    create policy lesson_progress_delete_own
      on public.lesson_progress
      for delete
      to authenticated
      using (auth.uid() = user_id);
  end if;
end;
$$;

-- Policies for public.quiz_attempts (SELECT & INSERT own rows only)
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'quiz_attempts'
      and policyname = 'quiz_attempts_select_own'
  ) then
    create policy quiz_attempts_select_own
      on public.quiz_attempts
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'quiz_attempts'
      and policyname = 'quiz_attempts_insert_own'
  ) then
    create policy quiz_attempts_insert_own
      on public.quiz_attempts
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Safe automatic profile creation trigger on auth.users
--    Behaviour:
--      - Runs after a new row is inserted into auth.users.
--      - Extracts display_name from raw_user_meta_data (display_name ->
--        full_name -> name), trimmed and truncated to 80 characters.
--      - Uses empty search_path and fully schema-qualified references.
--      - Contains no dynamic SQL.
--      - Uses ON CONFLICT (id) DO NOTHING to stay idempotent.
--      - Catches unexpected errors so profile insertion failure never
--        blocks Supabase Auth account registration.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raw_name text;
  v_display_name text;
begin
  if new.raw_user_meta_data is not null
     and pg_catalog.jsonb_typeof(new.raw_user_meta_data) = 'object' then
    v_raw_name := coalesce(
      nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'name'), '')
    );
    if v_raw_name is not null then
      v_display_name := pg_catalog.left(v_raw_name, 80);
    end if;
  end if;

  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  return new;
exception
  when others then
    -- Never block user registration if optional profile sync fails.
    return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_trigger t
    join pg_catalog.pg_class c on c.oid = t.tgrelid
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'auth'
      and c.relname = 'users'
      and t.tgname = 'trg_auth_users_create_profile'
  ) then
    create trigger trg_auth_users_create_profile
      after insert on auth.users
      for each row
      execute function public.handle_new_user();
  end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. Safe idempotent backfill for pre-existing auth.users accounts
--    - Creates missing profile rows for users registered before this migration.
--    - Matches handle_new_user() extraction: display_name -> full_name -> name,
--      trimmed and capped at 80 characters.
--    - Uses ON CONFLICT (id) DO NOTHING so existing profiles are never modified.
-- ----------------------------------------------------------------------------
insert into public.profiles (id, display_name)
select
  u.id,
  case
    when u.raw_user_meta_data is not null
         and pg_catalog.jsonb_typeof(u.raw_user_meta_data) = 'object'
    then pg_catalog.left(
      coalesce(
        nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'display_name'), ''),
        nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
        nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'name'), '')
      ),
      80
    )
    else null
  end as display_name
from auth.users u
on conflict (id) do nothing;

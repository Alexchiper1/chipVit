create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text,
  age integer,
  gender text,
  height numeric,
  weight numeric,
  diets jsonb not null default '[]'::jsonb,
  allergies jsonb not null default '[]'::jsonb,
  custom_diet text,
  custom_allergies text,
  custom_religion text,
  conditions jsonb not null default '[]'::jsonb,
  custom_condition text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles add column if not exists custom_allergies text;
alter table public.profiles add column if not exists custom_religion text;

create table if not exists public.daily_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  logs jsonb not null default '[]'::jsonb,
  water numeric not null default 0,
  cigarettes integer not null default 0,
  vape_puffs integer not null default 0,
  snus integer not null default 0,
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, day)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists daily_states_set_updated_at on public.daily_states;
create trigger daily_states_set_updated_at
before update on public.daily_states
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.daily_states enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "daily_states_select_own" on public.daily_states;
create policy "daily_states_select_own"
on public.daily_states
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "daily_states_insert_own" on public.daily_states;
create policy "daily_states_insert_own"
on public.daily_states
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "daily_states_update_own" on public.daily_states;
create policy "daily_states_update_own"
on public.daily_states
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "daily_states_delete_own" on public.daily_states;
create policy "daily_states_delete_own"
on public.daily_states
for delete
to authenticated
using (auth.uid() = user_id);

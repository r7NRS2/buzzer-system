-- Buzzer Arena: free-tier foundation for accounts, match history and feedback.
-- Run once in Supabase SQL Editor after creating a project.
-- No service-role key belongs in browser code.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'لاعب' check (char_length(display_name) between 1 and 40),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'full_name'), 40), ''), 'لاعب'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_admins
    where user_id = (select auth.uid())
  );
$$;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  name text not null check (char_length(name) between 1 and 60),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  host_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'finished', 'closed')),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.rooms(id) on delete set null,
  host_user_id uuid references auth.users(id) on delete set null,
  winner_team text check (winner_team in ('A', 'B')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.match_participants (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 40),
  participant_role text not null check (participant_role in ('player', 'judge')),
  team text check (team in ('A', 'B')),
  created_at timestamptz not null default now(),
  unique (match_id, id)
);

create unique index if not exists match_participants_one_account_per_match
  on public.match_participants(match_id, user_id)
  where user_id is not null;

create table if not exists public.judge_reviews (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  reviewer_participant_id uuid not null references public.match_participants(id) on delete cascade,
  judge_participant_id uuid not null references public.match_participants(id) on delete cascade,
  fairness smallint not null check (fairness between 1 and 5),
  responsiveness smallint not null check (responsiveness between 1 and 5),
  match_management smallint not null check (match_management between 1 and 5),
  respectfulness smallint not null check (respectfulness between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  unique (match_id, reviewer_participant_id),
  check (reviewer_participant_id <> judge_participant_id)
);

create table if not exists public.platform_reviews (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  participant_id uuid not null references public.match_participants(id) on delete cascade,
  usability smallint not null check (usability between 1 and 5),
  performance smallint not null check (performance between 1 and 5),
  design smallint not null check (design between 1 and 5),
  fun smallint not null check (fun between 1 and 5),
  recommend boolean not null,
  comment text check (comment is null or char_length(comment) <= 1500),
  created_at timestamptz not null default now(),
  unique (match_id, participant_id)
);

create table if not exists public.activity_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('sign_in', 'room_created', 'match_finished', 'feedback_submitted')),
  occurred_at timestamptz not null default now()
);

create index if not exists matches_started_at_idx on public.matches(started_at desc);
create index if not exists judge_reviews_match_idx on public.judge_reviews(match_id);
create index if not exists platform_reviews_match_idx on public.platform_reviews(match_id);
create index if not exists activity_events_occurred_at_idx on public.activity_events(occurred_at desc);

-- Validate that judge reviews are submitted by players and target the judge of that match.
create or replace function public.validate_judge_review()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  reviewer_role text;
  judge_role text;
  reviewer_match uuid;
  judge_match uuid;
begin
  select participant_role, match_id into reviewer_role, reviewer_match
    from public.match_participants where id = new.reviewer_participant_id;
  select participant_role, match_id into judge_role, judge_match
    from public.match_participants where id = new.judge_participant_id;

  if reviewer_role is distinct from 'player' or judge_role is distinct from 'judge'
     or reviewer_match is distinct from new.match_id or judge_match is distinct from new.match_id then
    raise exception 'Invalid judge review participants';
  end if;
  return new;
end;
$$;

drop trigger if exists judge_review_participants_valid on public.judge_reviews;
create trigger judge_review_participants_valid
  before insert or update on public.judge_reviews
  for each row execute procedure public.validate_judge_review();

-- The judge may rate the platform, but only players can rate the judge.
create or replace function public.validate_platform_review()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  participant_match uuid;
begin
  select match_id into participant_match
    from public.match_participants where id = new.participant_id;
  if participant_match is distinct from new.match_id then
    raise exception 'Invalid platform review participant';
  end if;
  return new;
end;
$$;

drop trigger if exists platform_review_participant_valid on public.platform_reviews;
create trigger platform_review_participant_valid
  before insert or update on public.platform_reviews
  for each row execute procedure public.validate_platform_review();

-- RLS is enabled everywhere. The application server will use a server-only
-- Supabase service-role key after verifying the user's access token.
-- Do not add public write policies or expose the service-role key to browsers.
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.rooms enable row level security;
alter table public.matches enable row level security;
alter table public.match_participants enable row level security;
alter table public.judge_reviews enable row level security;
alter table public.platform_reviews enable row level security;
alter table public.activity_events enable row level security;

drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Admin dashboard data is exposed only through a guarded server-side function.
create or replace function public.admin_dashboard_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'accounts', (select count(*) from auth.users),
    'matches', (select count(*) from public.matches),
    'judge_reviews', (select count(*) from public.judge_reviews),
    'platform_reviews', (select count(*) from public.platform_reviews),
    'active_users_7d', (
      select count(distinct user_id) from public.activity_events
      where user_id is not null and occurred_at >= now() - interval '7 days'
    ),
    'average_judge_rating', (
      select round(avg((fairness + responsiveness + match_management + respectfulness)::numeric / 4), 2)
      from public.judge_reviews
    ),
    'average_platform_rating', (
      select round(avg((usability + performance + design + fun)::numeric / 4), 2)
      from public.platform_reviews
    )
  );
end;
$$;

revoke all on function public.admin_dashboard_summary() from public, anon;
grant execute on function public.admin_dashboard_summary() to authenticated;

-- CounterFlame Competitive Platform foundation
-- Apply with: supabase db push (or Supabase SQL Editor). This file is NOT auto-applied by GitHub.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  avatar_url text,
  country_code char(2),
  bio text not null default '' check (char_length(bio) <= 240),
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'upcoming' check (status in ('upcoming','active','completed')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.player_ratings (
  player_id uuid not null references public.profiles(id) on delete cascade,
  season_id uuid not null references public.seasons(id) on delete cascade,
  mode text not null check (mode in ('1V1','2V2','3V3','4V4','5V5')),
  elo integer not null default 1000 check (elo between 0 and 100000),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  updated_at timestamptz not null default now(),
  primary key (player_id, season_id, mode)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 3 and 32),
  tag text not null unique check (char_length(tag) between 2 and 6),
  captain_id uuid not null references public.profiles(id),
  description text not null default '' check (char_length(description) <= 300),
  created_at timestamptz not null default now()
);
create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('captain','member')),
  joined_at timestamptz not null default now(),
  primary key (team_id, player_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  room_code char(6) unique,
  mode text not null check (mode in ('1V1','2V2','3V3','4V4','5V5')),
  status text not null default 'waiting' check (status in ('waiting','ready','in_progress','submitted','under_review','verified','disputed','cancelled')),
  created_by uuid not null references public.profiles(id),
  winner_team smallint check (winner_team in (1,2)),
  map_name text,
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.match_participants (
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  team_no smallint not null check (team_no in (1,2)),
  reported_result text check (reported_result in ('win','loss','draw')),
  kills integer check (kills between 0 and 10000),
  deaths integer check (deaths between 0 and 10000),
  headshots integer check (headshots between 0 and 10000),
  primary key (match_id, player_id)
);
create table if not exists public.match_evidence (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id),
  storage_path text not null,
  sha256 text,
  extracted_data jsonb not null default '{}'::jsonb,
  review_status text not null default 'pending' check (review_status in ('pending','accepted','rejected','needs_human_review')),
  reviewer_id uuid references public.profiles(id),
  reviewer_note text,
  created_at timestamptz not null default now()
);
create table if not exists public.rating_ledger (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id),
  player_id uuid not null references public.profiles(id),
  season_id uuid not null references public.seasons(id),
  mode text not null,
  before_elo integer not null,
  delta integer not null,
  after_elo integer not null,
  created_at timestamptz not null default now(),
  unique(match_id, player_id)
);

create table if not exists public.match_queue (
  player_id uuid primary key references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('1V1','2V2','3V3','4V4','5V5')),
  season_id uuid not null references public.seasons(id),
  rating integer not null default 1000,
  status text not null default 'queued' check (status in ('queued','matched','cancelled')),
  queued_at timestamptz not null default now()
);

create table if not exists public.friendships (
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mode text not null check (mode in ('1V1','2V2','3V3','4V4','5V5')),
  format text not null default 'single_elimination' check (format in ('single_elimination','double_elimination','round_robin')),
  status text not null default 'registration' check (status in ('registration','in_progress','completed','cancelled')),
  max_entries integer not null default 16 check (max_entries between 2 and 256),
  starts_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.tournament_entries (
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  seed integer,
  created_at timestamptz not null default now(),
  primary key (tournament_id, player_id)
);
create table if not exists public.tournament_matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  round_no integer not null,
  slot_no integer not null,
  match_id uuid references public.matches(id),
  next_match_id uuid references public.tournament_matches(id),
  unique(tournament_id, round_no, slot_no)
);

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  owner_id uuid not null references public.profiles(id),
  description text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.club_members (
  club_id uuid not null references public.clubs(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','moderator','member')),
  joined_at timestamptz not null default now(),
  primary key(club_id, player_id)
);
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null,
  icon text not null default 'trophy'
);
create table if not exists public.player_achievements (
  player_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key(player_id, achievement_id)
);
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  opponent_id uuid references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('1V1','2V2','3V3','4V4','5V5')),
  status text not null default 'open' check (status in ('open','accepted','completed','cancelled')),
  title text not null,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  reported_player_id uuid not null references public.profiles(id),
  match_id uuid references public.matches(id),
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  moderator_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists matches_status_created_idx on public.matches(status, created_at desc);
create index if not exists participants_player_idx on public.match_participants(player_id);
create index if not exists evidence_match_idx on public.match_evidence(match_id, created_at desc);
create index if not exists queue_mode_time_idx on public.match_queue(mode, status, queued_at);
create index if not exists notifications_user_time_idx on public.notifications(user_id, created_at desc);
create index if not exists leaderboard_idx on public.player_ratings(season_id, mode, elo desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare candidate text;
begin
  candidate := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1), 'player');
  candidate := regexp_replace(lower(candidate), '[^a-z0-9_]', '', 'g');
  candidate := left(candidate, 20);
  if char_length(candidate) < 3 then candidate := 'player' || left(replace(new.id::text,'-',''), 8); end if;
  if exists(select 1 from public.profiles where username = candidate) then
    candidate := left(candidate, 14) || left(replace(new.id::text,'-',''), 8);
  end if;
  insert into public.profiles(id, username) values(new.id, candidate)
  on conflict(id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_counterflame on auth.users;
create trigger on_auth_user_created_counterflame after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.join_match_queue(p_mode text)
returns void language plpgsql security invoker set search_path = public
as $$
declare active_season uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_mode not in ('1V1','2V2','3V3','4V4','5V5') then raise exception 'Unsupported mode'; end if;
  select id into active_season from public.seasons where status='active' and now() between starts_at and ends_at order by starts_at desc limit 1;
  if active_season is null then raise exception 'No active season'; end if;
  insert into public.player_ratings(player_id, season_id, mode) values(auth.uid(), active_season, p_mode)
  on conflict do nothing;
  insert into public.match_queue(player_id, mode, season_id, rating)
  select auth.uid(), p_mode, active_season, elo from public.player_ratings
  where player_id=auth.uid() and season_id=active_season and mode=p_mode
  on conflict(player_id) do update set mode=excluded.mode, season_id=excluded.season_id, rating=excluded.rating, status='queued', queued_at=now();
end;
$$;

create or replace function public.leave_match_queue()
returns void language sql security invoker set search_path = public
as $$ delete from public.match_queue where player_id=auth.uid(); $$;

create or replace function public.create_private_match(p_mode text)
returns table(match_id uuid, room_code char(6))
language plpgsql security invoker set search_path = public
as $$
declare new_id uuid := gen_random_uuid(); new_code char(6);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_mode not in ('1V1','2V2','3V3','4V4','5V5') then raise exception 'Unsupported mode'; end if;
  loop
    new_code := lpad((floor(random()*1000000))::int::text,6,'0');
    exit when not exists(select 1 from public.matches m where m.room_code=new_code);
  end loop;
  insert into public.matches(id,room_code,mode,created_by) values(new_id,new_code,p_mode,auth.uid());
  insert into public.match_participants(match_id,player_id,team_no) values(new_id,auth.uid(),1);
  return query select new_id,new_code;
end;
$$;

alter table public.profiles enable row level security;
alter table public.seasons enable row level security;
alter table public.player_ratings enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.matches enable row level security;
alter table public.match_participants enable row level security;
alter table public.match_evidence enable row level security;
alter table public.rating_ledger enable row level security;
alter table public.match_queue enable row level security;
alter table public.friendships enable row level security;
alter table public.notifications enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_entries enable row level security;
alter table public.tournament_matches enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.achievements enable row level security;
alter table public.player_achievements enable row level security;
alter table public.challenges enable row level security;
alter table public.reports enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "profiles are publicly readable" on public.profiles;
create policy "profiles are publicly readable" on public.profiles for select using (true);
drop policy if exists "players update own profile" on public.profiles;
create policy "players update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id and is_admin = (select p.is_admin from public.profiles p where p.id=auth.uid()));
drop policy if exists "ratings are publicly readable" on public.player_ratings;
create policy "ratings are publicly readable" on public.player_ratings for select using (true);
drop policy if exists "seasons are publicly readable" on public.seasons;
create policy "seasons are publicly readable" on public.seasons for select using (true);
drop policy if exists "teams are publicly readable" on public.teams;
create policy "teams are publicly readable" on public.teams for select using (true);
drop policy if exists "team membership readable" on public.team_members;
create policy "team membership readable" on public.team_members for select using (true);
drop policy if exists "matches readable to participants" on public.matches;
create policy "matches readable to participants" on public.matches for select using (created_by=auth.uid() or exists(select 1 from public.match_participants mp where mp.match_id=id and mp.player_id=auth.uid()));
drop policy if exists "participants readable to match members" on public.match_participants;
create policy "participants readable to match members" on public.match_participants for select using (player_id=auth.uid() or exists(select 1 from public.match_participants mine where mine.match_id=match_id and mine.player_id=auth.uid()));
drop policy if exists "evidence visible to submitter" on public.match_evidence;
create policy "evidence visible to submitter" on public.match_evidence for select using (submitted_by=auth.uid());
drop policy if exists "queue private to player" on public.match_queue;
create policy "queue private to player" on public.match_queue for select using (player_id=auth.uid());
drop policy if exists "friendship participants can read" on public.friendships;
create policy "friendship participants can read" on public.friendships for select using (requester_id=auth.uid() or addressee_id=auth.uid());
drop policy if exists "notifications own rows" on public.notifications;
create policy "notifications own rows" on public.notifications for select using (user_id=auth.uid());
drop policy if exists "notifications own update" on public.notifications;
create policy "notifications own update" on public.notifications for update using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists "tournaments are public" on public.tournaments;
create policy "tournaments are public" on public.tournaments for select using (true);
drop policy if exists "tournament entries are public" on public.tournament_entries;
create policy "tournament entries are public" on public.tournament_entries for select using (true);
drop policy if exists "tournament matches are public" on public.tournament_matches;
create policy "tournament matches are public" on public.tournament_matches for select using (true);
drop policy if exists "clubs are public" on public.clubs;
create policy "clubs are public" on public.clubs for select using (true);
drop policy if exists "club membership is public" on public.club_members;
create policy "club membership is public" on public.club_members for select using (true);
drop policy if exists "achievements are public" on public.achievements;
create policy "achievements are public" on public.achievements for select using (true);
drop policy if exists "earned achievements are public" on public.player_achievements;
create policy "earned achievements are public" on public.player_achievements for select using (true);
drop policy if exists "challenges visible to parties" on public.challenges;
create policy "challenges visible to parties" on public.challenges for select using (creator_id=auth.uid() or opponent_id=auth.uid());
drop policy if exists "reports visible to reporter" on public.reports;
create policy "reports visible to reporter" on public.reports for select using (reporter_id=auth.uid());
drop policy if exists "ledger private to player" on public.rating_ledger;
create policy "ledger private to player" on public.rating_ledger for select using (player_id=auth.uid());

grant select on public.profiles, public.seasons, public.player_ratings, public.teams, public.team_members, public.tournaments, public.tournament_entries, public.tournament_matches, public.clubs, public.club_members, public.achievements, public.player_achievements to anon, authenticated;
grant select on public.matches, public.match_participants, public.match_evidence, public.match_queue, public.friendships, public.notifications, public.challenges, public.reports, public.rating_ledger to authenticated;
grant execute on function public.join_match_queue(text), public.leave_match_queue(), public.create_private_match(text) to authenticated;

-- Deliberately no client-side write policies for ratings, match verification, admin flags or audit logs.
-- Trusted server functions/service-role workflows must perform verification and Elo settlement.

-- RLS hardening for the initial competitive schema.
-- SECURITY DEFINER helpers avoid recursive policies when checking match membership.
create or replace function public.is_match_participant(p_match_id uuid, p_player_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.match_participants
    where match_id = p_match_id and player_id = p_player_id
  );
$$;
revoke all on function public.is_match_participant(uuid, uuid) from public;
grant execute on function public.is_match_participant(uuid, uuid) to authenticated;

drop policy if exists "matches readable to participants" on public.matches;
create policy "matches readable to participants" on public.matches
for select to authenticated
using (created_by = auth.uid() or public.is_match_participant(id));

drop policy if exists "participants readable to match members" on public.match_participants;
create policy "participants readable to match members" on public.match_participants
for select to authenticated
using (player_id = auth.uid() or public.is_match_participant(match_id));

-- Users may edit their public profile fields but cannot promote themselves to admin.
drop policy if exists "players update own profile" on public.profiles;
create policy "players update own profile" on public.profiles
for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);
revoke update on public.profiles from anon, authenticated;
grant update (username, avatar_url, country_code, bio) on public.profiles to authenticated;

-- No browser writes to competitive outcomes or privileged records.
revoke insert, update, delete on public.player_ratings, public.rating_ledger, public.audit_log from anon, authenticated;
revoke insert, update, delete on public.matches, public.match_participants, public.match_evidence from anon, authenticated;
revoke insert, update, delete on public.match_queue from anon, authenticated;

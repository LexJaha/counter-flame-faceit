-- Player-facing transactional RPCs for private rooms, tournament signup and social requests.
create or replace function public.join_private_match(p_room_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare m public.matches%rowtype; capacity integer; current_count integer; chosen_team smallint;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into m from public.matches where room_code=p_room_code for update;
  if not found then raise exception 'Room not found'; end if;
  if m.status <> 'waiting' then raise exception 'Room is not accepting players'; end if;
  capacity := substring(m.mode from 1 for 1)::integer * 2;
  select count(*) into current_count from public.match_participants where match_id=m.id;
  if exists(select 1 from public.match_participants where match_id=m.id and player_id=auth.uid()) then
    return m.id;
  end if;
  if current_count >= capacity then raise exception 'Room is full'; end if;
  select case when count(*) filter(where team_no=1) <= count(*) filter(where team_no=2) then 1 else 2 end
  into chosen_team from public.match_participants where match_id=m.id;
  insert into public.match_participants(match_id,player_id,team_no)
  values(m.id,auth.uid(),chosen_team);
  return m.id;
end;
$$;

create or replace function public.register_tournament(p_tournament_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare t public.tournaments%rowtype; current_entries integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into t from public.tournaments where id=p_tournament_id for update;
  if not found or t.status <> 'registration' then raise exception 'Tournament registration is closed'; end if;
  select count(*) into current_entries from public.tournament_entries where tournament_id=t.id;
  if current_entries >= t.max_entries then raise exception 'Tournament is full'; end if;
  insert into public.tournament_entries(tournament_id,player_id)
  values(t.id,auth.uid()) on conflict do nothing;
end;
$$;

create or replace function public.send_friend_request(p_addressee uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_addressee = auth.uid() then raise exception 'You cannot add yourself'; end if;
  if not exists(select 1 from public.profiles where id=p_addressee) then raise exception 'Player not found'; end if;
  insert into public.friendships(requester_id,addressee_id,status)
  values(auth.uid(),p_addressee,'pending')
  on conflict(requester_id,addressee_id) do update set status='pending', created_at=now();
end;
$$;

create or replace function public.respond_friend_request(p_requester uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.friendships
  set status=case when p_accept then 'accepted' else 'blocked' end
  where requester_id=p_requester and addressee_id=auth.uid() and status='pending';
  if not found then raise exception 'Friend request not found'; end if;
end;
$$;

revoke all on function public.join_private_match(text), public.register_tournament(uuid),
  public.send_friend_request(uuid), public.respond_friend_request(uuid,boolean) from public;
grant execute on function public.join_private_match(text), public.register_tournament(uuid),
  public.send_friend_request(uuid), public.respond_friend_request(uuid,boolean) to authenticated;

-- Execute queue and private-room RPCs with owner privileges while deriving identity from auth.uid().
-- The functions validate the caller and expose only the narrow operation intended.
create or replace function public.join_match_queue(p_mode text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare active_season uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_mode not in ('1V1','2V2','3V3','4V4','5V5') then raise exception 'Unsupported mode'; end if;
  select id into active_season
  from public.seasons
  where status='active' and now() between starts_at and ends_at
  order by starts_at desc limit 1;
  if active_season is null then raise exception 'No active season'; end if;
  insert into public.player_ratings(player_id, season_id, mode)
  values(auth.uid(), active_season, p_mode)
  on conflict do nothing;
  insert into public.match_queue(player_id, mode, season_id, rating)
  select auth.uid(), p_mode, active_season, elo
  from public.player_ratings
  where player_id=auth.uid() and season_id=active_season and mode=p_mode
  on conflict(player_id) do update
  set mode=excluded.mode, season_id=excluded.season_id, rating=excluded.rating,
      status='queued', queued_at=now();
end;
$$;

create or replace function public.leave_match_queue()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.match_queue where player_id=auth.uid();
$$;

create or replace function public.create_private_match(p_mode text)
returns table(match_id uuid, room_code char(6))
language plpgsql
security definer
set search_path = public
as $$
declare new_id uuid := gen_random_uuid(); new_code char(6);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_mode not in ('1V1','2V2','3V3','4V4','5V5') then raise exception 'Unsupported mode'; end if;
  loop
    new_code := lpad((floor(random()*1000000))::int::text,6,'0');
    exit when not exists(select 1 from public.matches m where m.room_code=new_code);
  end loop;
  insert into public.matches(id,room_code,mode,created_by)
  values(new_id,new_code,p_mode,auth.uid());
  insert into public.match_participants(match_id,player_id,team_no)
  values(new_id,auth.uid(),1);
  return query select new_id,new_code;
end;
$$;

revoke all on function public.join_match_queue(text), public.leave_match_queue(), public.create_private_match(text) from public;
grant execute on function public.join_match_queue(text), public.leave_match_queue(), public.create_private_match(text) to authenticated;

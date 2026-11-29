-- Applied on hosted Supabase after rollback regression.
create function redline_rank170.guard_delete() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from redline_rank170.match m join public.redline_rooms r on r.code=m.room_code
 where m.room_code=OLD.room_code and m.state='matched' and r.expires_at>now()) then
  raise exception 'Active ranked roster must be retained until settlement or cancellation' using errcode='42501';
 end if;
 return OLD;
end $$;
create trigger redline_rank170_preserve_roster before delete on public.redline_players for each row execute function redline_rank170.guard_delete();
create function redline_rank170.guard_rematch() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if OLD.stage<>'lobby' and NEW.stage='lobby' and exists(select 1 from redline_rank170.match m where m.room_code=OLD.code) then
  raise exception 'Ranked rematch requires a new queue' using errcode='42501';
 end if;
 return NEW;
end $$;
create trigger redline_rank170_no_rematch before update of stage on public.redline_rooms for each row execute function redline_rank170.guard_rematch();
revoke all on function redline_rank170.guard_delete(),redline_rank170.guard_rematch() from public,anon,authenticated;

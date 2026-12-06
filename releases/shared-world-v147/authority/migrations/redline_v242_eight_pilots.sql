-- V242: explicit eight-pilot casual rooms; old RPCs still allocate six, ranked stays two.
-- No ranked flags or existing room settings are changed.
alter table public.redline_rooms drop constraint redline_rooms_max_players_check,
 add constraint redline_rooms_max_players_check check (max_players between 2 and 8);
alter table public.redline_players drop constraint redline_players_slot_check,
 add constraint redline_players_slot_check check (slot between 1 and 8);
alter table public.redline_authority_matches_v140 drop constraint redline_authority_matches_v140_results_check,
 add constraint redline_authority_matches_v140_results_check check (jsonb_typeof(results)='array' and jsonb_array_length(results) between 1 and 8);

create function public.redline_create_room_v242(p_name text,p_skin integer,p_course text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d jsonb;c text;
begin
 d:=public.redline_create_room_v150(p_name,p_skin,p_course);
 c:=d->'room'->>'code';
 update public.redline_rooms set max_players=8 where code=c and stage='lobby';
 if not found then raise exception 'Room allocation failed';end if;
 return pg_catalog.jsonb_set(d,'{room}',public._redline_view(c));
end $$;
revoke all on function public.redline_create_room_v242(text,integer,text) from public,anon,authenticated;
grant execute on function public.redline_create_room_v242(text,integer,text) to anon,authenticated;

-- Preserve all existing course, format, physics and environment validation.
do $$
declare s text;a text:='IF pg_catalog.jsonb_array_length(rs)+ai>6 THEN RETURN false; END IF;';
begin
 s:=pg_catalog.pg_get_functiondef('redline_authority_private.valid_results155(text,jsonb)'::regprocedure);
 if (length(s)-length(replace(s,a,'')))/length(a)<>1 then raise exception 'V242 result validator anchor changed';end if;
 execute replace(s,a,'IF pg_catalog.jsonb_array_length(rs)+ai>8 OR (rel=''155''::jsonb AND pg_catalog.jsonb_array_length(rs)+ai>6) THEN RETURN false; END IF;');
end $$;

-- Persist only the entire room roster, under its actual capacity and current lease.
-- Exact retry is idempotent; an inconsistent replay of a completed result fails closed.
do $$
declare s text;
 a text:='if pg_catalog.jsonb_array_length(rs) not between 2 and 6 then return false; end if;';
 b text:='on conflict(world_id) do nothing;';
begin
 s:=pg_catalog.pg_get_functiondef('public.redline_authority_control_v147(text,text,jsonb)'::regprocedure);
 if (length(s)-length(replace(s,a,'')))/length(a)<>1 or (length(s)-length(replace(s,b,'')))/length(b)<>1 then raise exception 'V242 authority save anchors changed';end if;
 s:=replace(s,a,$q$select * into r from public.redline_rooms where code=c for update;
  if not found or pg_catalog.jsonb_array_length(rs) not between 2 and r.max_players
    or pg_catalog.jsonb_array_length(rs)<>(select count(*) from public.redline_players p where p.room_code=c)
    or (pg_catalog.jsonb_array_length(rs)>6 and rs->0->'release' is distinct from '156'::jsonb)
    then return false; end if;$q$);
 s:=replace(s,b,$q$on conflict(world_id) do nothing;
  if not exists(select 1 from public.redline_authority_matches_v140 m where m.world_id=w
    and m.room_code=c and m.course=l.course and m.route_revision=l.route_revision
    and m.started_at=begin_time and m.completed_at=end_time and m.results=rs)
    then return false;end if;$q$);
 execute s;
end $$;

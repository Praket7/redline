-- Disposable PostgreSQL fixture: never run this test on production.
create role anon; create role authenticated;
create schema auth; create schema redline_rank; create schema redline_authority_private;
create table auth.users(id uuid primary key);
create function redline_rank.verified_account_v128() returns uuid language plpgsql as $$
declare u uuid;begin u:=nullif(current_setting('fixture.user',true),'')::uuid;if u is null then raise exception 'Sign in first';end if;return u;end $$;
create table public.redline_rooms(code text primary key,stage text default 'lobby',expires_at timestamptz default now()+interval '1 hour',started_at timestamptz,max_players int default 6);
create table public.redline_players(id uuid primary key,room_code text references public.redline_rooms(code),secret_hash bytea);
create table redline_rank.public_rooms(code text);
create table public.redline_room_identity_v159(player_id uuid,room_code text,user_id uuid,bound_at timestamptz default now());
create table public.redline_authority_matches_v140(world_id uuid primary key,room_code text,course text,route_revision int,results jsonb,started_at timestamptz,completed_at timestamptz);
create function public._redline_view(c text) returns jsonb language sql as $$select jsonb_build_object('code',c,'course','grand')$$;
create function public.redline_create_room_v150(n text,b int,c text) returns jsonb language plpgsql as $$declare r text:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));p uuid:=gen_random_uuid();begin insert into public.redline_rooms(code) values(r);insert into public.redline_players(id,room_code) values(p,r);return jsonb_build_object('room',public._redline_view(r),'id',p);end$$;
create function public.redline_join_room_v150(c text,n text,b int) returns jsonb language plpgsql as $$declare p uuid:=gen_random_uuid();begin insert into public.redline_players(id,room_code) values(p,c);return jsonb_build_object('id',p);end$$;
create function public._redline_check(c text,p uuid,s text) returns boolean language sql as $$select exists(select 1 from public.redline_players where id=p and room_code=c and secret_hash=sha256(convert_to(s,'UTF8')))$$;
create function redline_authority_private.valid_results155(c text,rs jsonb) returns boolean language sql as $$select c='grand' and jsonb_typeof(rs)='array'$$;
\ir ranked170.sql
\ir migrations/redline_rank225_aircraft.sql
update redline_rank170.config set enabled=true;
insert into auth.users values('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
do $$
declare a uuid:='00000000-0000-0000-0000-000000000001';b uuid:='00000000-0000-0000-0000-000000000002';c uuid:='00000000-0000-0000-0000-000000000003';sa text:=repeat('a',48);sb text:=repeat('b',48);sc text:=repeat('c',48);r jsonb;ra jsonb;code text;aid uuid;bid uuid;rs jsonb;rt timestamptz;
begin
 if redline_rank170.unlocked225(0)<>array['kestrel','copper'] then raise exception 'starter mismatch';end if;
 if cardinality(redline_rank170.unlocked225(70))<>9 then raise exception 'fleet mismatch';end if;
 perform set_config('fixture.user',a::text,true);
 begin perform public.redline_rank225_queue('A',sa,'copper');raise exception 'flag bypass';exception when insufficient_privilege then null;end;
 update redline_rank170.config set fleet_enabled=true;
 begin perform public.redline_rank225_queue('A',sa,'skycar');raise exception 'locked aircraft bypass';exception when insufficient_privilege then null;end;
 r:=public.redline_rank225_queue('A',sa,'copper');if r->>'state'<>'waiting' then raise exception 'expected waiting';end if;
 begin perform public.redline_rank225_queue('A',sa,'kestrel');raise exception 'queue swap bypass';exception when insufficient_privilege then null;end;
 perform set_config('fixture.user',c::text,true);
 r:=public.redline_rank170_queue('C',sc);if r->>'state'<>'waiting' then raise exception 'mixed aircraft pairing';end if;
 perform set_config('fixture.user',b::text,true);
 r:=public.redline_rank225_queue('B',sb,'copper');if r->>'state'<>'matched' or r->>'model'<>'copper' then raise exception 'copper match missing';end if;
 code:=r->'room'->>'code';bid:=(r->>'id')::uuid;
 perform set_config('fixture.user',a::text,true);
 ra:=public.redline_rank225_queue('A',sa,'copper');aid:=(ra->>'id')::uuid;
 if ra->'room'->>'code'<>code or (public.redline_rank170_policy(code,aid,sa))->>'model'<>'copper' then raise exception 'roster policy mismatch';end if;
 perform set_config('fixture.user',c::text,true);
 begin perform public.redline_rank170_policy(code,aid,sa);raise exception 'cross-account policy bypass';exception when insufficient_privilege then null;end;
 perform set_config('fixture.user','',true);
 begin perform public.redline_rank170_policy(code,aid,sa);raise exception 'guest policy bypass';exception when raise_exception then if SQLERRM<>'Sign in first' then raise;end if;end;
 rt:=now()+interval '1 second';
 rs:=jsonb_build_array(jsonb_build_object('id',aid,'model','copper','finished_seconds',100,'release',156,'format','full','ai_opponents',0),jsonb_build_object('id',bid,'model','copper','finished_seconds',101,'release',156,'format','full','ai_opponents',0));
 insert into public.redline_authority_matches_v140 values(gen_random_uuid(),code,'grand',37,rs,rt,rt+interval '101 seconds');
 if (select wins from redline_rank170.rating where user_id=a)<>1 or (select state from redline_rank170.match where room_code=code)<>'settled' then raise exception 'valid copper settlement failed';end if;
 perform set_config('fixture.user',a::text,true);
 update redline_rank170.rating set wins=5,matches=5 where user_id in (a,b);
 if not ((public.redline_rank170_status()->'unlocked_models') ? 'blade') then raise exception 'win entitlement missing';end if;
 r:=public.redline_rank225_queue('A',sa,'blade');
 perform set_config('fixture.user',b::text,true);
 r:=public.redline_rank225_queue('B',sb,'blade');code:=r->'room'->>'code';bid:=(r->>'id')::uuid;
 perform set_config('fixture.user',a::text,true);
 ra:=public.redline_rank225_queue('A',sa,'blade');aid:=(ra->>'id')::uuid;
 rs:=jsonb_build_array(jsonb_build_object('id',aid,'model','skycar','finished_seconds',100,'release',156,'format','full','ai_opponents',0),jsonb_build_object('id',bid,'model','blade','finished_seconds',101,'release',156,'format','full','ai_opponents',0));
 insert into public.redline_authority_matches_v140 values(gen_random_uuid(),code,'grand',37,rs,rt,rt+interval '101 seconds');
 if (select state from redline_rank170.match where room_code=code)<>'void' or (select wins from redline_rank170.rating where user_id=a)<>5 then raise exception 'forged result awarded rank';end if;
 raise notice 'V225_SQL_PASS starter flag, locked craft, immutable queue, same-craft pairing, guest and cross-account denial, legitimate copper settlement, blade entitlement, forged result void';
end$$;

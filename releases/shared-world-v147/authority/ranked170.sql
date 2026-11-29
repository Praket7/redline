-- REDLINE ranked v170: isolated from legacy client-reported ranking.
-- Queue is disabled until frontend and authority start-policy regression pass.
create schema if not exists redline_rank170;
revoke all on schema redline_rank170 from public,anon,authenticated;
create table redline_rank170.config(singleton boolean primary key default true check(singleton), enabled boolean not null default false);
insert into redline_rank170.config(singleton) values(true);
create table redline_rank170.rating(user_id uuid primary key references auth.users(id) on delete cascade,
 rating integer not null default 1000 check(rating between 100 and 4000), matches integer not null default 0 check(matches>=0), wins integer not null default 0 check(wins between 0 and matches));
create table redline_rank170.match(room_code text primary key, created_at timestamptz not null default now(),
 state text not null default 'matched' check(state in ('matched','settled','void')), world_id uuid unique);
create table redline_rank170.ticket(user_id uuid primary key references auth.users(id) on delete cascade,
 name text not null check(char_length(name) between 1 and 18), secret_hash bytea not null,
 queued_at timestamptz not null default now(), last_seen timestamptz not null default now(),
 room_code text references redline_rank170.match(room_code), player_id uuid unique,
 check((room_code is null)=(player_id is null)));
create index on redline_rank170.ticket(queued_at) where room_code is null;
create table redline_rank170.roster(room_code text not null references redline_rank170.match(room_code), user_id uuid not null,
 player_id uuid not null unique, primary key(room_code,user_id));
create table redline_rank170.result(world_id uuid not null,room_code text not null references redline_rank170.match(room_code),
 user_id uuid not null,opponent_id uuid not null,rating_before integer not null,rating_after integer not null,
 outcome text not null check(outcome in ('win','loss','draw')),finish_seconds numeric not null check(finish_seconds>0),
 played_at timestamptz not null,primary key(world_id,user_id),unique(room_code,user_id));
alter table redline_rank170.config enable row level security;
alter table redline_rank170.rating enable row level security;
alter table redline_rank170.match enable row level security;
alter table redline_rank170.ticket enable row level security;
alter table redline_rank170.roster enable row level security;
alter table redline_rank170.result enable row level security;
revoke all on all tables in schema redline_rank170 from public,anon,authenticated;
-- A ranked room is ordinary for the existing authority protocol, but its roster is closed.
-- Only the queue transaction inserts members, before marking the room ranked.
create function redline_rank170.guard_player() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from redline_rank170.match where room_code=NEW.room_code) then
  raise exception 'Ranked room membership is closed' using errcode='42501';
 end if;
 return NEW;
end $$;
create trigger redline_rank170_closed_roster before insert on public.redline_players for each row execute function redline_rank170.guard_player();
create function redline_rank170.guard_publication() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from redline_rank170.match where room_code=NEW.code) then
  raise exception 'Ranked rooms cannot be public casual rooms' using errcode='42501';
 end if;
 return NEW;
end $$;
create trigger redline_rank170_no_publication before insert or update on redline_rank.public_rooms for each row execute function redline_rank170.guard_publication();
-- Pair accounts under a transaction lock. The client's random capability is never stored plaintext.
-- The first waiter polls using the same secret; pairing returns only its own player id.
create function public.redline_rank170_queue(p_name text,p_secret text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid; t redline_rank170.ticket%rowtype; opp redline_rank170.ticket%rowtype;
 c text; a jsonb; b jsonb; aid uuid; bid uuid; h bytea; score integer; allowed boolean;
begin
 u:=redline_rank.verified_account_v128();
 select enabled into allowed from redline_rank170.config where singleton;
 if not coalesce(allowed,false) then raise exception 'Ranked matchmaking is undergoing verification' using errcode='55000';end if;
 if p_secret is null or p_secret !~ '^[a-f0-9]{48,64}$' or char_length(trim(coalesce(p_name,''))) not between 1 and 18 then raise exception 'Invalid queue request'; end if;
 h:=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'));
 perform pg_catalog.pg_advisory_xact_lock(1703701);
 insert into redline_rank170.rating(user_id) values(u) on conflict do nothing;
 -- Never re-use a room that expired, ended or lost a participant.
 update redline_rank170.match m set state='void' where m.state='matched' and
  (not exists(select 1 from public.redline_rooms r where r.code=m.room_code and r.expires_at>now() and (r.stage in ('lobby','countdown','racing') or (r.stage='finished' and r.started_at>now()-interval '3 hours')))
   or (select count(*) from public.redline_players p where p.room_code=m.room_code)<>2);
 delete from redline_rank170.ticket q where (q.room_code is null and q.last_seen<now()-interval '45 seconds')
 or exists(select 1 from redline_rank170.match m where m.room_code=q.room_code and m.state<>'matched');
 select * into t from redline_rank170.ticket where user_id=u for update;
 if found then
   if t.secret_hash<>h then raise exception 'Queue already active in another tab; cancel it first' using errcode='42501';end if;
   update redline_rank170.ticket set last_seen=now() where user_id=u;
   if t.room_code is not null then
    return pg_catalog.jsonb_build_object('state','matched','room',public._redline_view(t.room_code),'id',t.player_id,'ranked170',true);
   end if;
 else
   insert into redline_rank170.ticket(user_id,name,secret_hash) values(u,trim(p_name),h) returning * into t;
 end if;
 select rating into score from redline_rank170.rating where user_id=u;
 select q.* into opp from redline_rank170.ticket q join redline_rank170.rating r using(user_id)
 where q.user_id<>u and q.room_code is null and q.last_seen>=now()-interval '45 seconds'
 and abs(r.rating-score)<=least(600,150+50*floor(extract(epoch from now()-least(t.queued_at,q.queued_at))/15))
 order by abs(r.rating-score),q.queued_at,q.user_id limit 1 for update of q;
 if not found then return pg_catalog.jsonb_build_object('state','waiting','rating',score,'queued_at',t.queued_at);end if;
 a:=public.redline_create_room_v150(opp.name,0,'grand'); c:=a->'room'->>'code'; aid:=(a->>'id')::uuid;
 update public.redline_rooms set max_players=2 where code=c;
 b:=public.redline_join_room_v150(c,t.name,0); bid:=(b->>'id')::uuid;
 update public.redline_players set secret_hash=opp.secret_hash where id=aid and room_code=c;
 update public.redline_players set secret_hash=h where id=bid and room_code=c;
 insert into redline_rank170.match(room_code) values(c);
 insert into redline_rank170.roster(room_code,user_id,player_id) values(c,opp.user_id,aid),(c,u,bid);
 insert into public.redline_room_identity_v159(player_id,room_code,user_id) values(aid,c,opp.user_id),(bid,c,u);
 update redline_rank170.ticket set room_code=c,player_id=aid where user_id=opp.user_id;
 update redline_rank170.ticket set room_code=c,player_id=bid where user_id=u;
 return pg_catalog.jsonb_build_object('state','matched','room',public._redline_view(c),'id',bid,'ranked170',true);
end $$;
create function public.redline_rank170_cancel() returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid; t redline_rank170.ticket%rowtype; st text;
begin
 u:=redline_rank.verified_account_v128();perform pg_catalog.pg_advisory_xact_lock(1703701);
 select * into t from redline_rank170.ticket where user_id=u for update;
 if not found then return true;end if;
 if t.room_code is not null then
  select stage into st from public.redline_rooms where code=t.room_code for update;
  if st in ('countdown','racing') then raise exception 'Cannot cancel an active race';end if;
  update redline_rank170.match set state='void' where room_code=t.room_code and state='matched';
  update public.redline_rooms set stage='finished' where code=t.room_code and stage='lobby';
  delete from redline_rank170.ticket where room_code=t.room_code;
 else delete from redline_rank170.ticket where user_id=u;end if;
 return true;
end $$;
-- Gateway policy checks the room capability AND verified JWT for ranked members.
-- Existing casual clients do not need to change to use their rooms.
create function public.redline_rank170_policy(p_code text,p_id uuid,p_secret text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c text:=upper(trim(p_code));u uuid; st text;
begin
 if not public._redline_check(c,p_id,p_secret) then raise exception 'Invalid room capability' using errcode='42501';end if;
 select state into st from redline_rank170.match where room_code=c;
 if not found then return pg_catalog.jsonb_build_object('ranked',false);end if;
 u:=redline_rank.verified_account_v128();
 if st<>'matched' or not exists(select 1 from redline_rank170.roster where room_code=c and user_id=u and player_id=p_id) then raise exception 'Ranked membership rejected' using errcode='42501';end if;
 return pg_catalog.jsonb_build_object('ranked',true,'course','grand','format','full','model','kestrel','ai_opponents',0,'humans',2);
end $$;
-- Only the existing authenticated authority writer can insert the trusted result row.
-- Any nonconforming result voids the match without changing ratings.
create function redline_rank170.settle() returns trigger language plpgsql security definer set search_path='' as $$
declare m redline_rank170.match%rowtype; a record; b record; delta integer; actual numeric; expect numeric; ra integer; rb integer;
begin
 select * into m from redline_rank170.match where room_code=NEW.room_code for update;
 if not found or m.state<>'matched' then return NEW;end if;
 if NEW.course<>'grand' or NEW.route_revision<>37 or NEW.results->0->'release' is distinct from '156'::jsonb
 or not redline_authority_private.valid_results155(NEW.course,NEW.results)
 or pg_catalog.jsonb_array_length(NEW.results)<>2
 or NEW.results->0->>'format' is distinct from 'full' or NEW.results->0->'ai_opponents' is distinct from '0'::jsonb
 or NEW.started_at<m.created_at or NEW.completed_at<=NEW.started_at
 or exists(select 1 from pg_catalog.jsonb_array_elements(NEW.results) x where
  x->>'model' is distinct from 'kestrel' or pg_catalog.jsonb_typeof(x->'finished_seconds') is distinct from 'number'
  or (x->>'finished_seconds')::numeric<=0 or (x->>'finished_seconds')::numeric>7200
  or not exists(select 1 from redline_rank170.roster r join public.redline_room_identity_v159 i on i.room_code=r.room_code and i.player_id=r.player_id and i.user_id=r.user_id
  where r.room_code=NEW.room_code and r.player_id::text=x->>'id' and i.bound_at<=NEW.started_at))
 or (select count(distinct x->>'id') from pg_catalog.jsonb_array_elements(NEW.results) x)<>2 then
  update redline_rank170.match set state='void' where room_code=m.room_code;return NEW;
 end if;
 select r.user_id,(x->>'finished_seconds')::numeric as seconds into a
 from pg_catalog.jsonb_array_elements(NEW.results) x join redline_rank170.roster r on r.room_code=m.room_code and r.player_id::text=x->>'id'
 order by (x->>'finished_seconds')::numeric,r.user_id limit 1;
 select r.user_id,(x->>'finished_seconds')::numeric as seconds into b
 from pg_catalog.jsonb_array_elements(NEW.results) x join redline_rank170.roster r on r.room_code=m.room_code and r.player_id::text=x->>'id'
 where r.user_id<>a.user_id;
 -- Stable lock order across concurrent settlements.
 perform 1 from redline_rank170.rating where user_id in(a.user_id,b.user_id) order by user_id for update;
 select rating into ra from redline_rank170.rating where user_id=a.user_id;
 select rating into rb from redline_rank170.rating where user_id=b.user_id;
 actual:=case when a.seconds=b.seconds then .5 else 1 end;
 expect:=1/(1+pg_catalog.power(10::numeric,(rb-ra)::numeric/400));
 delta:=round(32*(actual-expect));
 delta:=greatest(100-ra,rb-4000,least(4000-ra,rb-100,delta));
 insert into redline_rank170.result(world_id,room_code,user_id,opponent_id,rating_before,rating_after,outcome,finish_seconds,played_at)
 values(NEW.world_id,m.room_code,a.user_id,b.user_id,ra,ra+delta,case when actual=.5 then 'draw' else 'win' end,a.seconds,NEW.completed_at),
 (NEW.world_id,m.room_code,b.user_id,a.user_id,rb,rb-delta,case when actual=.5 then 'draw' else 'loss' end,b.seconds,NEW.completed_at);
 update redline_rank170.rating set rating=ra+delta,matches=matches+1,wins=wins+case when actual=1 then 1 else 0 end where user_id=a.user_id;
 update redline_rank170.rating set rating=rb-delta,matches=matches+1 where user_id=b.user_id;
 update redline_rank170.match set state='settled',world_id=NEW.world_id where room_code=m.room_code;
 return NEW;
end $$;
create trigger redline_rank170_authority_settle after insert on public.redline_authority_matches_v140 for each row execute function redline_rank170.settle();
create function public.redline_rank170_status() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid; q jsonb; r jsonb; history jsonb;
begin
 u:=redline_rank.verified_account_v128();
 select pg_catalog.jsonb_build_object('rating',rating,'matches',matches,'wins',wins) into r from redline_rank170.rating where user_id=u;
 select pg_catalog.jsonb_build_object('state',case when t.room_code is null then 'waiting' else m.state end,'room_code',t.room_code) into q
 from redline_rank170.ticket t left join redline_rank170.match m using(room_code) where t.user_id=u;
 select coalesce(pg_catalog.jsonb_agg(to_jsonb(x) order by played_at desc),'[]'::jsonb) into history
 from (select room_code,rating_before,rating_after,outcome,finish_seconds,played_at from redline_rank170.result where user_id=u order by played_at desc limit 20) x;
 return pg_catalog.jsonb_build_object('enabled',(select enabled from redline_rank170.config where singleton),'profile',coalesce(r,'{"rating":1000,"matches":0,"wins":0}'::jsonb),'queue',q,'history',history);
end $$;
revoke all on all functions in schema redline_rank170 from public,anon,authenticated;
revoke all on function public.redline_rank170_queue(text,text),public.redline_rank170_cancel(),public.redline_rank170_status(),public.redline_rank170_policy(text,uuid,text) from public,anon,authenticated;
grant execute on function public.redline_rank170_queue(text,text),public.redline_rank170_cancel(),public.redline_rank170_status() to authenticated;
grant execute on function public.redline_rank170_policy(text,uuid,text) to anon,authenticated;

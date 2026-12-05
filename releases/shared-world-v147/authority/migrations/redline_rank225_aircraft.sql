-- v225: permanent ranked unlocks derived exclusively from verified wins.
-- Multi-aircraft mode remains disabled until the upgraded authority is deployed and qualified.
begin;
alter table redline_rank170.config add column fleet_enabled boolean not null default false;
alter table redline_rank170.ticket add column model text not null default 'kestrel' check(model in ('kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar'));
alter table redline_rank170.roster add column model text not null default 'kestrel' check(model in ('kestrel','copper','blade','spirit','apex','podracer','batmobile','delorean','skycar'));
create function redline_rank170.unlocked225(w integer) returns text[] language sql immutable set search_path='' as $$
 select array(select model from (values ('kestrel',0,0),('copper',0,1),('blade',5,2),('spirit',10,3),('apex',16,4),('podracer',24,5),('batmobile',35,6),('delorean',50,7),('skycar',70,8)) f(model,needed,ord) where needed<=greatest(0,coalesce(w,0)) order by ord);
$$;
revoke all on function redline_rank170.unlocked225(integer) from public,anon,authenticated;
create or replace function public.redline_rank225_queue(p_name text,p_secret text,p_model text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid; t redline_rank170.ticket%rowtype; opp redline_rank170.ticket%rowtype;
 c text; a jsonb; b jsonb; aid uuid; bid uuid; h bytea; score integer; allowed boolean; fleet boolean; victories integer;
begin
 u:=redline_rank.verified_account_v128();
 select enabled,fleet_enabled into allowed,fleet from redline_rank170.config where singleton;
 if not coalesce(allowed,false) then raise exception 'Ranked matchmaking is undergoing verification' using errcode='55000';end if;
 if p_secret is null or p_secret !~ '^[a-f0-9]{48,64}$' or char_length(trim(coalesce(p_name,''))) not between 1 and 18 then raise exception 'Invalid queue request'; end if;
 h:=pg_catalog.sha256(pg_catalog.convert_to(p_secret,'UTF8'));
 perform pg_catalog.pg_advisory_xact_lock(1703701);
 insert into redline_rank170.rating(user_id) values(u) on conflict do nothing;
 select wins into victories from redline_rank170.rating where user_id=u;
 if p_model is null or not (p_model=any(redline_rank170.unlocked225(victories))) or (not fleet and p_model<>'kestrel') then raise exception 'Aircraft not unlocked for ranked' using errcode='42501';end if;
 -- Never re-use a room that expired, ended or lost a participant.
 update redline_rank170.match m set state='void' where m.state='matched' and
  (not exists(select 1 from public.redline_rooms r where r.code=m.room_code and r.expires_at>now() and (r.stage in ('lobby','countdown','racing') or (r.stage='finished' and r.started_at>now()-interval '3 hours')))
   or (select count(*) from public.redline_players p where p.room_code=m.room_code)<>2);
 delete from redline_rank170.ticket q where (q.room_code is null and q.last_seen<now()-interval '45 seconds')
 or exists(select 1 from redline_rank170.match m where m.room_code=q.room_code and m.state<>'matched');
 select * into t from redline_rank170.ticket where user_id=u for update;
 if found then
   if t.secret_hash<>h then raise exception 'Queue already active in another tab; cancel it first' using errcode='42501';end if;
   if t.model<>p_model then raise exception 'Cancel queue before changing aircraft' using errcode='42501';end if;
   update redline_rank170.ticket set last_seen=now() where user_id=u;
   if t.room_code is not null then
    return pg_catalog.jsonb_build_object('state','matched','room',public._redline_view(t.room_code),'id',t.player_id,'ranked170',true,'model',t.model);
   end if;
 else
   insert into redline_rank170.ticket(user_id,name,secret_hash,model) values(u,trim(p_name),h,p_model) returning * into t;
 end if;
 select rating into score from redline_rank170.rating where user_id=u;
 select q.* into opp from redline_rank170.ticket q join redline_rank170.rating r using(user_id)
 where q.user_id<>u and q.model=t.model and q.room_code is null and q.last_seen>=now()-interval '45 seconds'
 and abs(r.rating-score)<=least(600,150+50*floor(extract(epoch from now()-least(t.queued_at,q.queued_at))/15))
 order by abs(r.rating-score),q.queued_at,q.user_id limit 1 for update of q;
 if not found then return pg_catalog.jsonb_build_object('state','waiting','rating',score,'queued_at',t.queued_at,'model',t.model);end if;
 a:=public.redline_create_room_v150(opp.name,0,'grand'); c:=a->'room'->>'code'; aid:=(a->>'id')::uuid;
 update public.redline_rooms set max_players=2 where code=c;
 b:=public.redline_join_room_v150(c,t.name,0); bid:=(b->>'id')::uuid;
 update public.redline_players set secret_hash=opp.secret_hash where id=aid and room_code=c;
 update public.redline_players set secret_hash=h where id=bid and room_code=c;
 insert into redline_rank170.match(room_code) values(c);
 insert into redline_rank170.roster(room_code,user_id,player_id,model) values(c,opp.user_id,aid,opp.model),(c,u,bid,t.model);
 insert into public.redline_room_identity_v159(player_id,room_code,user_id) values(aid,c,opp.user_id),(bid,c,u);
 update redline_rank170.ticket set room_code=c,player_id=aid where user_id=opp.user_id;
 update redline_rank170.ticket set room_code=c,player_id=bid where user_id=u;
 return pg_catalog.jsonb_build_object('state','matched','room',public._redline_view(c),'id',bid,'ranked170',true,'model',t.model);
end $$;
revoke all on function public.redline_rank225_queue(text,text,text) from public,anon,authenticated;
grant execute on function public.redline_rank225_queue(text,text,text) to authenticated;
-- Old clients can still queue Kestrel and only pair with Kestrel.
create or replace function public.redline_rank170_queue(p_name text,p_secret text) returns jsonb language sql security definer set search_path='' as $$
 select public.redline_rank225_queue(p_name,p_secret,'kestrel');
$$;
create or replace function public.redline_rank170_policy(p_code text,p_id uuid,p_secret text) returns jsonb language plpgsql security definer set search_path='' as $$
declare c text:=upper(trim(p_code));u uuid; st text; craft text;
begin
 if not public._redline_check(c,p_id,p_secret) then raise exception 'Invalid room capability' using errcode='42501';end if;
 select state into st from redline_rank170.match where room_code=c;
 if not found then return pg_catalog.jsonb_build_object('ranked',false);end if;
 u:=redline_rank.verified_account_v128();
 select model into craft from redline_rank170.roster where room_code=c and user_id=u and player_id=p_id;
 if st<>'matched' or craft is null then raise exception 'Ranked membership rejected' using errcode='42501';end if;
 return pg_catalog.jsonb_build_object('ranked',true,'course','grand','format','full','model',craft,'ai_opponents',0,'humans',2);
end $$;
create or replace function redline_rank170.settle() returns trigger language plpgsql security definer set search_path='' as $$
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
  pg_catalog.jsonb_typeof(x->'finished_seconds') is distinct from 'number'
  or (x->>'finished_seconds')::numeric<=0 or (x->>'finished_seconds')::numeric>7200
  or not exists(select 1 from redline_rank170.roster r join public.redline_room_identity_v159 i on i.room_code=r.room_code and i.player_id=r.player_id and i.user_id=r.user_id
  where r.room_code=NEW.room_code and r.player_id::text=x->>'id' and r.model=x->>'model' and i.bound_at<=NEW.started_at))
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
create or replace function public.redline_rank170_status() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid; q jsonb; r jsonb; history jsonb;
begin
 u:=redline_rank.verified_account_v128();
 select pg_catalog.jsonb_build_object('rating',rating,'matches',matches,'wins',wins) into r from redline_rank170.rating where user_id=u;
 select pg_catalog.jsonb_build_object('state',case when t.room_code is null then 'waiting' else m.state end,'room_code',t.room_code,'model',t.model) into q
 from redline_rank170.ticket t left join redline_rank170.match m using(room_code) where t.user_id=u;
 select coalesce(pg_catalog.jsonb_agg(to_jsonb(x) order by played_at desc),'[]'::jsonb) into history
 from (select room_code,rating_before,rating_after,outcome,finish_seconds,played_at from redline_rank170.result where user_id=u order by played_at desc limit 20) x;
 return pg_catalog.jsonb_build_object('enabled',(select enabled from redline_rank170.config where singleton),'fleet_enabled',(select fleet_enabled from redline_rank170.config where singleton),'unlocked_models',to_jsonb(redline_rank170.unlocked225(coalesce((r->>'wins')::integer,0))),'profile',coalesce(r,'{"rating":1000,"matches":0,"wins":0}'::jsonb),'queue',q,'history',history);
end $$;
commit;

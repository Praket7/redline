-- Additive account-owned verified race rewards. Existing records are not converted.
CREATE TABLE public.redline_room_identity_v159 (
 player_id uuid PRIMARY KEY REFERENCES public.redline_players(id) ON DELETE CASCADE,
 room_code text NOT NULL REFERENCES public.redline_rooms(code) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 bound_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(room_code,user_id)
);
CREATE INDEX redline_room_identity_v159_user_idx ON public.redline_room_identity_v159(user_id);
CREATE TABLE public.redline_career_events_v159 (
 world_id uuid NOT NULL REFERENCES public.redline_authority_matches_v140(world_id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 course text NOT NULL CHECK(course IN ('grand','iron','frost')),
 race_format text NOT NULL,
 place integer NOT NULL CHECK(place BETWEEN 1 AND 6),
 finish_seconds numeric NOT NULL CHECK(finish_seconds>0 AND finish_seconds<=7200),
 points integer NOT NULL CHECK(points IN (100,150)),
 occurred_at timestamptz NOT NULL,
 PRIMARY KEY(world_id,user_id),
 CHECK(points=CASE WHEN place=1 THEN 150 ELSE 100 END)
);
CREATE INDEX redline_career_events_v159_user_time_idx ON public.redline_career_events_v159(user_id,occurred_at DESC);
ALTER TABLE public.redline_room_identity_v159 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redline_career_events_v159 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.redline_room_identity_v159,public.redline_career_events_v159 FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.redline_career_events_v159 TO authenticated;
CREATE POLICY redline_own_career_v159 ON public.redline_career_events_v159 FOR SELECT TO authenticated
 USING ((SELECT auth.uid())=user_id AND coalesce((SELECT auth.jwt()->>'is_anonymous'),'false')='false');

CREATE FUNCTION public.redline_bind_room_account_v159(p_code text,p_id uuid,p_secret text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $fn$
DECLARE u uuid; c text:=upper(trim(p_code)); s text; old_user uuid;
BEGIN
 u:=redline_rank.verified_account_v128();
 SELECT stage INTO s FROM public.redline_rooms WHERE code=c AND expires_at>now() FOR UPDATE;
 IF NOT FOUND OR NOT public._redline_check(c,p_id,p_secret) THEN RAISE EXCEPTION 'Invalid room credentials'; END IF;
 IF EXISTS(SELECT 1 FROM redline_rank.rooms WHERE code=c) THEN RAISE EXCEPTION 'Use ranked account flow'; END IF;
 SELECT user_id INTO old_user FROM public.redline_room_identity_v159 WHERE player_id=p_id AND room_code=c;
 IF FOUND THEN
   IF old_user<>u THEN RAISE EXCEPTION 'Room membership already bound to another account'; END IF;
   RETURN true;
 END IF;
 IF s<>'lobby' THEN RAISE EXCEPTION 'Account must join before race starts'; END IF;
 IF EXISTS(SELECT 1 FROM public.redline_room_identity_v159 WHERE room_code=c AND user_id=u) THEN RAISE EXCEPTION 'Account already has a pilot in this room'; END IF;
 INSERT INTO public.redline_room_identity_v159(player_id,room_code,user_id) VALUES(p_id,c,u);
 RETURN true;
END;$fn$;
REVOKE ALL ON FUNCTION public.redline_bind_room_account_v159(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.redline_bind_room_account_v159(text,uuid,text) TO authenticated;

CREATE FUNCTION public.redline_room_binding_required_v159(p_code text,p_id uuid,p_secret text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $fn$
BEGIN
 IF NOT public._redline_check(upper(trim(p_code)),p_id,p_secret) THEN RAISE EXCEPTION 'Invalid room credentials'; END IF;
 RETURN EXISTS(SELECT 1 FROM public.redline_room_identity_v159 WHERE player_id=p_id AND room_code=upper(trim(p_code)));
END;$fn$;
REVOKE ALL ON FUNCTION public.redline_room_binding_required_v159(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.redline_room_binding_required_v159(text,uuid,text) TO anon,authenticated;

CREATE FUNCTION redline_authority_private.credit_career_v159()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $fn$
BEGIN
 IF NEW.results->0->'release' IS DISTINCT FROM '156'::jsonb OR NOT redline_authority_private.valid_results155(NEW.course,NEW.results) THEN RETURN NEW; END IF;
 INSERT INTO public.redline_career_events_v159(world_id,user_id,course,race_format,place,finish_seconds,points,occurred_at)
 SELECT NEW.world_id,b.user_id,NEW.course,r.item->>'format',r.place,(r.item->>'finished_seconds')::numeric,
  CASE WHEN r.place=1 THEN 150 ELSE 100 END,NEW.completed_at
 FROM (SELECT item,(row_number() OVER(ORDER BY (item->>'finished_seconds')::numeric,item->>'id'))::integer AS place
       FROM pg_catalog.jsonb_array_elements(NEW.results) item
       WHERE pg_catalog.jsonb_typeof(item->'finished_seconds')='number' AND (item->>'finished_seconds')::numeric>0) r
 JOIN public.redline_room_identity_v159 b ON b.player_id::text=r.item->>'id' AND b.room_code=NEW.room_code AND b.bound_at<=NEW.started_at
 ON CONFLICT(world_id,user_id) DO NOTHING;
 RETURN NEW;
END;$fn$;
REVOKE ALL ON FUNCTION redline_authority_private.credit_career_v159() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER redline_credit_career_v159 AFTER INSERT ON public.redline_authority_matches_v140
 FOR EACH ROW EXECUTE FUNCTION redline_authority_private.credit_career_v159();

CREATE FUNCTION public.redline_career_summary_v159()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $fn$
DECLARE u uuid; total bigint; races bigint; wins bigint; recent jsonb;
BEGIN
 u:=redline_rank.verified_account_v128();
 SELECT coalesce(sum(points),0),count(*),count(*) FILTER(WHERE place=1) INTO total,races,wins
 FROM public.redline_career_events_v159 WHERE user_id=u;
 SELECT coalesce(jsonb_agg(to_jsonb(q) ORDER BY occurred_at DESC),'[]'::jsonb) INTO recent FROM
 (SELECT world_id,course,race_format,place,finish_seconds,points,occurred_at FROM public.redline_career_events_v159 WHERE user_id=u ORDER BY occurred_at DESC LIMIT 20) q;
 RETURN jsonb_build_object('xp',total,'races',races,'wins',wins,'recent',recent);
END;$fn$;
REVOKE ALL ON FUNCTION public.redline_career_summary_v159() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.redline_career_summary_v159() TO authenticated;
DO $check$ BEGIN
 IF has_table_privilege('anon','public.redline_career_events_v159','SELECT') OR has_table_privilege('authenticated','public.redline_career_events_v159','INSERT') OR has_table_privilege('authenticated','public.redline_room_identity_v159','INSERT') OR has_function_privilege('anon','public.redline_bind_room_account_v159(text,uuid,text)','EXECUTE') OR has_function_privilege('anon','public.redline_career_summary_v159()','EXECUTE') THEN RAISE EXCEPTION 'Unexpected client privilege'; END IF;
END $check$;

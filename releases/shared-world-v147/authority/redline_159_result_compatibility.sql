CREATE OR REPLACE FUNCTION redline_authority_private.valid_results155(c text, rs jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path TO ''
AS $function$
DECLARE fmt text; n integer; ai integer; item jsonb; rel jsonb; br jsonb;
BEGIN
 IF pg_catalog.jsonb_typeof(rs) IS DISTINCT FROM 'array' THEN RETURN false; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_catalog.jsonb_array_elements(rs) x WHERE x ? 'release') THEN RETURN true; END IF;
 rel:=rs->0->'release';
 IF rel IS DISTINCT FROM '155'::jsonb AND rel IS DISTINCT FROM '156'::jsonb THEN RETURN false; END IF;
 fmt:=rs->0->>'format';
 n:=CASE c WHEN 'grand' THEN CASE fmt WHEN 'full' THEN 36 WHEN 'entry' THEN 4 WHEN 'lowline' THEN 4 WHEN 'narrows' THEN 4 WHEN 'circuit' THEN 12 WHEN 'endurance' THEN 60 END
 WHEN 'iron' THEN CASE fmt WHEN 'full' THEN 60 WHEN 'dock' THEN 7 WHEN 'cranes' THEN 7 WHEN 'harbor' THEN 7 WHEN 'circuit' THEN 20 WHEN 'endurance' THEN 100 END
 WHEN 'frost' THEN CASE fmt WHEN 'full' THEN 40 WHEN 'ascent' THEN 9 WHEN 'summit' THEN 10 WHEN 'descent' THEN 10 WHEN 'valley' THEN 11 WHEN 'reverse' THEN 40 WHEN 'endurance' THEN 80 END END;
 IF n IS NULL OR pg_catalog.jsonb_typeof(rs->0->'ai_opponents') IS DISTINCT FROM 'number' OR (rs->0->>'ai_opponents') !~ '^[0-3]$' THEN RETURN false; END IF;
 ai:=(rs->0->>'ai_opponents')::int;
 IF pg_catalog.jsonb_array_length(rs)+ai>6 THEN RETURN false; END IF;
 br:=rs->0->'environment_breaks';
 IF rel='156'::jsonb AND (pg_catalog.jsonb_typeof(br) IS DISTINCT FROM 'number' OR (rs->0->>'environment_breaks') !~ '^[0-9]{1,4}$') THEN RETURN false; END IF;
 FOR item IN SELECT value FROM pg_catalog.jsonb_array_elements(rs) LOOP
  IF item->'release' IS DISTINCT FROM rel OR item->'physics_revision' IS DISTINCT FROM '153'::jsonb OR item->>'format' IS DISTINCT FROM fmt OR item->'gates' IS DISTINCT FROM pg_catalog.to_jsonb(n) OR item->'ai_opponents' IS DISTINCT FROM pg_catalog.to_jsonb(ai) THEN RETURN false; END IF;
  IF rel='156'::jsonb AND item->'environment_breaks' IS DISTINCT FROM br THEN RETURN false; END IF;
 END LOOP;
 RETURN true;
END;$function$;
DO $test$ DECLARE x jsonb; y jsonb; BEGIN
 x:=jsonb_build_object('release',155,'physics_revision',153,'format','full','gates',36,'ai_opponents',0);
 y:=x||'{"release":156,"environment_breaks":3}'::jsonb;
 IF NOT redline_authority_private.valid_results155('grand',jsonb_build_array(x,x)) THEN RAISE EXCEPTION 'v155 regression'; END IF;
 IF NOT redline_authority_private.valid_results155('grand',jsonb_build_array(y,y)) THEN RAISE EXCEPTION 'v156 regression'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(x,y)) THEN RAISE EXCEPTION 'mixed release accepted'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(y,y||'{"gates":35}'::jsonb)) THEN RAISE EXCEPTION 'incorrect gates accepted'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(y,y||'{"environment_breaks":4}'::jsonb)) THEN RAISE EXCEPTION 'inconsistent environment accepted'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(y||'{"environment_breaks":-1}'::jsonb)) THEN RAISE EXCEPTION 'negative environment accepted'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(y-'environment_breaks')) THEN RAISE EXCEPTION 'missing environment accepted'; END IF;
 IF redline_authority_private.valid_results155('grand',jsonb_build_array(y||'{"release":159}'::jsonb)) THEN RAISE EXCEPTION 'unsupported network release accepted'; END IF;
 IF NOT redline_authority_private.valid_results155('frost',jsonb_build_array(y||'{"gates":40}'::jsonb,y||'{"gates":40}'::jsonb)) THEN RAISE EXCEPTION 'frost regression'; END IF;
 IF NOT redline_authority_private.valid_results155('iron',jsonb_build_array(y||'{"gates":60}'::jsonb,y||'{"gates":60}'::jsonb)) THEN RAISE EXCEPTION 'iron regression'; END IF;
END $test$;

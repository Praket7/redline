-- REDLINE v161: existing rankings preserved, verified account ownership required.
DO $migration$
DECLARE sig text; src text; anchor text; patched text;
BEGIN
FOREACH sig IN ARRAY ARRAY['public.redline_rank_queue_v125(uuid,text,integer,text)','public.redline_rank_rejoin_v130(uuid,text)'] LOOP
 src := pg_get_functiondef(sig::regprocedure);
 IF position('Verified linked pilot required' in src)=0 THEN
 anchor := E'BEGIN\n';
 IF position(anchor in src)=0 THEN anchor:=E'begin\n'; END IF;
 IF position(anchor in src)=0 THEN RAISE EXCEPTION 'Missing body anchor: %',sig; END IF;
 patched := overlay(src placing anchor || E'  IF NOT EXISTS (SELECT 1 FROM redline_rank.account_links_v128 l WHERE l.user_id=redline_rank.verified_account_v128() AND l.pilot_id=p_id) THEN\n    RAISE EXCEPTION ''Verified linked pilot required'' USING ERRCODE=''42501'';\n  END IF;\n' from position(anchor in src) for length(anchor));
 IF patched=src THEN RAISE EXCEPTION 'Patch failed: %',sig; END IF;
 EXECUTE patched;
 END IF;
 EXECUTE 'REVOKE EXECUTE ON FUNCTION '||sig||' FROM PUBLIC, anon';
 EXECUTE 'GRANT EXECUTE ON FUNCTION '||sig||' TO authenticated';
END LOOP;
END $migration$;
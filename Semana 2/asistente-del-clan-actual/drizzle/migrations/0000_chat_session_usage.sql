CREATE TABLE public.chat_sessions (
 id uuid PRIMARY KEY,
 total integer NOT NULL DEFAULT 0 CHECK (total >= 0 AND total <= 20),
 request_times timestamptz[] NOT NULL DEFAULT '{}',
 expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours')
);
GRANT ALL ON public.chat_sessions TO service_role;
REVOKE ALL ON public.chat_sessions FROM anon, authenticated;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX chat_sessions_expires_idx ON public.chat_sessions(expires_at);
CREATE FUNCTION public.chat_usage(p_session uuid, p_consume boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE r public.chat_sessions%ROWTYPE; t timestamptz := clock_timestamp(); recent timestamptz[]; allowed boolean; retry integer := 0;
BEGIN
 SELECT * INTO r FROM public.chat_sessions WHERE id = p_session FOR UPDATE;
 IF NOT FOUND OR r.expires_at <= t THEN RETURN jsonb_build_object('expired',true); END IF;
 SELECT coalesce(array_agg(x ORDER BY x), '{}') INTO recent FROM unnest(r.request_times) x WHERE x > t - interval '60 seconds';
 allowed := r.total < 20 AND cardinality(recent) < 5;
 IF cardinality(recent) >= 5 THEN retry := greatest(1, ceil(extract(epoch FROM (recent[1] + interval '60 seconds' - t)))::integer); END IF;
 IF p_consume AND allowed THEN
  r.total := r.total + 1;
  recent := array_append(recent, t);
 END IF;
 UPDATE public.chat_sessions SET total = r.total, request_times = recent WHERE id = p_session;
 RETURN jsonb_build_object('expired',false,'allowed',allowed,'session',r.total,'minute',cardinality(recent),'retryAfter',retry);
END;
$$;
REVOKE ALL ON FUNCTION public.chat_usage(uuid, boolean) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.chat_usage(uuid, boolean) TO service_role;
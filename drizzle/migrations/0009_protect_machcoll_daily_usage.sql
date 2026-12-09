ALTER TABLE public.machcoll_daily_usage ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.machcoll_daily_usage IS 'Server-only per-device daily usage records. No direct client access; the service role manages reads and inserts.';
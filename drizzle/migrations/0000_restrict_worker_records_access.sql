DROP POLICY IF EXISTS "Anyone can read workers (demo)" ON public.workers;
DROP POLICY IF EXISTS "Anyone can insert worker (demo)" ON public.workers;
DROP POLICY IF EXISTS "Anyone can update worker (demo)" ON public.workers;
REVOKE ALL ON TABLE public.workers FROM anon, authenticated;
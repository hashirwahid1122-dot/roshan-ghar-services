
CREATE TABLE public.workers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT,
  cnic TEXT NOT NULL,
  category_id TEXT NOT NULL,
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  experience INTEGER NOT NULL DEFAULT 0,
  bio TEXT,
  skills TEXT,
  hourly_rate INTEGER NOT NULL DEFAULT 0,
  availability TEXT,
  emergency_contact TEXT,
  avatar TEXT,
  cnic_front TEXT,
  cnic_back TEXT,
  portfolio JSONB NOT NULL DEFAULT '[]'::jsonb,
  payout JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  available BOOLEAN NOT NULL DEFAULT false,
  wallet_balance INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.workers TO anon, authenticated;
GRANT ALL ON public.workers TO service_role;

ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read workers (demo)" ON public.workers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can insert worker (demo)" ON public.workers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can update worker (demo)" ON public.workers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER workers_set_updated_at BEFORE UPDATE ON public.workers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

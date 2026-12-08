CREATE TABLE public.import_staging_categories (kind text not null, who text not null, category text not null, num_competitors int, participants jsonb);
GRANT ALL ON public.import_staging_categories TO service_role;
ALTER TABLE public.import_staging_categories ENABLE ROW LEVEL SECURITY;
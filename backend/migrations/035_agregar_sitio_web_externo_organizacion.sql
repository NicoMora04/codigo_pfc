BEGIN;
ALTER TABLE public.organizacion
  ADD COLUMN IF NOT EXISTS sitio_web_externo TEXT;
COMMIT;

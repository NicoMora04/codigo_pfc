BEGIN;
ALTER TABLE public.imagen_oportunidad ADD COLUMN IF NOT EXISTS saneada boolean NOT NULL DEFAULT false;
COMMIT;

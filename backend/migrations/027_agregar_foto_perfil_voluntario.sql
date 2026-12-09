-- ======================================================
-- MIGRACIÓN 027
-- Incorporación de fotografía de perfil del voluntario
-- ======================================================

BEGIN;

ALTER TABLE public.perfil_voluntario
ADD COLUMN IF NOT EXISTS foto_perfil_url TEXT;

COMMIT;
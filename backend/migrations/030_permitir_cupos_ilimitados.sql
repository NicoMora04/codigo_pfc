-- MF-01: NULL representa ausencia de limite; los cupos numericos siguen siendo positivos.
-- No modifica registros existentes ni elimina el CHECK de cupos positivos.
BEGIN;
ALTER TABLE public.oportunidad ALTER COLUMN cupo_total DROP NOT NULL;
COMMIT;

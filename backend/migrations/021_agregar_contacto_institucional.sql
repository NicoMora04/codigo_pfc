-- ======================================================
-- MIGRACION 021
-- CONTACTO INSTITUCIONAL DE ORGANIZACIONES
-- MEJORAS UI/UX - ACTIVIDAD 5.4
-- ======================================================

BEGIN;


-- ======================================================
-- 1. VALIDACION DEL FORMATO INTERNACIONAL
-- ======================================================

DO $$
BEGIN

    IF NOT EXISTS (

        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_organizacion_telefono'
          AND conrelid = 'public.organizacion'::regclass

    ) THEN

        ALTER TABLE public.organizacion

        ADD CONSTRAINT chk_organizacion_telefono

        CHECK (

            telefono IS NULL

            OR telefono ~ '^[+][1-9][0-9]{6,14}$'

        );

    END IF;

END $$;


-- ======================================================
-- 2. DOCUMENTACION DEL ATRIBUTO EXISTENTE
-- ======================================================

COMMENT ON COLUMN public.organizacion.telefono IS

'Telefono institucional en formato internacional, con codigo de pais. Obligatorio para nuevos registros desde la API. Debe admitir contacto mediante WhatsApp.';


COMMIT;
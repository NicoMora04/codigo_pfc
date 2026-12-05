-- ======================================================
-- CONSOLIDACIÓN DEL CATÁLOGO DE TIPOS DE ACTIVIDAD
-- MEJORAS UI/UX - ACTIVIDAD 4.9
--
-- Categorías fusionadas:
-- Apoyo comunitario (8) -> Asistencia social (1)
-- Apoyo educativo   (9) -> Educación (2)
--
-- Se conservan los identificadores originales del 1 al 7.
-- ======================================================

BEGIN;


-- ======================================================
-- 1. BLOQUEAR TABLAS DURANTE LA MIGRACIÓN
-- ======================================================

LOCK TABLE
    tipo_actividad,
    oportunidad,
    organizacion_tipo_actividad,
    voluntario_tipo_actividad
IN SHARE ROW EXCLUSIVE MODE;


-- ======================================================
-- 2. VALIDAR IDENTIFICADORES DE DESTINO Y ORIGEN
-- ======================================================

DO $$
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM tipo_actividad
        WHERE id_tipo_actividad = 1
          AND nombre = 'Asistencia social'
    ) THEN
        RAISE EXCEPTION
            'La categoría Asistencia social no coincide con el ID esperado';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM tipo_actividad
        WHERE id_tipo_actividad = 2
          AND nombre = 'Educación'
    ) THEN
        RAISE EXCEPTION
            'La categoría Educación no coincide con el ID esperado';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM tipo_actividad
        WHERE id_tipo_actividad = 8
          AND nombre IS DISTINCT FROM 'Apoyo comunitario'
    ) THEN
        RAISE EXCEPTION
            'El ID 8 corresponde a una categoría inesperada';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM tipo_actividad
        WHERE id_tipo_actividad = 9
          AND nombre IS DISTINCT FROM 'Apoyo educativo'
    ) THEN
        RAISE EXCEPTION
            'El ID 9 corresponde a una categoría inesperada';
    END IF;

END $$;


-- ======================================================
-- 3. REASIGNAR OPORTUNIDADES
-- ======================================================

UPDATE oportunidad
SET id_tipo_actividad = 1
WHERE id_tipo_actividad = 8;

UPDATE oportunidad
SET id_tipo_actividad = 2
WHERE id_tipo_actividad = 9;


-- ======================================================
-- 4. MIGRAR ASOCIACIONES DE ORGANIZACIONES
-- ======================================================

INSERT INTO organizacion_tipo_actividad (
    id_organizacion,
    id_tipo_actividad
)
SELECT
    id_organizacion,
    CASE id_tipo_actividad
        WHEN 8 THEN 1
        WHEN 9 THEN 2
    END
FROM organizacion_tipo_actividad
WHERE id_tipo_actividad IN (8, 9)

ON CONFLICT (
    id_organizacion,
    id_tipo_actividad
)
DO NOTHING;


DELETE FROM organizacion_tipo_actividad
WHERE id_tipo_actividad IN (8, 9);


-- ======================================================
-- 5. MIGRAR INTERESES DE VOLUNTARIOS
-- ======================================================

INSERT INTO voluntario_tipo_actividad (
    id_voluntario,
    id_tipo_actividad
)
SELECT
    id_voluntario,
    CASE id_tipo_actividad
        WHEN 8 THEN 1
        WHEN 9 THEN 2
    END
FROM voluntario_tipo_actividad
WHERE id_tipo_actividad IN (8, 9)

ON CONFLICT (
    id_voluntario,
    id_tipo_actividad
)
DO NOTHING;


DELETE FROM voluntario_tipo_actividad
WHERE id_tipo_actividad IN (8, 9);


-- ======================================================
-- 6. ACTUALIZAR DESCRIPCIÓN DE ASISTENCIA SOCIAL
-- ======================================================

UPDATE tipo_actividad
SET descripcion =
    'Actividades de acompañamiento y asistencia a personas o grupos en situación de vulnerabilidad, así como de fortalecimiento y apoyo comunitario.'
WHERE id_tipo_actividad = 1;


-- ======================================================
-- 7. ACTUALIZAR DESCRIPCIÓN DE EDUCACIÓN
-- ======================================================

UPDATE tipo_actividad
SET descripcion =
    'Actividades educativas, de apoyo escolar, alfabetización, capacitación o formación.'
WHERE id_tipo_actividad = 2;


-- ======================================================
-- 8. VALIDAR QUE NO QUEDEN REFERENCIAS
-- ======================================================

DO $$
BEGIN

    IF EXISTS (
        SELECT 1
        FROM oportunidad
        WHERE id_tipo_actividad IN (8, 9)
    )
    OR EXISTS (
        SELECT 1
        FROM organizacion_tipo_actividad
        WHERE id_tipo_actividad IN (8, 9)
    )
    OR EXISTS (
        SELECT 1
        FROM voluntario_tipo_actividad
        WHERE id_tipo_actividad IN (8, 9)
    ) THEN

        RAISE EXCEPTION
            'Existen referencias pendientes de migración';

    END IF;

END $$;


-- ======================================================
-- 9. ELIMINAR CATEGORÍAS REDUNDANTES
-- ======================================================

DELETE FROM tipo_actividad
WHERE id_tipo_actividad IN (8, 9);


-- ======================================================
-- 10. CONFIRMAR MIGRACIÓN
-- ======================================================

COMMIT;
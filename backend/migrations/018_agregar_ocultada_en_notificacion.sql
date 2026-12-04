-- ======================================================
-- MIGRACIÓN 018
-- Ocultamiento lógico de notificaciones
-- Mejoras UI/UX - Actividad 2.13
-- ======================================================

BEGIN;


-- ======================================================
-- 1. INCORPORAR FECHA DE OCULTAMIENTO
-- ======================================================

ALTER TABLE notificacion

ADD COLUMN IF NOT EXISTS ocultada_en TIMESTAMPTZ
DEFAULT NULL;


-- ======================================================
-- 2. ÍNDICE PARA NOTIFICACIONES VISIBLES
-- ======================================================

CREATE INDEX IF NOT EXISTS
    idx_notificacion_usuario_visible_fecha

ON notificacion (

    id_usuario,

    creada_en DESC,

    id_notificacion DESC

)

WHERE ocultada_en IS NULL;


-- ======================================================
-- 3. ACTUALIZAR ÍNDICE DE NOTIFICACIONES NO LEÍDAS
-- ======================================================

DROP INDEX IF EXISTS idx_notificacion_no_leidas;


CREATE INDEX idx_notificacion_no_leidas

ON notificacion (id_usuario)

WHERE leida_en IS NULL

  AND ocultada_en IS NULL;


COMMIT;
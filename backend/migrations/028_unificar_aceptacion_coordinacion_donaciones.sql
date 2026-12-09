-- ============================================================
-- MIGRACIÓN 028
-- UNIFICACIÓN DE ACEPTACIÓN Y COORDINACIÓN DE DONACIONES
-- MEJORAS UI/UX - F3.D
-- ============================================================

BEGIN;


-- ============================================================
-- 1. BLOQUEAR MODIFICACIONES CONCURRENTES
-- ============================================================

LOCK TABLE
    donacion,
    historial_estado_donacion
IN SHARE ROW EXCLUSIVE MODE;


-- ============================================================
-- 2. REGISTRAR LOS DATOS ANTERIORES A LA MIGRACIÓN
-- ============================================================

CREATE TABLE IF NOT EXISTS auditoria_migracion_028_donacion (

    id_donacion UUID PRIMARY KEY,

    estado_anterior VARCHAR(20) NOT NULL,

    estado_nuevo VARCHAR(20),

    detalle_coordinacion_anterior TEXT,

    telefono_contacto_anterior VARCHAR(30),

    actualizada_en_anterior TIMESTAMPTZ,

    motivo TEXT,

    migrada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()

);


INSERT INTO auditoria_migracion_028_donacion (

    id_donacion,

    estado_anterior,

    detalle_coordinacion_anterior,

    telefono_contacto_anterior,

    actualizada_en_anterior

)

SELECT

    id_donacion,

    estado,

    detalle_coordinacion,

    telefono_contacto,

    actualizada_en

FROM donacion

WHERE estado IN (
    'ACEPTADA',
    'COORDINADA'
)

ON CONFLICT (id_donacion) DO NOTHING;


-- ============================================================
-- 3. NORMALIZAR TELÉFONOS INTERNACIONALES
-- ============================================================

UPDATE donacion

SET telefono_contacto = REGEXP_REPLACE(
    TRIM(telefono_contacto),
    '[[:space:]()-]',
    '',
    'g'
)

WHERE estado IN (
    'ACEPTADA',
    'COORDINADA'
)

AND telefono_contacto IS NOT NULL;


-- ============================================================
-- 4. NORMALIZAR TELÉFONOS ARGENTINOS ANTIGUOS
-- ============================================================
--
-- Los teléfonos históricos de diez dígitos corresponden
-- al formato nacional utilizado anteriormente.
--
-- Ejemplo:
-- 3425551234 -> +5493425551234
--
-- ============================================================

UPDATE donacion

SET telefono_contacto =
    '+549' || telefono_contacto

WHERE estado IN (
    'ACEPTADA',
    'COORDINADA'
)

AND telefono_contacto ~ '^[1-9][0-9]{9}$';


-- ============================================================
-- 5. REGULARIZAR DONACIONES SIN COORDINACIÓN VÁLIDA
-- ============================================================
--
-- Una donación no puede permanecer aceptada si no tiene
-- los datos necesarios para coordinar su entrega.
--
-- Estas donaciones deberán aceptarse nuevamente.
--
-- ============================================================

UPDATE donacion

SET

    estado = 'PENDIENTE',

    detalle_coordinacion = NULL,

    telefono_contacto = NULL,

    actualizada_en = NOW()

WHERE estado IN (
    'ACEPTADA',
    'COORDINADA'
)

AND (

    NULLIF(TRIM(detalle_coordinacion), '') IS NULL

    OR CHAR_LENGTH(TRIM(detalle_coordinacion)) > 500

    OR telefono_contacto IS NULL

    OR telefono_contacto !~ '^\+549[1-9][0-9]{9}$'

);


-- ============================================================
-- 6. UNIFICAR DONACIONES COORDINADAS
-- ============================================================

UPDATE donacion

SET

    estado = 'ACEPTADA',

    actualizada_en = NOW()

WHERE estado = 'COORDINADA';


-- ============================================================
-- 7. ACTUALIZAR LA RESTRICCIÓN DE ESTADOS VIGENTES
-- ============================================================

ALTER TABLE donacion

DROP CONSTRAINT ck_donacion_estado;


ALTER TABLE donacion

ADD CONSTRAINT ck_donacion_estado

CHECK (

    estado IN (

        'PENDIENTE',

        'ACEPTADA',

        'RECHAZADA',

        'RECIBIDA'

    )

);


-- ============================================================
-- 8. GARANTIZAR LA COORDINACIÓN DE DONACIONES ACEPTADAS
-- ============================================================

ALTER TABLE donacion

ADD CONSTRAINT ck_donacion_aceptada_coordinacion

CHECK (

    estado <> 'ACEPTADA'

    OR (

        detalle_coordinacion IS NOT NULL

        AND CHAR_LENGTH(
            TRIM(detalle_coordinacion)
        ) BETWEEN 1 AND 500

        AND telefono_contacto IS NOT NULL

        AND telefono_contacto ~ '^\+549[1-9][0-9]{9}$'

    )

);


-- ============================================================
-- 9. COMPLETAR AUDITORÍA DE LA MIGRACIÓN
-- ============================================================

UPDATE auditoria_migracion_028_donacion a

SET

    estado_nuevo = d.estado,

    motivo = CASE

        WHEN d.estado = 'PENDIENTE'

            THEN 'Regularización técnica: coordinación inexistente o inválida.'

        WHEN a.estado_anterior = 'COORDINADA'

            THEN 'Unificación de aceptación y coordinación.'

        ELSE

            'Verificación y normalización de coordinación existente.'

    END

FROM donacion d

WHERE d.id_donacion = a.id_donacion;


-- ============================================================
-- 10. VERIFICACIONES FINALES
-- ============================================================

DO $$

BEGIN

    IF EXISTS (

        SELECT 1

        FROM donacion

        WHERE estado = 'COORDINADA'

    ) THEN

        RAISE EXCEPTION
            'La migración dejó donaciones en estado COORDINADA.';

    END IF;


    IF EXISTS (

        SELECT 1

        FROM donacion

        WHERE estado = 'ACEPTADA'

        AND (

            NULLIF(TRIM(detalle_coordinacion), '') IS NULL

            OR CHAR_LENGTH(TRIM(detalle_coordinacion)) > 500

            OR telefono_contacto IS NULL

            OR telefono_contacto !~ '^\+549[1-9][0-9]{9}$'

        )

    ) THEN

        RAISE EXCEPTION
            'Existen donaciones aceptadas sin coordinación válida.';

    END IF;

END;

$$;


COMMIT;
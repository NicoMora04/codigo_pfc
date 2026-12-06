BEGIN;

-- ======================================================
-- SEGURIDAD DE RECUPERACION DE CONTRASENA
-- MEJORAS UI/UX - ACTIVIDAD 5.7
-- ======================================================


-- ======================================================
-- 1. INCORPORAR DATOS DE INVALIDACION
-- ======================================================

ALTER TABLE public.token_recuperacion_contrasena

    ADD COLUMN invalidado_en TIMESTAMPTZ,

    ADD COLUMN motivo_invalidacion VARCHAR(40);


-- ======================================================
-- 2. REGULARIZAR TOKENS EXPIRADOS
-- ======================================================

UPDATE public.token_recuperacion_contrasena

SET
    invalidado_en = CURRENT_TIMESTAMP,
    motivo_invalidacion = 'REGULARIZACION'

WHERE usado_en IS NULL
  AND invalidado_en IS NULL
  AND expira_en <= CURRENT_TIMESTAMP;


-- ======================================================
-- 3. REGULARIZAR MULTIPLES TOKENS VIGENTES
--
-- Conservar solamente el token mas reciente
-- de cada usuario.
-- ======================================================

WITH tokens_ordenados AS (

    SELECT

        id_token,

        ROW_NUMBER() OVER (

            PARTITION BY id_usuario

            ORDER BY
                creado_en DESC,
                id_token DESC

        ) AS posicion

    FROM public.token_recuperacion_contrasena

    WHERE usado_en IS NULL
      AND invalidado_en IS NULL
      AND expira_en > CURRENT_TIMESTAMP

)

UPDATE public.token_recuperacion_contrasena AS token

SET
    invalidado_en = CURRENT_TIMESTAMP,
    motivo_invalidacion = 'REGULARIZACION'

FROM tokens_ordenados AS ordenado

WHERE token.id_token = ordenado.id_token
  AND ordenado.posicion > 1;


-- ======================================================
-- 4. RESTRICCIONES DE INTEGRIDAD
-- ======================================================

ALTER TABLE public.token_recuperacion_contrasena

    ADD CONSTRAINT chk_recuperacion_expiracion

        CHECK (
            expira_en > creado_en
        ),

    ADD CONSTRAINT chk_recuperacion_fecha_uso

        CHECK (
            usado_en IS NULL
            OR usado_en >= creado_en
        ),

    ADD CONSTRAINT chk_recuperacion_fecha_invalidacion

        CHECK (
            invalidado_en IS NULL
            OR invalidado_en >= creado_en
        ),

    ADD CONSTRAINT chk_recuperacion_estado_token

        CHECK (
            usado_en IS NULL
            OR invalidado_en IS NULL
        ),

    ADD CONSTRAINT chk_recuperacion_motivo_invalidacion

        CHECK (

            (
                invalidado_en IS NULL
                AND motivo_invalidacion IS NULL
            )

            OR

            (
                invalidado_en IS NOT NULL

                AND motivo_invalidacion IS NOT NULL

                AND motivo_invalidacion IN (

                    'NUEVA_SOLICITUD',

                    'CONTRASENA_ACTUALIZADA',

                    'ERROR_ENVIO',

                    'REGULARIZACION'

                )
            )

        );


-- ======================================================
-- 5. INDICES DE RECUPERACION
-- ======================================================

CREATE INDEX idx_recuperacion_usuario_creacion

ON public.token_recuperacion_contrasena (

    id_usuario,

    creado_en DESC

);


-- Un usuario no puede tener mas de un token
-- pendiente de uso o invalidacion.
--
-- Los tokens expirados deben invalidarse antes
-- de generar uno nuevo.

CREATE UNIQUE INDEX uq_recuperacion_token_pendiente

ON public.token_recuperacion_contrasena (

    id_usuario

)

WHERE usado_en IS NULL
  AND invalidado_en IS NULL;


-- ======================================================
-- 6. REGISTRO DE SOLICITUDES DE RECUPERACION
-- ======================================================

CREATE TABLE public.solicitud_recuperacion_contrasena (

    id_solicitud UUID PRIMARY KEY
        DEFAULT uuid_generate_v4(),

    identificador_correo VARCHAR(64) NOT NULL,

    identificador_ip VARCHAR(64) NOT NULL,

    creado_en TIMESTAMPTZ NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_solicitud_recuperacion_correo

        CHECK (
            identificador_correo ~ '^[0-9a-f]{64}$'
        ),

    CONSTRAINT chk_solicitud_recuperacion_ip

        CHECK (
            identificador_ip ~ '^[0-9a-f]{64}$'
        )

);


-- ======================================================
-- 7. INDICES PARA LIMITACION DE SOLICITUDES
-- ======================================================

CREATE INDEX idx_solicitud_recuperacion_correo

ON public.solicitud_recuperacion_contrasena (

    identificador_correo,

    creado_en DESC

);


CREATE INDEX idx_solicitud_recuperacion_ip

ON public.solicitud_recuperacion_contrasena (

    identificador_ip,

    creado_en DESC

);


CREATE INDEX idx_solicitud_recuperacion_fecha

ON public.solicitud_recuperacion_contrasena (

    creado_en

);


-- ======================================================
-- 8. DOCUMENTACION DE BASE DE DATOS
-- ======================================================

COMMENT ON COLUMN
    public.token_recuperacion_contrasena.invalidado_en

IS
    'Fecha en la que el token fue invalidado sin ser utilizado.';


COMMENT ON COLUMN
    public.token_recuperacion_contrasena.motivo_invalidacion

IS
    'Motivo por el cual el token dejo de ser utilizable.';


COMMENT ON TABLE
    public.solicitud_recuperacion_contrasena

IS
    'Registro temporal para limitar solicitudes de recuperacion de contrasena.';


COMMENT ON COLUMN
    public.solicitud_recuperacion_contrasena.identificador_correo

IS
    'Identificador HMAC-SHA256 del correo normalizado.';


COMMENT ON COLUMN
    public.solicitud_recuperacion_contrasena.identificador_ip

IS
    'Identificador HMAC-SHA256 de la direccion IP del solicitante.';


COMMIT;
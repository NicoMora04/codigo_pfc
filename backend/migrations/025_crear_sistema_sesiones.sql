
BEGIN;

-- ======================================================
-- SISTEMA DE SESIONES Y REFRESH TOKENS
-- MEJORAS UI/UX - ACTIVIDAD 5.10
-- ======================================================


-- ======================================================
-- 1. CREAR TABLA DE SESIONES
-- ======================================================

CREATE TABLE public.sesion_usuario (

    id_sesion UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    id_usuario UUID NOT NULL,

    dispositivo VARCHAR(255),

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    ultimo_uso_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    expira_en TIMESTAMPTZ NOT NULL,

    expira_absoluta_en TIMESTAMPTZ NOT NULL,

    revocado_en TIMESTAMPTZ,

    motivo_revocacion VARCHAR(50),

    CONSTRAINT fk_sesion_usuario

        FOREIGN KEY (id_usuario)

        REFERENCES public.usuario(id_usuario)

        ON DELETE CASCADE,

    CONSTRAINT chk_sesion_fechas

        CHECK (
            expira_en <= expira_absoluta_en
            AND expira_absoluta_en > creado_en
        ),

    CONSTRAINT chk_sesion_revocacion

        CHECK (
            (revocado_en IS NULL AND motivo_revocacion IS NULL)
            OR
            (revocado_en IS NOT NULL AND motivo_revocacion IS NOT NULL)
        )

);


-- ======================================================
-- 2. CREAR TABLA DE REFRESH TOKENS
-- ======================================================

CREATE TABLE public.refresh_token (

    id_refresh_token UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    id_sesion UUID NOT NULL,

    token_hash CHAR(64) NOT NULL,

    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    expira_en TIMESTAMPTZ NOT NULL,

    utilizado_en TIMESTAMPTZ,

    revocado_en TIMESTAMPTZ,

    reemplazado_por UUID,

    CONSTRAINT fk_refresh_token_sesion

        FOREIGN KEY (id_sesion)

        REFERENCES public.sesion_usuario(id_sesion)

        ON DELETE CASCADE,

    CONSTRAINT fk_refresh_token_reemplazo

        FOREIGN KEY (reemplazado_por)

        REFERENCES public.refresh_token(id_refresh_token),

    CONSTRAINT uq_refresh_token_hash

        UNIQUE (token_hash),

    CONSTRAINT chk_refresh_token_hash

        CHECK (token_hash ~ '^[a-f0-9]{64}$'),

    CONSTRAINT chk_refresh_token_reemplazo

        CHECK (
            reemplazado_por IS NULL
            OR utilizado_en IS NOT NULL
        )

);


-- ======================================================
-- 3. INDICE DE SESIONES POR USUARIO
-- ======================================================

CREATE INDEX idx_sesion_usuario_usuario

ON public.sesion_usuario (

    id_usuario,

    creado_en DESC

);


-- ======================================================
-- 4. INDICE DE SESIONES ACTIVAS
-- ======================================================

CREATE INDEX idx_sesion_usuario_activas

ON public.sesion_usuario (

    id_usuario,

    expira_en

)

WHERE revocado_en IS NULL;


-- ======================================================
-- 5. INDICE DE REFRESH TOKENS POR SESION
-- ======================================================

CREATE INDEX idx_refresh_token_sesion

ON public.refresh_token (

    id_sesion,

    creado_en DESC

);


-- ======================================================
-- 6. INDICE DE REFRESH TOKENS NO UTILIZADOS
-- ======================================================

CREATE UNIQUE INDEX idx_refresh_token_vigente

ON public.refresh_token (

    id_sesion

)

WHERE utilizado_en IS NULL

AND revocado_en IS NULL;


-- ======================================================
-- 7. DOCUMENTACION
-- ======================================================

COMMENT ON TABLE public.sesion_usuario IS

    'Registra las sesiones autenticadas de los usuarios y permite su administracion independiente por dispositivo.';


COMMENT ON TABLE public.refresh_token IS

    'Almacena los hashes de los Refresh Tokens y su historial de rotacion para detectar reutilizaciones.';


COMMENT ON COLUMN public.sesion_usuario.expira_en IS

    'Fecha de expiracion por inactividad de la sesion.';


COMMENT ON COLUMN public.sesion_usuario.expira_absoluta_en IS

    'Fecha limite absoluta de duracion de la sesion.';


COMMENT ON COLUMN public.refresh_token.token_hash IS

    'Hash SHA-256 hexadecimal del Refresh Token. Nunca se almacena el token original.';


COMMENT ON COLUMN public.refresh_token.reemplazado_por IS

    'Identifica el Refresh Token que reemplazo al token anterior durante la rotacion.';


COMMIT;

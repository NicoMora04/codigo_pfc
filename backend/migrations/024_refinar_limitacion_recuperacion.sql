BEGIN;

-- ======================================================
-- REFINAMIENTO DE LIMITACION DE SOLICITUDES
-- MEJORAS UI/UX - ACTIVIDAD 5.7
-- ======================================================


-- ======================================================
-- 1. REGISTRAR RESULTADO DE LA SOLICITUD
-- ======================================================

ALTER TABLE public.solicitud_recuperacion_contrasena

ADD COLUMN resultado VARCHAR(30)

NOT NULL DEFAULT 'ADMITIDA';


-- ======================================================
-- 2. VALIDAR RESULTADOS PERMITIDOS
-- ======================================================

ALTER TABLE public.solicitud_recuperacion_contrasena

ADD CONSTRAINT chk_solicitud_recuperacion_resultado

CHECK (

    resultado IN (

        'ADMITIDA',

        'LIMITADA_INTERVALO',

        'LIMITADA_CORREO'

    )

);


-- ======================================================
-- 3. INDICE DE SOLICITUDES ADMITIDAS POR CORREO
-- ======================================================

CREATE INDEX idx_solicitud_recuperacion_correo_admitida

ON public.solicitud_recuperacion_contrasena (

    identificador_correo,

    creado_en DESC

)

WHERE resultado = 'ADMITIDA';


-- ======================================================
-- 4. DOCUMENTACION
-- ======================================================

COMMENT ON COLUMN

    public.solicitud_recuperacion_contrasena.resultado

IS

    'Resultado de la politica de limitacion, independiente de la existencia de una cuenta asociada.';


COMMENT ON INDEX

    public.idx_solicitud_recuperacion_correo_admitida

IS

    'Optimiza el control de solicitudes admitidas y del intervalo minimo por correo.';


COMMIT;
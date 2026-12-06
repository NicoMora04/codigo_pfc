BEGIN;

-- ======================================================
-- SEPARACIÓN DEL PERFIL INSTITUCIONAL Y PERFIL PÚBLICO
-- MEJORAS UI/UX - ACTIVIDAD 5.4
-- ======================================================


-- ======================================================
-- 1. IDENTIDAD VISUAL INSTITUCIONAL
-- ======================================================

ALTER TABLE public.organizacion

    ADD COLUMN foto_perfil_url TEXT,

    ADD COLUMN portada_url TEXT,

    ADD COLUMN contacto_institucional_visible
        BOOLEAN NOT NULL DEFAULT FALSE;


-- ======================================================
-- 2. DOCUMENTACIÓN DE LOS NUEVOS ATRIBUTOS
-- ======================================================

COMMENT ON COLUMN public.organizacion.foto_perfil_url IS
    'Ruta o URL de la foto institucional utilizada en la aplicación móvil. Independiente del logo del perfil público web.';


COMMENT ON COLUMN public.organizacion.portada_url IS
    'Ruta o URL de la portada institucional utilizada en la aplicación móvil. Independiente de la portada del perfil público web.';


COMMENT ON COLUMN public.organizacion.contacto_institucional_visible IS
    'Indica si la organización autorizó compartir su correo y celular institucional con voluntarios autenticados. No controla la publicación del perfil web.';


-- ======================================================
-- 3. VALIDACIONES DE INTEGRIDAD
-- ======================================================

ALTER TABLE public.organizacion

    ADD CONSTRAINT chk_organizacion_foto_perfil_no_vacia

        CHECK (
            foto_perfil_url IS NULL
            OR BTRIM(foto_perfil_url) <> ''
        ),

    ADD CONSTRAINT chk_organizacion_portada_no_vacia

        CHECK (
            portada_url IS NULL
            OR BTRIM(portada_url) <> ''
        );


COMMIT;
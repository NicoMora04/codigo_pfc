-- ======================================================
-- MIGRACION 026
-- AISLAMIENTO DE NOTIFICACIONES PUSH POR SESION
-- AUTH-01 / AUTH-M09
-- ======================================================

BEGIN;

-- ======================================================
-- 1. ASOCIAR DISPOSITIVOS A SESIONES
-- ======================================================

ALTER TABLE public.token_dispositivo

    ADD COLUMN id_sesion UUID;


-- ======================================================
-- 2. GARANTIZAR PERTENENCIA DE LA SESION AL USUARIO
-- ======================================================

ALTER TABLE public.sesion_usuario

    ADD CONSTRAINT uq_sesion_usuario_identidad

    UNIQUE (id_sesion, id_usuario);


ALTER TABLE public.token_dispositivo

    ADD CONSTRAINT fk_token_dispositivo_sesion_usuario

    FOREIGN KEY (id_sesion, id_usuario)

    REFERENCES public.sesion_usuario (
        id_sesion,
        id_usuario
    )

    ON DELETE CASCADE;


-- ======================================================
-- 3. CONSERVAR LA SESION ORIGINAL DEL ENVIO
-- ======================================================

ALTER TABLE public.envio_push

    ADD COLUMN id_sesion_destinataria UUID;


ALTER TABLE public.envio_push

    ADD CONSTRAINT fk_envio_push_sesion_destinataria

    FOREIGN KEY (id_sesion_destinataria)

    REFERENCES public.sesion_usuario (id_sesion)

    ON DELETE CASCADE;


-- ======================================================
-- 4. DESACTIVAR ASOCIACIONES HEREDADAS
--
-- No podemos determinar de forma confiable a que
-- sesion pertenecen los dispositivos anteriores.
-- Se registraran nuevamente mediante el nuevo sistema.
-- ======================================================

UPDATE public.token_dispositivo

SET

    activo = FALSE,

    actualizado_en = NOW()

WHERE activo = TRUE

    AND id_sesion IS NULL;


-- ======================================================
-- 5. OMITIR ENVIOS HEREDADOS NO DESPACHADOS
-- ======================================================

UPDATE public.envio_push

SET

    estado = 'OMITIDO',

    ultimo_error =
        'Envio anterior a la asociacion por sesion',

    bloqueado_hasta = NULL,

    actualizado_en = NOW()

WHERE id_sesion_destinataria IS NULL

    AND estado IN (
        'PENDIENTE',
        'REINTENTAR',
        'EN_PROCESO'
    );


-- ======================================================
-- 6. INDICES
-- ======================================================

CREATE INDEX idx_token_dispositivo_sesion

    ON public.token_dispositivo (id_sesion);


CREATE INDEX idx_token_dispositivo_sesion_activa

    ON public.token_dispositivo (id_sesion)

    WHERE activo = TRUE;


CREATE INDEX idx_envio_push_sesion_destinataria

    ON public.envio_push (id_sesion_destinataria);


COMMIT;
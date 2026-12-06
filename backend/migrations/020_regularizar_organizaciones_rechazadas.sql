
-- ======================================================
-- MIGRACION 020
-- REGULARIZACION DE ORGANIZACIONES RECHAZADAS
-- MEJORAS UI/UX - ACTIVIDAD 4.12
-- ======================================================

BEGIN;

-- ======================================================
-- 1. BLOQUEAR MODIFICACIONES CONCURRENTES
-- ======================================================

LOCK TABLE
    usuario,
    organizacion,
    oportunidad,
    donacion,
    organizacion_tipo_actividad,
    perfil_publico_organizacion,
    historial_estado_donacion,
    historial_moderacion_perfil,
    perfil_voluntario,
    token_recuperacion_contrasena,
    notificacion,
    token_dispositivo
IN SHARE ROW EXCLUSIVE MODE;


-- ======================================================
-- 2. VERIFICAR DEPENDENCIAS
-- ======================================================

DO $$
DECLARE
    cantidad_inseguras INTEGER;
BEGIN

    SELECT COUNT(*)
    INTO cantidad_inseguras

    FROM organizacion o

    LEFT JOIN usuario u
        ON u.id_usuario = o.id_usuario

    WHERE o.estado_verificacion = 'RECHAZADA'

      AND (

        u.id_usuario IS NULL

        OR u.rol IS DISTINCT FROM 'ORGANIZACION'

        OR EXISTS (
            SELECT 1
            FROM organizacion otra
            WHERE otra.id_usuario = o.id_usuario
              AND otra.id_organizacion <> o.id_organizacion
        )

        OR EXISTS (
            SELECT 1
            FROM oportunidad op
            WHERE op.id_organizacion = o.id_organizacion
        )

        OR EXISTS (
            SELECT 1
            FROM donacion d
            WHERE d.id_organizacion = o.id_organizacion
        )

        OR EXISTS (
            SELECT 1
            FROM organizacion_tipo_actividad ota
            WHERE ota.id_organizacion = o.id_organizacion
        )

        OR EXISTS (
            SELECT 1
            FROM perfil_publico_organizacion p
            WHERE p.id_organizacion = o.id_organizacion
        )

        OR EXISTS (
            SELECT 1
            FROM historial_estado_donacion h
            WHERE h.cambiado_por = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM historial_moderacion_perfil h
            WHERE h.id_admin = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM perfil_publico_organizacion p
            WHERE p.ocultado_por = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM perfil_voluntario pv
            WHERE pv.id_usuario = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM token_recuperacion_contrasena t
            WHERE t.id_usuario = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM notificacion n
            WHERE n.id_usuario = u.id_usuario
        )

        OR EXISTS (
            SELECT 1
            FROM token_dispositivo t
            WHERE t.id_usuario = u.id_usuario
        )

      );

    IF cantidad_inseguras > 0 THEN

        RAISE EXCEPTION
            'Migracion cancelada: existen % organizaciones rechazadas con dependencias o inconsistencias.',
            cantidad_inseguras;

    END IF;

END $$;


-- ======================================================
-- 3. ELIMINAR CUENTAS HISTORICAS RECHAZADAS
--
-- La FK fk_organizacion_usuario elimina la organizacion
-- asociada mediante ON DELETE CASCADE.
-- ======================================================

DO $$
DECLARE
    cantidad_eliminadas INTEGER;
BEGIN

    DELETE FROM usuario u
    USING organizacion o

    WHERE u.id_usuario = o.id_usuario
      AND u.rol = 'ORGANIZACION'
      AND o.estado_verificacion = 'RECHAZADA';

    GET DIAGNOSTICS cantidad_eliminadas = ROW_COUNT;

    RAISE NOTICE
        'Cuentas historicas eliminadas: %',
        cantidad_eliminadas;

END $$;


-- ======================================================
-- 4. COMPROBAR QUE NO QUEDEN REGISTROS RECHAZADOS
-- ======================================================

DO $$
BEGIN

    IF EXISTS (
        SELECT 1
        FROM organizacion
        WHERE estado_verificacion = 'RECHAZADA'
    ) THEN

        RAISE EXCEPTION
            'Migracion cancelada: permanecen organizaciones rechazadas.';

    END IF;

END $$;


-- ======================================================
-- 5. ACTUALIZAR RESTRICCION DE ESTADOS PERMITIDOS
-- ======================================================

ALTER TABLE organizacion
DROP CONSTRAINT chk_organizacion_estado_verificacion;

ALTER TABLE organizacion
ADD CONSTRAINT chk_organizacion_estado_verificacion
CHECK (
    estado_verificacion IN (
        'PENDIENTE',
        'VERIFICADA'
    )
);


COMMIT;

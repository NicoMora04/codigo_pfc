const pool = require('../config/db');

const {
    ejecutarTransaccion,
    bloquearUsuario,
    bloquearSesion
} = require('./sessionRepository');


// ======================================================
// VALIDAR Y BLOQUEAR SESION DEL DISPOSITIVO
// AUTH-M09.2
// ======================================================

const validarSesionDispositivo = async (
    client,
    idUsuario,
    idSesion
) => {

    const usuario =
        await bloquearUsuario(
            client,
            idUsuario
        );

    if (
        !usuario ||
        usuario.estado_cuenta !== 'ACTIVA'
    ) {
        return false;
    }

    await bloquearSesion(
        client,
        idSesion,
        idUsuario
    );

    const { rows } = await client.query(
        `
        SELECT EXISTS (

            SELECT 1

            FROM public.sesion_usuario

            WHERE id_sesion = $1
              AND id_usuario = $2
              AND revocado_en IS NULL
              AND expira_en > NOW()
              AND expira_absoluta_en > NOW()

        ) AS vigente;
        `,
        [
            idSesion,
            idUsuario
        ]
    );

    return rows[0]?.vigente === true;

};


// ======================================================
// REGISTRAR DISPOSITIVO ASOCIADO A SESION
// ======================================================

const registrar = async (
    idUsuario,
    token,
    plataforma,
    idSesion
) => {

    return ejecutarTransaccion(async client => {

        const vigente =
            await validarSesionDispositivo(
                client,
                idUsuario,
                idSesion
            );

        if (!vigente) {
            return null;
        }

        const query = `

            INSERT INTO public.token_dispositivo (

                id_usuario,
                token,
                plataforma,
                activo,
                id_sesion

            )

            VALUES ($1, $2, $3, TRUE, $4)

            ON CONFLICT (token)

            DO UPDATE SET

                id_usuario = EXCLUDED.id_usuario,

                plataforma = EXCLUDED.plataforma,

                id_sesion = EXCLUDED.id_sesion,

                activo = TRUE,

                actualizado_en = NOW()

            WHERE

                token_dispositivo.id_usuario =
                    EXCLUDED.id_usuario

                OR token_dispositivo.activo = FALSE

                OR NOT EXISTS (

                    SELECT 1

                    FROM public.sesion_usuario s

                    INNER JOIN public.usuario u
                        ON u.id_usuario = s.id_usuario

                    WHERE s.id_sesion =
                        token_dispositivo.id_sesion

                        AND s.id_usuario =
                            token_dispositivo.id_usuario

                        AND s.revocado_en IS NULL

                        AND s.expira_en > NOW()

                        AND s.expira_absoluta_en > NOW()

                        AND u.estado_cuenta = 'ACTIVA'

                )

            RETURNING

                id_token_dispositivo,

                id_usuario,

                id_sesion,

                plataforma,

                activo,

                registrado_en,

                actualizado_en;

        `;

        const { rows } = await client.query(
            query,
            [
                idUsuario,
                token,
                plataforma,
                idSesion
            ]
        );

        return rows[0] || null;

    });

};


// ======================================================
// DESACTIVAR DISPOSITIVO DE LA SESION ACTUAL
// ======================================================

const desactivar = async (
    idUsuario,
    token,
    idSesion
) => {

    const query = `

        UPDATE public.token_dispositivo

        SET

            activo = FALSE,

            actualizado_en = NOW()

        WHERE id_usuario = $1

            AND token = $2

            AND id_sesion = $3

            AND activo = TRUE

        RETURNING id_token_dispositivo;

    `;

    const { rows } = await pool.query(
        query,
        [
            idUsuario,
            token,
            idSesion
        ]
    );

    return rows.length > 0;

};


// ======================================================
// OBTENER DISPOSITIVOS CON SESIONES VIGENTES
// ======================================================

const obtenerActivosPorUsuario = async (
    idUsuario
) => {

    const query = `

        SELECT

            td.token,

            td.plataforma

        FROM public.token_dispositivo td

        INNER JOIN public.usuario u

            ON u.id_usuario = td.id_usuario

        INNER JOIN public.sesion_usuario s

            ON s.id_sesion = td.id_sesion

            AND s.id_usuario = td.id_usuario

        WHERE td.id_usuario = $1

            AND td.activo = TRUE

            AND u.estado_cuenta = 'ACTIVA'

            AND s.revocado_en IS NULL

            AND s.expira_en > NOW()

            AND s.expira_absoluta_en > NOW();

    `;

    const { rows } = await pool.query(
        query,
        [idUsuario]
    );

    return rows;

};


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {
    registrar,
    desactivar,
    obtenerActivosPorUsuario
};
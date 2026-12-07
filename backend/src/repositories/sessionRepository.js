const pool = require('../config/db');


// ======================================================
// REPOSITORIO DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. EJECUTAR OPERACION TRANSACCIONAL
// ======================================================

async function ejecutarTransaccion(operacion) {

    const client =
        await pool.connect();

    let descartarConexion = false;

    try {

        await client.query('BEGIN');

        const resultado =
            await operacion(client);

        await client.query('COMMIT');

        return resultado;

    }

    catch (error) {

        try {

            await client.query('ROLLBACK');

        }

        catch (rollbackError) {

            descartarConexion = true;

            console.error(

                'ERROR AL REVERTIR TRANSACCION DE SESION:',

                rollbackError.code ||
                'ERROR_ROLLBACK'

            );

        }

        throw error;

    }

    finally {

        client.release(descartarConexion);

    }

}


// ======================================================
// 2. BLOQUEAR USUARIO
//
// Las operaciones que modifican sesiones deberan
// adquirir primero el bloqueo del usuario.
// ======================================================

async function bloquearUsuario(
    client,
    idUsuario
) {

    const resultado =
        await client.query(

            `
            SELECT
    id_usuario,
    email,
    rol,
    estado_cuenta,
    password_hash,
    motivo_bloqueo

FROM public.usuario

            WHERE id_usuario = $1

            FOR UPDATE
            `,

            [idUsuario]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 3. CREAR SESION
// ======================================================

async function crearSesion(
    client,
    {

        idUsuario,

        dispositivo = null,

        idleMilliseconds,

        absoluteMilliseconds

    }
) {

    const resultado =
        await client.query(

            `
            INSERT INTO public.sesion_usuario (

                id_usuario,

                dispositivo,

                creado_en,

                ultimo_uso_en,

                expira_en,

                expira_absoluta_en

            )

            VALUES (

                $1,

                $2,

                NOW(),

                NOW(),

                NOW() +
                    ($3::bigint * INTERVAL '1 millisecond'),

                NOW() +
                    ($4::bigint * INTERVAL '1 millisecond')

            )

            RETURNING *
            `,

            [

                idUsuario,

                dispositivo,

                idleMilliseconds,

                absoluteMilliseconds

            ]

        );

    return resultado.rows[0];

}


// ======================================================
// 4. CREAR REFRESH TOKEN
// ======================================================

async function crearRefreshToken(
    client,
    {

        idSesion,

        tokenHash,

        expiraEn

    }
) {

    const resultado =
        await client.query(

            `
            INSERT INTO public.refresh_token (

                id_sesion,

                token_hash,

                expira_en

            )

            VALUES (

                $1,

                $2,

                $3

            )

            RETURNING
                id_refresh_token,
                id_sesion,
                creado_en,
                expira_en
            `,

            [

                idSesion,

                tokenHash,

                expiraEn

            ]

        );

    return resultado.rows[0];

}


// ======================================================
// 5. IDENTIFICAR PROPIETARIO DE REFRESH TOKEN
//
// Esta consulta no adquiere bloqueos.
//
// Permite conocer el usuario antes de adquirir
// los bloqueos en el orden establecido.
// ======================================================

async function buscarPropietarioPorHash(
    client,
    tokenHash
) {

    const resultado =
        await client.query(

            `
            SELECT

                rt.id_refresh_token,

                rt.id_sesion,

                su.id_usuario

            FROM public.refresh_token rt

            INNER JOIN public.sesion_usuario su

                ON su.id_sesion = rt.id_sesion

            WHERE rt.token_hash = $1
            `,

            [tokenHash]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 6. BLOQUEAR SESION
// ======================================================

async function bloquearSesion(
    client,
    idSesion,
    idUsuario
) {

    const resultado =
        await client.query(

            `
            SELECT

                *,

                (

                    expira_en <= clock_timestamp()

                    OR

                    expira_absoluta_en <= clock_timestamp()

                ) AS expirada

            FROM public.sesion_usuario

            WHERE id_sesion = $1

            AND id_usuario = $2

            FOR UPDATE
            `,

            [

                idSesion,

                idUsuario

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 7. BLOQUEAR REFRESH TOKEN
//
// No se excluyen los tokens utilizados o revocados,
// ya que necesitamos detectar su reutilizacion.
// ======================================================

async function bloquearRefreshToken(
    client,
    tokenHash,
    idSesion
) {

    const resultado =
        await client.query(

            `
            SELECT

                *,

                (

                    expira_en <= clock_timestamp()

                ) AS expirado

            FROM public.refresh_token

            WHERE token_hash = $1

            AND id_sesion = $2

            FOR UPDATE
            `,

            [

                tokenHash,

                idSesion

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 8. MARCAR REFRESH TOKEN COMO UTILIZADO
// ======================================================

async function marcarRefreshTokenUtilizado(
    client,
    idRefreshToken,
    idSesion
) {

    const resultado =
        await client.query(

            `
            UPDATE public.refresh_token

            SET utilizado_en = clock_timestamp()

            WHERE id_refresh_token = $1

            AND id_sesion = $2

            AND utilizado_en IS NULL

            AND revocado_en IS NULL

            AND expira_en > clock_timestamp()

            RETURNING
                id_refresh_token,
                utilizado_en
            `,

            [

                idRefreshToken,

                idSesion

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 9. ASOCIAR REFRESH TOKEN DE REEMPLAZO
//
// Se exige que ambos tokens pertenezcan
// a la misma sesion.
// ======================================================

async function asociarRefreshTokenReemplazo(
    client,
    {

        idSesion,

        idRefreshTokenAnterior,

        idRefreshTokenNuevo

    }
) {

    const resultado =
        await client.query(

            `
            UPDATE public.refresh_token anterior

            SET reemplazado_por = nuevo.id_refresh_token

            FROM public.refresh_token nuevo

            WHERE anterior.id_refresh_token = $1

            AND nuevo.id_refresh_token = $2

            AND anterior.id_sesion = $3

            AND nuevo.id_sesion = anterior.id_sesion

            AND anterior.id_refresh_token <>
                nuevo.id_refresh_token

            AND anterior.utilizado_en IS NOT NULL

            AND anterior.reemplazado_por IS NULL

            AND anterior.revocado_en IS NULL

            AND nuevo.utilizado_en IS NULL

            AND nuevo.revocado_en IS NULL

            RETURNING
                anterior.id_refresh_token,
                anterior.reemplazado_por
            `,

            [

                idRefreshTokenAnterior,

                idRefreshTokenNuevo,

                idSesion

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 10. ACTUALIZAR VIGENCIA DE SESION
//
// La nueva expiracion nunca puede superar
// la fecha de expiracion absoluta.
// ======================================================

async function actualizarVigenciaSesion(
    client,
    idSesion,
    idleMilliseconds
) {

    const resultado =
        await client.query(

            `
            UPDATE public.sesion_usuario

            SET

                ultimo_uso_en = clock_timestamp(),

                expira_en = LEAST(

                    clock_timestamp() +

                        ($2::bigint * INTERVAL '1 millisecond'),

                    expira_absoluta_en

                )

            WHERE id_sesion = $1

            AND revocado_en IS NULL

            AND expira_en > clock_timestamp()

            AND expira_absoluta_en > clock_timestamp()

            RETURNING *
            `,

            [

                idSesion,

                idleMilliseconds

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// 11. REVOCAR REFRESH TOKENS DE UNA SESION
// ======================================================

async function revocarRefreshTokensSesion(
    client,
    idSesion
) {

    const resultado =
        await client.query(

            `
            UPDATE public.refresh_token

            SET revocado_en = clock_timestamp()

            WHERE id_sesion = $1

            AND revocado_en IS NULL
            `,

            [idSesion]

        );

    return resultado.rowCount;

}

// ======================================================
// DESACTIVAR DISPOSITIVOS ASOCIADOS A UNA SESION
// AUTH-M09.3.5
//
// Debe ejecutarse dentro de la misma transaccion
// que revoca la sesion.
// ======================================================

async function desactivarDispositivosSesion(
    client,
    idSesion
) {

    const resultado =
        await client.query(

            `
            UPDATE public.token_dispositivo

            SET

                activo = FALSE,

                actualizado_en = clock_timestamp()

            WHERE id_sesion = $1

            AND activo = TRUE
            `,

            [idSesion]

        );

    return resultado.rowCount;

}
// ======================================================
// 12. REVOCAR SESION INDIVIDUAL
//
// Debe ejecutarse dentro de una transaccion y
// respetando el orden de bloqueo establecido.
// ======================================================

async function revocarSesion(
    client,
    {

        idSesion,

        motivo

    }
) {

    const resultado =
        await client.query(

            `
            UPDATE public.sesion_usuario

            SET

                revocado_en = clock_timestamp(),

                motivo_revocacion = $2

            WHERE id_sesion = $1

            AND revocado_en IS NULL

            RETURNING
                id_sesion,
                id_usuario,
                revocado_en,
                motivo_revocacion
            `,

            [

                idSesion,

                motivo

            ]

        );


   await revocarRefreshTokensSesion(

    client,

    idSesion

);


// Desactivar exclusivamente los dispositivos
// asociados a la sesion que se esta revocando.

await desactivarDispositivosSesion(

    client,

    idSesion

);


return resultado.rows[0] || null;

}


// ======================================================
// 13. REVOCAR TODAS LAS SESIONES DE UN USUARIO
//
// Utilizado para:
//
// - Recuperacion de contrasena.
// - Cambio de contrasena.
// - Bloqueo administrativo.
//
// Debe ejecutarse dentro de la misma transaccion
// que modifica el estado o la contrasena del usuario.
// ======================================================

async function revocarSesionesUsuario(
    client,
    {

        idUsuario,

        motivo

    }
) {

    const resultado =
        await client.query(

            `
            UPDATE public.sesion_usuario

            SET

                revocado_en = clock_timestamp(),

                motivo_revocacion = $2

            WHERE id_usuario = $1

            AND revocado_en IS NULL

            RETURNING id_sesion
            `,

            [

                idUsuario,

                motivo

            ]

        );


    await client.query(

    `
    UPDATE public.refresh_token rt

    SET revocado_en = clock_timestamp()

    FROM public.sesion_usuario su

    WHERE rt.id_sesion = su.id_sesion

    AND su.id_usuario = $1

    AND rt.revocado_en IS NULL
    `,

    [idUsuario]

);


// ======================================================
// DESACTIVAR TODOS LOS DISPOSITIVOS DEL USUARIO
// ======================================================

await client.query(

    `
    UPDATE public.token_dispositivo

    SET

        activo = FALSE,

        actualizado_en = clock_timestamp()

    WHERE id_usuario = $1

    AND activo = TRUE
    `,

    [idUsuario]

);


return resultado.rowCount;

}


// ======================================================
// 14. CONSULTAR ESTADO DE USUARIO Y SESION
//
// Permite verificar ambos elementos mediante
// una sola consulta desde el middleware.
// ======================================================

async function consultarEstadoAutenticacion(
    idUsuario,
    idSesion
) {

    const resultado =
        await pool.query(

            `
            SELECT

                u.id_usuario,

                u.rol,

                u.estado_cuenta,

                s.id_sesion,

                s.revocado_en,

                s.expira_en,

                s.expira_absoluta_en,

                (

                    s.id_sesion IS NOT NULL

                    AND s.revocado_en IS NULL

                    AND s.expira_en > clock_timestamp()

                    AND s.expira_absoluta_en >
                        clock_timestamp()

                ) AS sesion_vigente

            FROM public.usuario u

            LEFT JOIN public.sesion_usuario s

                ON s.id_usuario = u.id_usuario

                AND s.id_sesion = $2

            WHERE u.id_usuario = $1
            `,

            [

                idUsuario,

                idSesion

            ]

        );

    return resultado.rows[0] || null;

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    ejecutarTransaccion,

    bloquearUsuario,

    crearSesion,

    crearRefreshToken,

    buscarPropietarioPorHash,

    bloquearSesion,

    bloquearRefreshToken,

    marcarRefreshTokenUtilizado,

    asociarRefreshTokenReemplazo,

    actualizarVigenciaSesion,

    revocarRefreshTokensSesion,

    revocarSesion,

    revocarSesionesUsuario,

    consultarEstadoAutenticacion

};
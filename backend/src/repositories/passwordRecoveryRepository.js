const pool = require('../config/db');
const sessionRepository =
    require('./sessionRepository');

// ======================================================
// REPOSITORIO DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================


// ======================================================
// 1. EJECUTAR OPERACION TRANSACCIONAL
// ======================================================

async function ejecutarTransaccion(operacion) {

    const client = await pool.connect();

    try {

        await client.query('BEGIN');

        const resultado = await operacion(client);

        await client.query('COMMIT');

        return resultado;

    }

    catch (error) {

        try {

            await client.query('ROLLBACK');

        }

        catch (rollbackError) {

            console.error(
                'ERROR AL REVERTIR TRANSACCION DE RECUPERACION:',
                rollbackError.code || 'ERROR_ROLLBACK'
            );

        }

        throw error;

    }

    finally {

        client.release();

    }

}


// ======================================================
// 2. BLOQUEAR IDENTIFICADORES DE SOLICITUD
//
// Los bloqueos se adquieren siempre en el mismo orden
// para reducir el riesgo de interbloqueos.
// Se liberan automaticamente al finalizar la transaccion.
// ======================================================

async function bloquearIdentificadores(
    client,
    identificadorCorreo,
    identificadorIp
) {

    const resultado = await client.query(

        `
        SELECT DISTINCT
            hashtextextended(valor, 0) AS clave

        FROM unnest($1::text[]) AS datos(valor)

        ORDER BY clave
        `,

        [[
            `password-recovery:correo:${identificadorCorreo}`,
            `password-recovery:ip:${identificadorIp}`,
        ]]

    );


    for (const fila of resultado.rows) {

        await client.query(

            `
            SELECT pg_advisory_xact_lock($1::bigint)
            `,

            [fila.clave]

        );

    }

}


// ======================================================
// 3. CONSULTAR SOLICITUDES ADMITIDAS POR CORREO
// ======================================================

async function consultarSolicitudesCorreo(
    client,
    identificadorCorreo,
    windowMinutes,
    cooldownSeconds
) {

    const resultado = await client.query(

        `
        WITH referencia_temporal AS (

            SELECT clock_timestamp() AS ahora

        )

        SELECT

            COUNT(*)::integer AS cantidad,

            MAX(creado_en) AS ultima_solicitud,

            COALESCE(

                MAX(creado_en) >

                    (

                        SELECT ahora

                        FROM referencia_temporal

                    )

                    - ($3::integer * INTERVAL '1 second'),

                FALSE

            ) AS dentro_del_intervalo

        FROM public.solicitud_recuperacion_contrasena

        WHERE identificador_correo = $1

          AND resultado = 'ADMITIDA'

          AND creado_en >

              (

                  SELECT ahora

                  FROM referencia_temporal

              )

              - ($2::integer * INTERVAL '1 minute')
        `,

        [

            identificadorCorreo,

            windowMinutes,

            cooldownSeconds,

        ]

    );


    return resultado.rows[0];

}
// ======================================================
// 4. CONSULTAR SOLICITUDES RECIENTES POR IP
// ======================================================

async function consultarSolicitudesIp(
    client,
    identificadorIp,
    windowMinutes
) {

    const resultado = await client.query(

        `
        SELECT COUNT(*)::integer AS cantidad

        FROM public.solicitud_recuperacion_contrasena

        WHERE identificador_ip = $1

          AND creado_en >
              clock_timestamp()
              - ($2::integer * INTERVAL '1 minute')
        `,

        [
            identificadorIp,
            windowMinutes,
        ]

    );


    return resultado.rows[0];

}


// ======================================================
// 5. REGISTRAR RESULTADO DE SOLICITUD
//
// Se registra independientemente de que exista
// una cuenta asociada al correo.
// ======================================================

async function registrarSolicitud(
    client,
    identificadorCorreo,
    identificadorIp,
    resultado
) {

    await client.query(

        `
        INSERT INTO public.solicitud_recuperacion_contrasena
        (

            identificador_correo,

            identificador_ip,

            resultado,

            creado_en

        )

        VALUES (

            $1,

            $2,

            $3,

            clock_timestamp()

        )
        `,

        [

            identificadorCorreo,

            identificadorIp,

            resultado,

        ]

    );

}
// ======================================================
// 6. LIMPIAR SOLICITUDES ANTIGUAS
// ======================================================

async function limpiarSolicitudesAntiguas(
    retentionHours
) {

    const resultado = await pool.query(

        `
        DELETE FROM public.solicitud_recuperacion_contrasena

        WHERE creado_en <
            clock_timestamp()
            - ($1::integer * INTERVAL '1 hour')
        `,

        [retentionHours]

    );

    return resultado.rowCount;

}


// ======================================================
// 7. BUSCAR Y BLOQUEAR USUARIO POR CORREO
// ======================================================

async function bloquearUsuarioPorCorreo(
    client,
    email
) {

    const resultado = await client.query(

        `
        SELECT

            id_usuario,

            email,

            estado_cuenta

        FROM public.usuario

        WHERE email = $1

        FOR UPDATE
        `,

        [email]

    );


    return resultado.rows[0] || null;

}


// ======================================================
// 8. BLOQUEAR USUARIO POR IDENTIFICADOR
// ======================================================

async function bloquearUsuarioPorId(
    client,
    idUsuario
) {

    const resultado = await client.query(

        `
        SELECT

            id_usuario,

            estado_cuenta

        FROM public.usuario

        WHERE id_usuario = $1

        FOR UPDATE
        `,

        [idUsuario]

    );


    return resultado.rows[0] || null;

}


// ======================================================
// 9. INVALIDAR TOKENS PENDIENTES DE UN USUARIO
//
// Incluye tokens expirados que todavia no fueron
// utilizados ni invalidados.
// ======================================================

async function invalidarTokensPendientes(
    client,
    idUsuario,
    motivo
) {

    const resultado = await client.query(

        `
        UPDATE public.token_recuperacion_contrasena

        SET

            invalidado_en = clock_timestamp(),

            motivo_invalidacion = $2

        WHERE id_usuario = $1

          AND usado_en IS NULL

          AND invalidado_en IS NULL
        `,

        [
            idUsuario,
            motivo,
        ]

    );


    return resultado.rowCount;

}


// ======================================================
// 10. CREAR TOKEN DE RECUPERACION
// ======================================================

async function crearToken(
    client,
    idUsuario,
    tokenHash,
    tokenMinutes
) {

    const resultado = await client.query(

        `
        INSERT INTO public.token_recuperacion_contrasena
        (
            id_usuario,
            token_hash,
            creado_en,
            expira_en
        )

        SELECT

            $1,

            $2,

            fecha,

            fecha + ($3::integer * INTERVAL '1 minute')

        FROM (
            SELECT clock_timestamp() AS fecha
        ) AS tiempo

        RETURNING

            id_token,

            creado_en,

            expira_en
        `,

        [
            idUsuario,
            tokenHash,
            tokenMinutes,
        ]

    );


    return resultado.rows[0];

}


// ======================================================
// 11. INVALIDAR TOKEN INDIVIDUAL
//
// Permite invalidar exclusivamente el token asociado
// a un envio fallido, sin afectar uno mas reciente.
// ======================================================

async function invalidarTokenIndividual(
    client,
    idToken,
    motivo
) {

    const resultado = await client.query(

        `
        UPDATE public.token_recuperacion_contrasena

        SET

            invalidado_en = clock_timestamp(),

            motivo_invalidacion = $2

        WHERE id_token = $1

          AND usado_en IS NULL

          AND invalidado_en IS NULL
        `,

        [
            idToken,
            motivo,
        ]

    );


    return resultado.rowCount;

}


// ======================================================
// 12. IDENTIFICAR USUARIO ASOCIADO A UN TOKEN
//
// Esta primera consulta no bloquea el token.
// El bloqueo del usuario debe adquirirse antes
// de bloquear el token durante el restablecimiento.
// ======================================================

async function buscarUsuarioPorToken(
    client,
    tokenHash
) {

    const resultado = await client.query(

        `
        SELECT id_usuario

        FROM public.token_recuperacion_contrasena

        WHERE token_hash = $1
        `,

        [tokenHash]

    );


    return resultado.rows[0] || null;

}


// ======================================================
// 13. BUSCAR Y BLOQUEAR TOKEN VIGENTE
// ======================================================

async function bloquearTokenVigente(
    client,
    tokenHash,
    idUsuario
) {

    const resultado = await client.query(

        `
        SELECT

            id_token,

            id_usuario,

            expira_en

        FROM public.token_recuperacion_contrasena

        WHERE token_hash = $1

          AND id_usuario = $2

          AND usado_en IS NULL

          AND invalidado_en IS NULL

          AND expira_en > clock_timestamp()

        FOR UPDATE
        `,

        [
            tokenHash,
            idUsuario,
        ]

    );


    return resultado.rows[0] || null;

}


// ======================================================
// 14. ACTUALIZAR CONTRASENA Y REVOCAR SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

async function actualizarPassword(
    client,
    idUsuario,
    passwordHash
) {

    // 1. Actualizar contraseña.

    const resultado = await client.query(

        `
        UPDATE public.usuario

        SET

            password_hash = $2,

            actualizado_en = clock_timestamp()

        WHERE id_usuario = $1
        `,

        [
            idUsuario,
            passwordHash,
        ]

    );


    // 2. Revocar todas las sesiones existentes.

    if (resultado.rowCount > 0) {

        await sessionRepository.revocarSesionesUsuario(

            client,

            {

                idUsuario,

                motivo: 'RECUPERACION_PASSWORD'

            }

        );

    }


    // 3. Conservar el contrato original.

    return resultado.rowCount;

}

// ======================================================
// 15. MARCAR TOKEN COMO UTILIZADO
// ======================================================

async function marcarTokenUtilizado(
    client,
    idToken
) {

    const resultado = await client.query(

        `
        UPDATE public.token_recuperacion_contrasena

        SET usado_en = clock_timestamp()

        WHERE id_token = $1

          AND usado_en IS NULL

          AND invalidado_en IS NULL

          AND expira_en > clock_timestamp()
        `,

        [idToken]

    );


    return resultado.rowCount;

}

// ======================================================
// 16. CONSULTAR VALIDEZ DEL TOKEN DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
//
// Consulta de solo lectura.
// No consume, invalida ni modifica el token.
// ======================================================

async function consultarTokenVigente(tokenHash) {

    const resultado = await pool.query(

        `
        SELECT EXISTS (

            SELECT 1

            FROM public.token_recuperacion_contrasena t

            INNER JOIN public.usuario u

                ON u.id_usuario = t.id_usuario

            WHERE t.token_hash = $1

              AND t.usado_en IS NULL

              AND t.invalidado_en IS NULL

              AND t.expira_en > clock_timestamp()

              AND u.estado_cuenta = 'ACTIVA'

        ) AS valido
        `,

        [tokenHash]

    );


    return resultado.rows[0]?.valido === true;

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    ejecutarTransaccion,

    bloquearIdentificadores,

    consultarSolicitudesCorreo,

    consultarSolicitudesIp,

    registrarSolicitud,

    limpiarSolicitudesAntiguas,

    bloquearUsuarioPorCorreo,

    bloquearUsuarioPorId,

    invalidarTokensPendientes,

    crearToken,

    invalidarTokenIndividual,

    buscarUsuarioPorToken,

    bloquearTokenVigente,

    actualizarPassword,

    marcarTokenUtilizado,
    consultarTokenVigente,

};
const {
    esRefreshTokenValido
} = require('../utils/sessionTokens');


// ======================================================
// CONFIGURACION DE SESIONES WEB
// AUTH-W02
// ======================================================

const COOKIE_REFRESH_WEB =
    'voluntariado_web_refresh';

const COOKIE_PATH =
    '/api/auth/web';


// ======================================================
// 1. ORIGENES WEB AUTORIZADOS
// ======================================================

function obtenerOrigenesWebPermitidos() {

    const configuracion =
        process.env.CORS_ORIGINS ||
        'http://localhost:5173';

    return configuracion

        .split(',')

        .map(origen => origen.trim())

        .filter(Boolean);

}


// ======================================================
// 2. CONFIGURACION DE SEGURIDAD DE LA COOKIE
// ======================================================

function obtenerOpcionesCookieWeb() {

    return {

        httpOnly: true,

        secure:
            process.env.NODE_ENV === 'production' ||
            process.env.WEB_COOKIE_SECURE === 'true',

        sameSite: 'strict',

        path: COOKIE_PATH

    };

}


// ======================================================
// 3. ESTABLECER COOKIE DE RENOVACION
// ======================================================

function establecerCookieRefreshWeb(
    res,
    refreshToken,
    expiraEn
) {

    if (!esRefreshTokenValido(refreshToken)) {

        throw new Error(
            'Refresh Token web invalido'
        );

    }

    const expiracion =
        new Date(expiraEn);

    if (
        !Number.isFinite(expiracion.getTime()) ||
        expiracion.getTime() <= Date.now()
    ) {

        throw new Error(
            'Expiracion de sesion web invalida'
        );

    }

    res.cookie(

        COOKIE_REFRESH_WEB,

        refreshToken,

        {

            ...obtenerOpcionesCookieWeb(),

            expires: expiracion

        }

    );

}


// ======================================================
// 4. ELIMINAR COOKIE DE RENOVACION
// ======================================================

function eliminarCookieRefreshWeb(res) {

    res.clearCookie(

        COOKIE_REFRESH_WEB,

        obtenerOpcionesCookieWeb()

    );

}


// ======================================================
// 5. OBTENER REFRESH TOKEN DESDE COOKIE
//
// No utiliza valores recibidos en el cuerpo de la
// solicitud ni parametros de consulta.
// ======================================================

function obtenerRefreshTokenWeb(req) {

    const encabezado =
        req.headers?.cookie;

    if (
        typeof encabezado !== 'string' ||
        encabezado.length === 0
    ) {

        return null;

    }

    const coincidencias = [];

    for (
        const segmento of encabezado.split(';')
    ) {

        const separador =
            segmento.indexOf('=');

        if (separador < 0) {

            continue;

        }

        const nombre =
            segmento
                .slice(0, separador)
                .trim();

        if (
            nombre !== COOKIE_REFRESH_WEB
        ) {

            continue;

        }

        const valor =
            segmento
                .slice(separador + 1)
                .trim();

        coincidencias.push(valor);

    }


    // Rechazar cookies duplicadas o ambiguas.

    if (coincidencias.length !== 1) {

        return null;

    }

    const token =
        coincidencias[0];

    return esRefreshTokenValido(token)

        ? token

        : null;

}


// ======================================================
// 6. RESPUESTA PUBLICA DE SESION WEB
//
// El Refresh Token nunca debe incluirse en el JSON.
// ======================================================

function obtenerRespuestaSesionWeb(resultado) {

    return {

        token:
            resultado.token,

        tokenType:
            resultado.tokenType,

        expiresIn:
            resultado.expiresIn,

        sesion:
            resultado.sesion,

        user:
            resultado.user

    };

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    COOKIE_REFRESH_WEB,

    COOKIE_PATH,

    obtenerOrigenesWebPermitidos,

    obtenerOpcionesCookieWeb,

    establecerCookieRefreshWeb,

    eliminarCookieRefreshWeb,

    obtenerRefreshTokenWeb,

    obtenerRespuestaSesionWeb

};
// ======================================================
// CONFIGURACION DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. CONSTANTES
// ======================================================

const SEGUNDOS_POR_MINUTO = 60;

const MILISEGUNDOS_POR_DIA =
    24 * 60 * 60 * 1000;

const ALGORITMO_JWT = 'HS256';

const REFRESH_TOKEN_BYTES = 32;


// ======================================================
// 2. OBTENER ENTERO POSITIVO
// ======================================================

function obtenerEnteroPositivo(
    nombre,
    valorPredeterminado,
    maximo
) {

    const valor = process.env[nombre];

    if (
        valor === undefined ||
        valor.trim() === ''
    ) {

        return valorPredeterminado;

    }

    const numero = Number(valor);

    if (
        !Number.isSafeInteger(numero) ||
        numero <= 0 ||
        numero > maximo
    ) {

        throw new Error(
            `Configuracion invalida: ${nombre}`
        );

    }

    return numero;

}


// ======================================================
// 3. OBTENER TEXTO DE CONFIGURACION
// ======================================================

function obtenerTexto(
    nombre,
    valorPredeterminado
) {

    const valor =
        process.env[nombre] ??
        valorPredeterminado;

    if (
        typeof valor !== 'string' ||
        valor.trim() === '' ||
        valor.length > 255
    ) {

        throw new Error(
            `Configuracion invalida: ${nombre}`
        );

    }

    return valor.trim();

}


// ======================================================
// 4. OBTENER SECRETO JWT
// ======================================================

function obtenerSecretoJwt() {

    const secreto =
        process.env.JWT_SECRET;

    if (
        typeof secreto !== 'string' ||
        secreto.trim() === '' ||
        Buffer.byteLength(secreto, 'utf8') < 32
    ) {

        throw new Error(
            'JWT_SECRET debe contener al menos 32 bytes'
        );

    }

    return secreto;

}


// ======================================================
// 5. OBTENER CONFIGURACION DE SESIONES
// ======================================================

function obtenerConfiguracionSesiones() {

    const accessTokenMinutes =
        obtenerEnteroPositivo(
            'SESSION_ACCESS_TOKEN_MINUTES',
            15,
            60
        );

    const idleDays =
        obtenerEnteroPositivo(
            'SESSION_IDLE_DAYS',
            30,
            365
        );

    const absoluteDays =
        obtenerEnteroPositivo(
            'SESSION_ABSOLUTE_DAYS',
            90,
            365
        );


    // La expiracion por inactividad nunca puede
    // superar la duracion absoluta.

    if (idleDays > absoluteDays) {

        throw new Error(
            'SESSION_IDLE_DAYS no puede superar SESSION_ABSOLUTE_DAYS'
        );

    }


    const issuer =
        obtenerTexto(
            'SESSION_JWT_ISSUER',
            'voluntariado-geolocalizado'
        );

    const audience =
        obtenerTexto(
            'SESSION_JWT_AUDIENCE',
            'voluntariado-geolocalizado-api'
        );


    return Object.freeze({

        accessTokenMinutes,

        accessTokenSeconds:
            accessTokenMinutes *
            SEGUNDOS_POR_MINUTO,

        idleDays,

        idleMilliseconds:
            idleDays *
            MILISEGUNDOS_POR_DIA,

        absoluteDays,

        absoluteMilliseconds:
            absoluteDays *
            MILISEGUNDOS_POR_DIA,

        refreshTokenBytes:
            REFRESH_TOKEN_BYTES,

        jwtAlgorithm:
            ALGORITMO_JWT,

        jwtIssuer:
            issuer,

        jwtAudience:
            audience

    });

}




// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    obtenerConfiguracionSesiones,

    obtenerSecretoJwt,

};
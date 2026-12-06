// ======================================================
// CONFIGURACION DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

function obtenerEnteroPositivo(
    nombre,
    valorPredeterminado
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
        numero <= 0
    ) {

        throw new Error(
            `Configuracion invalida: ${nombre}`
        );

    }

    return numero;

}


// ======================================================
// CLAVE PRIVADA PARA IDENTIFICADORES HMAC
// ======================================================

function obtenerClaveHmac() {

    const secreto =
        process.env.PASSWORD_RECOVERY_HMAC_SECRET;

    if (
        typeof secreto !== 'string' ||
        !/^[0-9a-fA-F]{64}$/.test(secreto)
    ) {

        throw new Error(
            'PASSWORD_RECOVERY_HMAC_SECRET debe contener 64 caracteres hexadecimales'
        );

    }

    return Buffer.from(secreto, 'hex');

}


// ======================================================
// POLITICA DE SEGURIDAD
// ======================================================

const config = {

    tokenMinutes: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_TOKEN_MINUTES',

        15

    ),

    cooldownSeconds: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_COOLDOWN_SECONDS',

        60

    ),

    windowMinutes: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_WINDOW_MINUTES',

        15

    ),

    maxEmailRequests: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_MAX_EMAIL_REQUESTS',

        3

    ),

    maxIpRequests: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_MAX_IP_REQUESTS',

        10

    ),

    retentionHours: obtenerEnteroPositivo(

        'PASSWORD_RECOVERY_RETENTION_HOURS',

        24

    ),

    obtenerClaveHmac,

};


if (
    config.cooldownSeconds >
    config.windowMinutes * 60
) {

    throw new Error(
        'El intervalo entre solicitudes supera la ventana de limitacion'
    );

}


if (
    config.retentionHours * 60 <
    config.windowMinutes
) {

    throw new Error(
        'La retencion de solicitudes es inferior a la ventana de limitacion'
    );

}


module.exports = Object.freeze(config);
const crypto = require('crypto');

const net = require('net');

const config =
    require('../config/passwordRecovery');


// ======================================================
// VALIDACION DE CORREO ELECTRONICO
// ======================================================

const EMAIL_REGEX =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function normalizarCorreo(email) {

    if (typeof email !== 'string') {

        return null;

    }

    const normalizado = email.trim();

    if (
        normalizado.length === 0 ||
        normalizado.length > 255 ||
        !EMAIL_REGEX.test(normalizado)
    ) {

        return null;

    }

    return normalizado;

}


// ======================================================
// NORMALIZACION DE DIRECCION IP
// ======================================================

function normalizarIp(ip) {

    if (typeof ip !== 'string') {

        return null;

    }


    let normalizada =
        ip.trim().toLowerCase();


    const version =
        net.isIP(normalizada);


    if (!version) {

        return null;

    }


    // IPv4 convencional.

    if (version === 4) {

        return normalizada;

    }


    // Canonicalizar IPv6.

    try {

        normalizada = new URL(

            `http://[${normalizada}]/`

        ).hostname.slice(1, -1);

    }

    catch {

        return null;

    }


    // ==============================================
    // IPV4 MAPEADA EN IPV6
    //
    // URL canonicaliza representaciones equivalentes
    // al formato hexadecimal.
    //
    // Ejemplo:
    //
    // ::ffff:c0a8:10a
    //     -> 192.168.1.10
    // ==============================================

    const ipv4Mapeada = normalizada.match(

        /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/

    );


    if (ipv4Mapeada) {

        const parteAlta =
            parseInt(ipv4Mapeada[1], 16);

        const parteBaja =
            parseInt(ipv4Mapeada[2], 16);


        return [

            (parteAlta >> 8) & 255,

            parteAlta & 255,

            (parteBaja >> 8) & 255,

            parteBaja & 255,

        ].join('.');

    }


    return normalizada;

}

// ======================================================
// OBTENER PREFIJO IPV6 PARA LIMITACION
//
// Se agrupan las direcciones IPv6 por prefijo /64.
// Esto evita que las variaciones de la parte de host
// generen identificadores independientes.
// ======================================================

function obtenerPrefijoIpv6(ip) {

    const partes =
        ip.split('::');


    let segmentos;


    if (partes.length === 1) {

        segmentos =
            ip.split(':');

    }

    else {

        const izquierda =

            partes[0]

                ? partes[0].split(':')

                : [];


        const derecha =

            partes[1]

                ? partes[1].split(':')

                : [];


        const faltantes =

            8 -

            izquierda.length -

            derecha.length;


        segmentos = [

            ...izquierda,

            ...Array(faltantes).fill('0'),

            ...derecha,

        ];

    }


    if (segmentos.length !== 8) {

        throw new Error(
            'Direccion IPv6 invalida'
        );

    }


    const prefijo = segmentos

        .slice(0, 4)

        .map(

            segmento =>

                segmento.padStart(4, '0')

        )

        .join(':');


    return `${prefijo}::/64`;

}
// ======================================================
// IDENTIFICADORES PRIVADOS HMAC-SHA256
// ======================================================

function generarIdentificador(
    tipo,
    valor
) {

    return crypto

        .createHmac(

            'sha256',

            config.obtenerClaveHmac()

        )

        .update(`${tipo}:${valor}`)

        .digest('hex');

}


function identificarCorreo(email) {

    const normalizado =
        normalizarCorreo(email);

    if (!normalizado) {

        throw new Error(
            'Correo invalido'
        );

    }

    return generarIdentificador(

        'correo',

        normalizado.toLowerCase()

    );

}


function identificarIp(ip) {

    const normalizada =
        normalizarIp(ip);


    if (!normalizada) {

        throw new Error(
            'Direccion IP invalida'
        );

    }


    const version =
        net.isIP(normalizada);


    // Para IPv4 se conserva la dirección individual.
    // Para IPv6 se utiliza el prefijo /64.

    const identidad =

        version === 6

            ? obtenerPrefijoIpv6(normalizada)

            : normalizada;


    return generarIdentificador(

        'ip',

        identidad

    );

}


// ======================================================
// GENERACION DE TOKEN DE RECUPERACION
// ======================================================

function generarToken() {

    return crypto

        .randomBytes(32)

        .toString('hex');

}


// ======================================================
// HASH DEL TOKEN
// ======================================================

function hashearToken(token) {

    return crypto

        .createHash('sha256')

        .update(token)

        .digest('hex');

}


// ======================================================
// VALIDAR FORMATO DEL TOKEN
// ======================================================

function validarToken(token) {

    return (

        typeof token === 'string' &&

        /^[0-9a-f]{64}$/.test(token)

    );

}


module.exports = {

    normalizarCorreo,

    normalizarIp,

    identificarCorreo,

    identificarIp,

    generarToken,

    hashearToken,

    validarToken,

};
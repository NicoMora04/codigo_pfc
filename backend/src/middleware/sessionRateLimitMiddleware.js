const {

    crearRateLimit

} = require('./rateLimitMiddleware');


// ======================================================
// LIMITACION DE SOLICITUDES DE SESION
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. IDENTIFICAR ORIGEN DE LA SOLICITUD
// ======================================================

function obtenerIdentificadorIp(req) {

    if (
        typeof req.ip !== 'string' ||
        req.ip.trim() === ''
    ) {

        throw new Error(
            'No fue posible identificar el origen'
        );

    }

    return req.ip.trim();

}


// ======================================================
// 2. LIMITADOR DE RENOVACION
// ======================================================

const limitarRenovacionSesion = crearRateLimit({

    maxSolicitudes: 60,

    ventanaMs: 60000,

    maxIdentificadores: 10000,

    obtenerIdentificador:
        obtenerIdentificadorIp

});


// ======================================================
// 3. LIMITADOR DE CIERRE DE SESION
// ======================================================

const limitarCierreSesion = crearRateLimit({

    maxSolicitudes: 60,

    ventanaMs: 60000,

    maxIdentificadores: 10000,

    obtenerIdentificador:
        obtenerIdentificadorIp

});


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    obtenerIdentificadorIp,

    limitarRenovacionSesion,

    limitarCierreSesion

};
const {

    crearRateLimit,

} = require('./rateLimitMiddleware');


const {

    identificarIp,

} = require('../utils/passwordRecovery');


// ======================================================
// PROTECCION DE VALIDACION DE ENLACES
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

const limitarValidacionRecuperacion = crearRateLimit({

    maxSolicitudes: 60,

    ventanaMs: 60000,

    maxIdentificadores: 10000,


    obtenerIdentificador: req =>

        identificarIp(req.ip),

});


module.exports = limitarValidacionRecuperacion;
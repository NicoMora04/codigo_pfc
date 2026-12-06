const {
    performance,
} = require('node:perf_hooks');


// ======================================================
// LIMITADOR DE SOLICITUDES EN MEMORIA
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

function crearRateLimit({

    maxSolicitudes = 60,

    ventanaMs = 60000,

    maxIdentificadores = 10000,

    obtenerIdentificador,

    ahora = () => performance.now(),

} = {}) {

    // ==================================================
    // VALIDAR CONFIGURACION
    // ==================================================

    if (

        !Number.isSafeInteger(maxSolicitudes) ||

        maxSolicitudes <= 0 ||

        !Number.isSafeInteger(ventanaMs) ||

        ventanaMs <= 0 ||

        !Number.isSafeInteger(maxIdentificadores) ||

        maxIdentificadores <= 0 ||

        typeof obtenerIdentificador !== 'function' ||

        typeof ahora !== 'function'

    ) {

        throw new Error(
            'Configuración inválida del limitador de solicitudes.'
        );

    }


    // ==================================================
    // ALMACENAMIENTO ACOTADO
    // ==================================================

    const solicitudes = new Map();

    let inicioVentana = ahora();


    // ==================================================
    // MIDDLEWARE
    // ==================================================

    return function rateLimitMiddleware(
        req,
        res,
        next
    ) {

        res.set('Cache-Control', 'no-store');


        let identificador;


        try {

            identificador =
                obtenerIdentificador(req);

        }

        catch {

            return res.status(503).json({

                error:
                    'No se pudo procesar la solicitud.',

            });

        }


        if (

            typeof identificador !== 'string' ||

            !identificador

        ) {

            return res.status(503).json({

                error:
                    'No se pudo procesar la solicitud.',

            });

        }


        const tiempoActual = ahora();


        // ==============================================
        // RENOVAR VENTANA
        // ==============================================

        if (

            tiempoActual - inicioVentana >=
                ventanaMs

        ) {

            solicitudes.clear();

            inicioVentana = tiempoActual;

        }


        const segundosRestantes = Math.max(

            1,

            Math.ceil(

                (

                    inicioVentana +

                    ventanaMs -

                    tiempoActual

                ) / 1000

            )

        );


        // ==============================================
        // RESPUESTA DE LIMITACION
        // ==============================================

        const responderLimite = () => {

            res.set(

                'Retry-After',

                String(segundosRestantes)

            );


            return res.status(429).json({

                error:
                    'Demasiadas solicitudes. Intentá nuevamente más tarde.',

            });

        };


        // ==============================================
        // BUSCAR CONTADOR
        // ==============================================

        const cantidad =
            solicitudes.get(identificador) ?? 0;


        // Evitar crecimiento ilimitado de memoria.

        if (

            !solicitudes.has(identificador) &&

            solicitudes.size >= maxIdentificadores

        ) {

            return responderLimite();

        }


        // ==============================================
        // VERIFICAR CUOTA
        // ==============================================

        if (cantidad >= maxSolicitudes) {

            return responderLimite();

        }


        solicitudes.set(

            identificador,

            cantidad + 1

        );


        return next();

    };

}


module.exports = {

    crearRateLimit,

};
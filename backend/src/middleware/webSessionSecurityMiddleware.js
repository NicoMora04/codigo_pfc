const {
    obtenerOrigenesWebPermitidos
} = require('../config/webSession');


// ======================================================
// SEGURIDAD DE ENDPOINTS DE AUTENTICACION WEB
// AUTH-W03
// ======================================================

function verificarSolicitudSesionWeb(
    req,
    res,
    next
) {

    res.set({

        'Cache-Control': 'no-store',

        'Pragma': 'no-cache',

        'Expires': '0'

    });


    // ==================================================
    // 1. VALIDAR ORIGEN
    // ==================================================

    const origen =
        req.get('Origin');

    const origenesPermitidos =
        obtenerOrigenesWebPermitidos();

    if (

        !origen ||

        !origenesPermitidos.includes(origen)

    ) {

        return res.status(403).json({

            codigo:
                'ORIGEN_WEB_NO_PERMITIDO',

            error:
                'El origen de la solicitud no está autorizado'

        });

    }


    // ==================================================
    // 2. VALIDAR CONTENT-TYPE
    // ==================================================

    if (!req.is('application/json')) {

        return res.status(415).json({

            codigo:
                'CONTENIDO_WEB_NO_PERMITIDO',

            error:
                'La solicitud debe utilizar application/json'

        });

    }


    // ==================================================
    // 3. RECHAZAR CREDENCIALES DE RENOVACION
    // RECIBIDAS POR OTROS CANALES
    // ==================================================

    const contieneRefreshToken =

        Object.prototype.hasOwnProperty.call(

            req.body || {},

            'refreshToken'

        );

    if (contieneRefreshToken) {

        return res.status(400).json({

            codigo:
                'REFRESH_TOKEN_WEB_NO_PERMITIDO',

            error:
                'La renovación web debe utilizar la cookie de sesión'

        });

    }


    return next();

}


// ======================================================
// EXPORTACION
// ======================================================

module.exports =
    verificarSolicitudSesionWeb;
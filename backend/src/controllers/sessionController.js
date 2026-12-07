const sessionService =
    require('../services/sessionService');

const {
    SessionError
} = require('../utils/sessionError');


// ======================================================
// CONTROLADOR DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. ENCABEZADOS DE SEGURIDAD
// ======================================================

function aplicarEncabezadosSesion(res) {

    res.set({

        'Cache-Control':
            'no-store',

        'Pragma':
            'no-cache',

        'Expires':
            '0'

    });

}


// ======================================================
// 2. RESPONDER ERROR DE SESION
// ======================================================

function responderErrorSesion(
    res,
    error
) {

    if (error instanceof SessionError) {

        const respuesta = {

            codigo:
                error.codigo,

            error:
                error.message

        };

        if (
            error.codigo === 'CUENTA_BLOQUEADA'
        ) {

            respuesta.motivo_bloqueo =
                error.detalles?.motivo_bloqueo ??
                null;

        }

        return res

            .status(error.statusCode)

            .json(respuesta);

    }


    // No registrar tokens, contraseñas ni cuerpos
    // completos de solicitudes.

    console.error(

        'ERROR INTERNO DEL SISTEMA DE SESIONES:',

        error.code ||
        error.name ||
        'ERROR_DESCONOCIDO'

    );


    return res.status(500).json({

        codigo:
            'ERROR_INTERNO_SESION',

        error:
            'No fue posible procesar la operación de sesión'

    });

}


// ======================================================
// 3. RENOVAR SESION
// ======================================================

exports.refresh = async (req, res) => {

    aplicarEncabezadosSesion(res);

    try {

        const refreshToken =
            req.body?.refreshToken;
            // DIAGNOSTICO TEMPORAL AUTH-01



        const resultado =
            await sessionService.renovarSesion(
                refreshToken
            );


        return res.status(200).json({

            message:
                'Sesión renovada correctamente',

            ...resultado

        });

    }

    catch (error) {

        return responderErrorSesion(

            res,

            error

        );

    }

};


// ======================================================
// 4. CERRAR SESION
// ======================================================

exports.logout = async (req, res) => {

    aplicarEncabezadosSesion(res);

    try {

        const refreshToken =
            req.body?.refreshToken;


        await sessionService.cerrarSesion(
            refreshToken
        );


        return res.status(200).json({

            message:
                'Sesión finalizada correctamente',

            cerrada:
                true

        });

    }

    catch (error) {

        return responderErrorSesion(

            res,

            error

        );

    }

};


// ======================================================
// 5. UTILIDADES COMPARTIDAS
// ======================================================

exports.aplicarEncabezadosSesion =
    aplicarEncabezadosSesion;

exports.responderErrorSesion =
    responderErrorSesion;
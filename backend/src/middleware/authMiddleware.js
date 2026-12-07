const jwt =
    require('jsonwebtoken');

const sessionRepository =
    require('../repositories/sessionRepository');

const {

    verificarAccessToken

} = require('../utils/sessionTokens');


// ======================================================
// MIDDLEWARE DE AUTENTICACION
// AUTH-01 - SISTEMA DEFINITIVO DE SESIONES
// ======================================================


// ======================================================
// 1. RESPUESTA DE ERROR
// ======================================================

function responderError(
    res,
    status,
    codigo,
    mensaje
) {

    return res.status(status).json({

        codigo,

        error: mensaje

    });

}


// ======================================================
// 2. VERIFICAR TOKEN Y SESION
// ======================================================

const verificarToken = async (
    req,
    res,
    next
) => {

    const authHeader =
        req.headers.authorization;


    // ==================================================
    // VALIDAR HEADER AUTHORIZATION
    // ==================================================

    if (!authHeader) {

        return responderError(

            res,
            401,
            'ACCESS_TOKEN_REQUERIDO',
            'Token de autenticación requerido'

        );

    }


    const parts =
        authHeader.split(' ');


    if (

        parts.length !== 2 ||

        parts[0] !== 'Bearer' ||

        !parts[1]

    ) {

        return responderError(

            res,
            401,
            'ACCESS_TOKEN_INVALIDO',
            'Formato de token inválido'

        );

    }


    const token =
        parts[1];

    let decoded;


    // ==================================================
    // VALIDAR FIRMA Y CONTENIDO DEL ACCESS TOKEN
    // ==================================================

    try {

        decoded =
            verificarAccessToken(token);

    }

    catch (error) {

        if (
            error instanceof jwt.TokenExpiredError
        ) {

            return responderError(

                res,
                401,
                'ACCESS_TOKEN_EXPIRADO',
                'Token de acceso expirado'

            );

        }


        if (

            error instanceof jwt.JsonWebTokenError ||

            error instanceof jwt.NotBeforeError

        ) {

            return responderError(

                res,
                401,
                'ACCESS_TOKEN_INVALIDO',
                'Token inválido'

            );

        }


        console.error(

            'ERROR DE CONFIGURACION DE AUTENTICACION:',

            error.code || error.name

        );


        return responderError(

            res,
            500,
            'ERROR_INTERNO_SESION',
            'No fue posible verificar la autenticación'

        );

    }


    // ==================================================
    // VALIDAR ESTADO DEL USUARIO Y SESION
    // ==================================================

    try {

        const estado =
            await sessionRepository
                .consultarEstadoAutenticacion(

                    decoded.id,

                    decoded.sid

                );


        if (!estado) {

            return responderError(

                res,
                401,
                'USUARIO_NO_ENCONTRADO',
                'Usuario no encontrado'

            );

        }


        if (
            estado.estado_cuenta === 'BLOQUEADA'
        ) {

            return responderError(

                res,
                403,
                'CUENTA_BLOQUEADA',
                'La cuenta se encuentra bloqueada'

            );

        }


        if (
            estado.estado_cuenta !== 'ACTIVA'
        ) {

            return responderError(

                res,
                403,
                'CUENTA_NO_ACTIVA',
                'La cuenta no se encuentra activa'

            );

        }


        if (!estado.id_sesion) {

            return responderError(

                res,
                401,
                'SESION_NO_ENCONTRADA',
                'Sesión no encontrada'

            );

        }


        if (estado.revocado_en) {

            return responderError(

                res,
                401,
                'SESION_REVOCADA',
                'La sesión fue finalizada'

            );

        }


        if (estado.sesion_vigente !== true) {

            return responderError(

                res,
                401,
                'SESION_EXPIRADA',
                'La sesión ha expirado'

            );

        }


        // Utilizar siempre el rol vigente en PostgreSQL.

        req.user = {

            ...decoded,

            rol: estado.rol

        };


        return next();

    }

    catch (error) {

        console.error(

            'ERROR AL CONSULTAR ESTADO DE SESION:',

            error.code ||

            error.name ||

            'ERROR_DESCONOCIDO'

        );


        return responderError(

            res,
            503,
            'ERROR_INTERNO_SESION',
            'No fue posible verificar la sesión en este momento'

        );

    }

};


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = verificarToken;
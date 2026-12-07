const sessionService =
    require('../services/sessionService');

const {

    SessionError

} = require('../utils/sessionError');

const {

    aplicarEncabezadosSesion,

    responderErrorSesion

} = require('./sessionController');

const {

    establecerCookieRefreshWeb,

    eliminarCookieRefreshWeb,

    obtenerRefreshTokenWeb,

    obtenerRespuestaSesionWeb

} = require('../config/webSession');


// ======================================================
// CONTROLADOR DE SESIONES WEB
// AUTH-W02.3
// ======================================================


// ======================================================
// 1. ERRORES DEFINITIVOS DE SESION
// ======================================================

const ERRORES_DEFINITIVOS = new Set([

    'REFRESH_TOKEN_INVALIDO',

    'REFRESH_TOKEN_EXPIRADO',

    'REFRESH_TOKEN_REVOCADO',

    'REFRESH_TOKEN_REUTILIZADO',

    'SESION_NO_ENCONTRADA',

    'SESION_EXPIRADA',

    'SESION_REVOCADA',

    'USUARIO_NO_ENCONTRADO',

    'CUENTA_BLOQUEADA',

    'CUENTA_NO_ACTIVA'

]);


// ======================================================
// 2. RENOVAR SESION WEB
// ======================================================

exports.refresh = async (req, res) => {

    aplicarEncabezadosSesion(res);

    let resultado = null;

    try {

        const refreshToken =
            obtenerRefreshTokenWeb(req);


        if (!refreshToken) {

            eliminarCookieRefreshWeb(res);

            throw new SessionError(

                'REFRESH_TOKEN_INVALIDO',

                'No existe una sesión web disponible',

                401

            );

        }


        // Reutilizar rotacion transaccional existente.

        resultado =
            await sessionService.renovarSesion(
                refreshToken
            );


        // El portal solamente admite organizaciones.

        if (
            resultado.user?.rol !== 'ORGANIZACION'
        ) {

            await sessionService.cerrarSesion(
                resultado.refreshToken
            );

            eliminarCookieRefreshWeb(res);

            return res.status(403).json({

                codigo:
                    'ROL_WEB_NO_PERMITIDO',

                error:
                    'El acceso web de gestión está disponible únicamente para organizaciones'

            });

        }


        // Entregar la nueva credencial mediante cookie.

        establecerCookieRefreshWeb(

            res,

            resultado.refreshToken,

            resultado.sesion.expiraEn

        );


        return res.status(200).json({

            message:
                'Sesión renovada correctamente',

            ...obtenerRespuestaSesionWeb(
                resultado
            )

        });

    }

    catch (error) {

        // Si la rotacion ya ocurrio pero no pudo
        // completarse la respuesta, revocar la sesion.

        if (resultado?.refreshToken) {

            try {

                await sessionService.cerrarSesion(
                    resultado.refreshToken
                );

            }

            catch {

                console.error(
                    'No fue posible revocar la sesion web renovada'
                );

            }

            eliminarCookieRefreshWeb(res);

        }

        else if (

            error instanceof SessionError &&

            ERRORES_DEFINITIVOS.has(error.codigo)

        ) {

            eliminarCookieRefreshWeb(res);

        }


        return responderErrorSesion(

            res,

            error

        );

    }

};


// ======================================================
// 3. CERRAR SESION WEB
// ======================================================

exports.logout = async (req, res) => {

    aplicarEncabezadosSesion(res);

    try {

        const refreshToken =
            obtenerRefreshTokenWeb(req);


        // Mantener cierre idempotente.

        if (refreshToken) {

            await sessionService.cerrarSesion(
                refreshToken
            );

        }


        eliminarCookieRefreshWeb(res);


        return res.status(200).json({

            message:
                'Sesión finalizada correctamente',

            cerrada:
                true

        });

    }

    catch (error) {

        // Conservar la cookie ante un fallo interno
        // para permitir reintentar la revocacion.

        return responderErrorSesion(

            res,

            error

        );

    }

};
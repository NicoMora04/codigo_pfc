// ======================================================
// ERRORES DEL SISTEMA DE SESIONES MOVIL
// ======================================================

export const SESSION_STATES = Object.freeze({

    SIN_SESION: 'SIN_SESION',

    RESTAURANDO: 'RESTAURANDO',

    AUTENTICANDO: 'AUTENTICANDO',

    AUTENTICADA: 'AUTENTICADA',

    RENOVANDO: 'RENOVANDO',

    CERRANDO: 'CERRANDO',

    RENOVACION_INCIERTA: 'RENOVACION_INCIERTA',

    ERROR_ALMACENAMIENTO: 'ERROR_ALMACENAMIENTO'

});


// ======================================================
// ERRORES INTERNOS DEL CLIENTE
// ======================================================

export class MobileSessionError extends Error {

    constructor(codigo, mensaje, causa = null) {

        super(mensaje);

        this.name = 'MobileSessionError';

        this.codigo = codigo;


        // Conservar únicamente información
        // técnica no sensible para diagnóstico.

        this.causa = causa

            ? {

                nombre:
                    typeof causa.name === 'string'
                        ? causa.name
                        : null,

                codigo:
                    typeof causa.code === 'string'
                        ? causa.code
                        : null,

                estadoHttp:
                    Number.isInteger(
                        causa.response?.status
                    )
                        ? causa.response.status
                        : null

            }

            : null;

    }

}


// ======================================================
// ERRORES DEFINITIVOS DEL BACKEND
// ======================================================

const ERRORES_DEFINITIVOS = new Set([

    'CUENTA_BLOQUEADA',

    'CUENTA_NO_ACTIVA',

    'REFRESH_TOKEN_INVALIDO',

    'REFRESH_TOKEN_EXPIRADO',

    'REFRESH_TOKEN_REVOCADO',

    'REFRESH_TOKEN_REUTILIZADO',

    'SESION_NO_ENCONTRADA',

    'SESION_EXPIRADA',

    'SESION_REVOCADA',

    'USUARIO_NO_ENCONTRADO'

]);


// ======================================================
// OBTENER CODIGO DEL BACKEND
// ======================================================

export function obtenerCodigoErrorSesion(error) {

    return (

        error?.response?.data?.codigo ||

        error?.codigo ||

        null

    );

}


// ======================================================
// IDENTIFICAR ERRORES DEFINITIVOS
// ======================================================

export function esErrorDefinitivoSesion(error) {

    const estadoHttp = error?.response?.status;

    const codigo = obtenerCodigoErrorSesion(error);


    return (

        [401, 403].includes(estadoHttp) &&

        ERRORES_DEFINITIVOS.has(codigo)

    );

}


// ======================================================
// IDENTIFICAR LIMITACION DE SOLICITUDES
// ======================================================

export function esErrorLimiteSolicitudes(error) {

    return error?.response?.status === 429;

}


// ======================================================
// IDENTIFICAR EXPIRACION DEL ACCESS TOKEN
// ======================================================

export function esAccessTokenExpirado(error) {

    return (

        error?.response?.status === 401 &&

        obtenerCodigoErrorSesion(error) ===
            'ACCESS_TOKEN_EXPIRADO'

    );

}

// ======================================================
// ERRORES GESTIONADOS POR EL SISTEMA DE SESIONES
// ======================================================

const ERRORES_SESION_GESTIONADOS = new Set([

    'SESION_FINALIZADA',

    'SOLICITUD_SESION_OBSOLETA',

    'CIERRE_EN_CURSO',

    'SIN_SESION',

    'RENOVACION_INCIERTA',

    'ERROR_ALMACENAMIENTO'

]);


export function esErrorSesionGestionado(error) {

    return ERRORES_SESION_GESTIONADOS.has(
        error?.codigo
    );

}


// ======================================================
// IDENTIFICAR ERRORES TEMPORALES DE RENOVACION
// ======================================================

export function esRenovacionTemporalmenteLimitada(error) {

    return error?.codigo === 'RENOVACION_LIMITADA';

}
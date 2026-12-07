// ======================================================
// ERRORES DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

class SessionError extends Error {

    constructor(
        codigo,
        mensaje,
        statusCode = 401,
        detalles = null
    ) {

        super(mensaje);

        this.name = 'SessionError';

        this.codigo = codigo;

        this.statusCode = statusCode;

        this.detalles = detalles;

        Error.captureStackTrace?.(
            this,
            SessionError
        );

    }

}


// ======================================================
// CODIGOS DE ERROR
// ======================================================

const SESSION_ERROR_CODES = Object.freeze({

    CREDENCIALES_INVALIDAS:
        'CREDENCIALES_INVALIDAS',

    CUENTA_BLOQUEADA:
        'CUENTA_BLOQUEADA',

    CUENTA_NO_ACTIVA:
        'CUENTA_NO_ACTIVA',

    ACCESS_TOKEN_REQUERIDO:
        'ACCESS_TOKEN_REQUERIDO',

    ACCESS_TOKEN_INVALIDO:
        'ACCESS_TOKEN_INVALIDO',

    ACCESS_TOKEN_EXPIRADO:
        'ACCESS_TOKEN_EXPIRADO',

    REFRESH_TOKEN_INVALIDO:
        'REFRESH_TOKEN_INVALIDO',

    REFRESH_TOKEN_EXPIRADO:
        'REFRESH_TOKEN_EXPIRADO',

    REFRESH_TOKEN_REVOCADO:
        'REFRESH_TOKEN_REVOCADO',

    REFRESH_TOKEN_REUTILIZADO:
        'REFRESH_TOKEN_REUTILIZADO',

    SESION_NO_ENCONTRADA:
        'SESION_NO_ENCONTRADA',

    SESION_EXPIRADA:
        'SESION_EXPIRADA',

    SESION_REVOCADA:
        'SESION_REVOCADA',

    USUARIO_NO_ENCONTRADO:
        'USUARIO_NO_ENCONTRADO',

    ERROR_INTERNO_SESION:
        'ERROR_INTERNO_SESION'

});


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    SessionError,

    SESSION_ERROR_CODES

};
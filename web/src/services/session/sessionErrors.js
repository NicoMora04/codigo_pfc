// ======================================================
// ERRORES DEL SISTEMA DE SESIONES WEB
// AUTH-W04
// ======================================================

export class SessionError extends Error {

    constructor(
        message,
        {
            code = 'ERROR_SESION',
            status = null,
            retryAfter = null,
            incierto = false,
        } = {}
    ) {

        super(message)

        this.name = 'SessionError'

        this.code = code

        this.status = status

        this.retryAfter = retryAfter

        this.incierto = incierto

    }

}


// ======================================================
// ERRORES DEFINITIVOS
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

    'CUENTA_NO_ACTIVA',

    'ROL_WEB_NO_PERMITIDO',

])


// ======================================================
// CLASIFICACION DE ERRORES
// ======================================================

export function esErrorSesionDefinitivo(error) {

    return ERRORES_DEFINITIVOS.has(
        error?.code
    )

}


export function esAccessTokenExpirado(error) {

    return error?.code ===
        'ACCESS_TOKEN_EXPIRADO'

}


export function esErrorSesionIncierto(error) {

    return error?.incierto === true

}


// ======================================================
// INTERPRETAR RETRY-AFTER
// ======================================================

export function interpretarRetryAfter(valor) {

    if (
        typeof valor !== 'string' ||
        !valor.trim()
    ) {

        return null

    }

    const contenido = valor.trim()

    if (/^\d+$/.test(contenido)) {

        const segundos = Number(contenido)

        return Number.isSafeInteger(segundos)

            ? segundos

            : null

    }

    const fecha = Date.parse(contenido)

    if (!Number.isFinite(fecha)) {

        return null

    }

    return Math.max(

        0,

        Math.ceil(
            (fecha - Date.now()) / 1000
        )

    )

}
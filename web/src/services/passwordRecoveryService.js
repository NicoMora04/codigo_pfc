import { apiFetch } from './apiClient.js'


// ======================================================
// CONTRATOS DE RESPUESTA DEL BACKEND
// ======================================================

const MENSAJE_RECUPERACION =

    'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.'

const MENSAJE_RESTABLECIMIENTO =

    'Contraseña actualizada correctamente'

// ======================================================
// SERVICIO WEB DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export class PasswordRecoveryError extends Error {

    constructor(message, {
        status = null,
        code = 'UNKNOWN_ERROR',
        retryAfter = null,
    } = {}) {

        super(message)

        this.name = 'PasswordRecoveryError'

        this.status = status

        this.code = code

        this.retryAfter = retryAfter

    }

}

// ======================================================
// INTERPRETAR TIEMPO DE ESPERA HTTP
// ======================================================

function interpretarRetryAfter(valor) {

    if (

        typeof valor !== 'string' ||

        !valor.trim()

    ) {

        return null

    }

    const contenido = valor.trim()


    // Retry-After expresado en segundos.

    if (/^\d+$/.test(contenido)) {

        const segundos = Number(contenido)

        return Number.isSafeInteger(segundos)

            ? segundos

            : null

    }


    // Retry-After expresado como fecha HTTP.

    const fecha = Date.parse(contenido)

    if (!Number.isFinite(fecha)) {

        return null

    }

    return Math.max(

        0,

        Math.ceil((fecha - Date.now()) / 1000)

    )

}

// ======================================================
// CLIENTE HTTP ESPECIFICO
// ======================================================

async function ejecutarSolicitud(
    path,
    body,
    {
        signal,
        timeoutMs = 15000,
    } = {}
) {

    const controller = new AbortController()

    let tiempoAgotado = false


    const cancelar = () => {

        controller.abort()

    }


    if (signal?.aborted) {

        controller.abort()

    } else {

        signal?.addEventListener(
            'abort',
            cancelar,
            { once: true }
        )

    }


    const timeout = setTimeout(() => {

        tiempoAgotado = true

        controller.abort()

    }, timeoutMs)


    try {

        const response = await apiFetch(path, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
            },

            body: JSON.stringify(body),

            signal: controller.signal,

            cache: 'no-store',

            referrerPolicy: 'no-referrer',

        })


        let data

        try {

            data = await response.json()

        } catch (error) {

            if (controller.signal.aborted) {

                throw error

            }

            data = null

        }


        if (!response.ok) {

            const retryAfter = interpretarRetryAfter(

    response.headers.get('Retry-After')

)
            if (response.status === 429) {

                throw new PasswordRecoveryError(

                    'Demasiadas solicitudes. Intentá nuevamente más tarde.',

                    {
                        status: 429,
                        code: 'RATE_LIMIT',
                        retryAfter,
                    }

                )

            }


            if (response.status >= 500) {

                throw new PasswordRecoveryError(

                    'El servicio no está disponible en este momento. Intentá nuevamente.',

                    {
                        status: response.status,
                        code: 'SERVICE_ERROR',
                    }

                )

            }


            if (

                path === '/auth/validate-reset-token' &&

                response.status === 400 &&

                data?.valido === false

            ) {

                return { valido: false }

            }


            throw new PasswordRecoveryError(

                typeof data?.error === 'string'

                    ? data.error

                    : 'No se pudo completar la solicitud.',

                {
                    status: response.status,
                    code: 'REQUEST_ERROR',
                }

            )

        }


        if (

            data === null ||

            typeof data !== 'object' ||

            Array.isArray(data)

        ) {

            throw new PasswordRecoveryError(

                'No se recibió una respuesta válida del servicio.',

                {
                    status: response.status,
                    code: 'INVALID_RESPONSE',
                }

            )

        }


        return data

    } catch (error) {

        if (error instanceof PasswordRecoveryError) {

            throw error

        }


        if (signal?.aborted) {

            throw new PasswordRecoveryError(

                'Solicitud cancelada.',

                {
                    code: 'ABORTED',
                }

            )

        }


        if (tiempoAgotado) {

            throw new PasswordRecoveryError(

                'El servicio está tardando demasiado en responder. Intentá nuevamente.',

                {
                    code: 'TIMEOUT',
                }

            )

        }


        throw new PasswordRecoveryError(

            'No se pudo conectar con el servicio. Verificá tu conexión e intentá nuevamente.',

            {
                code: 'NETWORK_ERROR',
            }

        )

    } finally {

        clearTimeout(timeout)

        signal?.removeEventListener(
            'abort',
            cancelar
        )

    }

}


// ======================================================
// 1. VALIDAR ENLACE
// ======================================================

export async function validarEnlaceRecuperacion(
    token,
    options = {}
) {

    if (

        typeof token !== 'string' ||

        !/^[0-9a-f]{64}$/.test(token)

    ) {

        return { valido: false }

    }


    const data = await ejecutarSolicitud(

        '/auth/validate-reset-token',

        { token },

        options

    )


    if (typeof data.valido !== 'boolean') {

        throw new PasswordRecoveryError(

            'No se pudo verificar el enlace de recuperación.',

            {
                code: 'INVALID_RESPONSE',
            }

        )

    }


    return {
        valido: data.valido,
    }

}


// ======================================================
// 2. SOLICITAR RECUPERACION
// ======================================================

export async function solicitarRecuperacionPassword(
    email,
    options = {}
) {

    const data = await ejecutarSolicitud(

        '/auth/forgot-password',

        {
            email: email.trim(),
        },

        {
            timeoutMs: 20000,
            ...options,
        }

    )


    // Verificar que el servidor haya confirmado
    // el procesamiento de la solicitud.

    if (data.message !== MENSAJE_RECUPERACION) {

        throw new PasswordRecoveryError(

            'No se pudo confirmar el procesamiento de la solicitud.',

            {
                code: 'INVALID_RESPONSE',
            }

        )

    }


    // Mantener compatibilidad cuando no se informa
    // explícitamente la vigencia del enlace.

    const vigenciaMinutos =

        Number.isSafeInteger(data.vigencia_minutos) &&

        data.vigencia_minutos > 0

            ? data.vigencia_minutos

            : null


    return {

        message: MENSAJE_RECUPERACION,

        vigenciaMinutos,

    }

}


// ======================================================
// 3. RESTABLECER CONTRASENA
// ======================================================

export async function restablecerPassword(
    token,
    nuevaPassword,
    options = {}
) {

    const data = await ejecutarSolicitud(

        '/auth/reset-password',

        {
            token,
            nuevaPassword,
        },

        {
            timeoutMs: 20000,
            ...options,
        }

    )


    // Solamente confirmar el cambio cuando
    // el servidor devuelve la respuesta esperada.

    if (data.message !== MENSAJE_RESTABLECIMIENTO) {

        throw new PasswordRecoveryError(

            'No se pudo confirmar la actualización de la contraseña.',

            {
                code: 'INVALID_RESPONSE',
            }

        )

    }


    return {

        message: MENSAJE_RESTABLECIMIENTO,

    }

}
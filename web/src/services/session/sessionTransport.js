import { httpFetch } from '../httpTransport.js'

import {

    SessionError,

    interpretarRetryAfter,

} from './sessionErrors.js'


// ======================================================
// TRANSPORTE DE SESIONES WEB
// AUTH-W04
// ======================================================

const TIMEOUT_SESION_MS = 15000


// ======================================================
// VALIDAR RESPUESTA DE SESION
// ======================================================

function validarRespuestaSesion(data) {

    return Boolean(

        data &&

        typeof data.token === 'string' &&

        data.token.length > 0 &&

        data.tokenType === 'Bearer' &&

        Number.isFinite(data.expiresIn) &&

        data.expiresIn > 0 &&

        typeof data.sesion?.id === 'string' &&

        data.sesion.id.length > 0 &&

        Number.isFinite(
            Date.parse(data.sesion.expiraEn)
        ) &&

        Number.isFinite(
            Date.parse(data.sesion.expiraAbsolutaEn)
        ) &&

        typeof data.user?.id === 'string' &&

        data.user.id.length > 0 &&

        typeof data.user?.email === 'string' &&

        data.user.rol === 'ORGANIZACION' &&

        !Object.prototype.hasOwnProperty.call(
            data,
            'refreshToken'
        )

    )

}


// ======================================================
// EJECUTAR SOLICITUD DE AUTENTICACION
// ======================================================

async function ejecutarSolicitudSesion(

    path,

    body,

    {
        timeoutMs = TIMEOUT_SESION_MS,
    } = {}

) {

    const controller =
        new AbortController()

    const timeout = setTimeout(

        () => controller.abort(),

        timeoutMs

    )

    try {

        const response = await httpFetch(

            path,

            {

                method: 'POST',

                credentials: 'include',

                headers: {

                    'Content-Type':
                        'application/json',

                },

                body:
                    JSON.stringify(body),

                cache: 'no-store',

                redirect: 'error',

                referrerPolicy:
                    'no-referrer',

                signal:
                    controller.signal,

            }

        )


        let data = null

        try {

            data = await response.json()

        } catch (error) {

            if (controller.signal.aborted) {

                throw error

            }

        }


        // ==============================================
        // RESPUESTAS HTTP NO EXITOSAS
        // ==============================================

        if (!response.ok) {

            const code =

                response.status === 429

                    ? 'RATE_LIMIT'

                    : typeof data?.codigo === 'string'

                        ? data.codigo

                        : `HTTP_${response.status}`


            throw new SessionError(

                response.status >= 500

                    ? 'El servicio no está disponible en este momento.'

                    : typeof data?.error === 'string'

                        ? data.error

                        : 'No se pudo completar la operación.',

                {

                    code,

                    status: response.status,

                    retryAfter:

                        interpretarRetryAfter(

                            response.headers.get(
                                'Retry-After'
                            )

                        ),

                    incierto:

                        response.status >= 500,

                }

            )

        }


        // ==============================================
        // VALIDAR RESPUESTA EXITOSA
        // ==============================================

        if (

            !data ||

            typeof data !== 'object' ||

            Array.isArray(data)

        ) {

            throw new SessionError(

                'No se pudo confirmar el resultado de la operación.',

                {

                    code: 'RESPUESTA_INVALIDA',

                    status: response.status,

                    incierto: true,

                }

            )

        }


        return data

    } catch (error) {

        if (error instanceof SessionError) {

            throw error

        }


        if (controller.signal.aborted) {

            throw new SessionError(

                'El servicio está tardando demasiado en responder.',

                {

                    code: 'TIMEOUT',

                    incierto: true,

                }

            )

        }


        throw new SessionError(

            'No se pudo establecer comunicación con el servidor.',

            {

                code: 'ERROR_CONEXION',

                incierto: true,

            }

        )

    } finally {

        clearTimeout(timeout)

    }

}


// ======================================================
// 1. INICIAR SESION WEB
// ======================================================

export async function iniciarSesionWeb(

    email,

    password

) {

    const data =
        await ejecutarSolicitudSesion(

            '/auth/web/login',

            {

                email: email.trim(),

                password,

            }

        )


    if (!validarRespuestaSesion(data)) {

        throw new SessionError(

            'No se pudo confirmar el inicio de sesión.',

            {

                code: 'RESPUESTA_SESION_INVALIDA',

                incierto: true,

            }

        )

    }


    return data

}


// ======================================================
// 2. RENOVAR SESION WEB
// ======================================================

export async function renovarSesionWeb() {

    const data =
        await ejecutarSolicitudSesion(

            '/auth/web/refresh',

            {}

        )


    if (!validarRespuestaSesion(data)) {

        throw new SessionError(

            'No se pudo confirmar la renovación de la sesión.',

            {

                code: 'RESPUESTA_SESION_INVALIDA',

                incierto: true,

            }

        )

    }


    return data

}


// ======================================================
// 3. CERRAR SESION WEB
// ======================================================

export async function cerrarSesionWeb() {

    const data =
        await ejecutarSolicitudSesion(

            '/auth/web/logout',

            {}

        )


    if (data.cerrada !== true) {

        throw new SessionError(

            'No se pudo confirmar el cierre de sesión.',

            {

                code: 'CIERRE_SESION_INCIERTO',

                incierto: true,

            }

        )

    }


    return data

}
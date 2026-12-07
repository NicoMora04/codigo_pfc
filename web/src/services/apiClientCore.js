import {

    SessionError,

    esErrorSesionDefinitivo,

} from './session/sessionErrors.js'


// ======================================================
// CLIENTE HTTP AUTENTICADO
// AUTH-W05
// ======================================================

export function crearClienteHttp({

    transporte,

    gestorSesion,

}) {

    // ==================================================
    // ERROR POR CAMBIO DE IDENTIDAD
    // ==================================================

    function crearErrorSesionCambiada() {

        return new SessionError(

            'La sesión cambió durante la solicitud.',

            {

                code: 'SESION_CAMBIADA',

            }

        )

    }


    // ==================================================
    // VALIDAR IDENTIDAD
    // ==================================================

    function verificarIdentidad(identidad) {

        if (
            !gestorSesion.esIdentidadSesionVigente(
                identidad
            )
        ) {

            throw crearErrorSesionCambiada()

        }

    }

    // ==================================================
// PROTEGER CONSUMO DEL CUERPO DE LA RESPUESTA
// AUTH-W09.3
// ==================================================

function protegerRespuesta(response, identidad) {

    const metodosLectura = new Set([

        'json',

        'text',

        'blob',

        'arrayBuffer',

        'formData',

        'bytes',

    ])

    return new Proxy(response, {

        get(target, propiedad) {

            const valor = Reflect.get(

                target,

                propiedad,

                target

            )

            if (

                metodosLectura.has(propiedad) &&

                typeof valor === 'function'

            ) {

                return async (...argumentos) => {

                    verificarIdentidad(identidad)

                    const resultado =
                        await valor.apply(

                            target,

                            argumentos

                        )

                    verificarIdentidad(identidad)

                    return resultado

                }

            }

            if (

                propiedad === 'clone' &&

                typeof valor === 'function'

            ) {

                return () => {

                    verificarIdentidad(identidad)

                    return protegerRespuesta(

                        valor.call(target),

                        identidad

                    )

                }

            }

            return typeof valor === 'function'

                ? valor.bind(target)

                : valor

        },

    })

}


    // ==================================================
    // LEER ERROR SIN CONSUMIR LA RESPUESTA ORIGINAL
    // ==================================================

    async function obtenerCodigoError(response) {

        try {

            const data =
                await response.clone().json()

            return typeof data?.codigo === 'string'

                ? data.codigo

                : null

        } catch {

            return null

        }

    }


    // ==================================================
    // ENVIAR SOLICITUD AUTENTICADA
    // ==================================================

    async function enviar(

        path,

        options,

        token,

        identidad

    ) {

        verificarIdentidad(identidad)


        const headers =
            new Headers(options.headers || {})


        headers.set(

            'Authorization',

            `Bearer ${token}`

        )


        let response

        try {

            response = await transporte(

                path,

                {

                    ...options,

                    headers,

                    credentials: 'omit',

                    cache: 'no-store',

                    redirect: 'error',

                }

            )

        } catch (error) {

            verificarIdentidad(identidad)

            throw error

        }


        verificarIdentidad(identidad)

        return response

    }


    // ==================================================
    // COMPROBAR SI EL CUERPO PUEDE REENVIARSE
    // ==================================================

    function cuerpoReutilizable(body) {

        return (

            body === undefined ||

            body === null ||

            typeof body === 'string' ||

            (
                typeof FormData !== 'undefined' &&
                body instanceof FormData
            ) ||

            (
                typeof Blob !== 'undefined' &&
                body instanceof Blob
            ) ||

            (
                typeof URLSearchParams !== 'undefined' &&
                body instanceof URLSearchParams
            )

        )

    }


    // ==================================================
    // TRATAR ERRORES DEFINITIVOS
    // ==================================================

    async function verificarErrorDefinitivo(

        response,

        codigo,

        identidad

    ) {

        if (

            (response.status === 401 ||
             response.status === 403) &&

            esErrorSesionDefinitivo({
                code: codigo,
            })

        ) {

            await gestorSesion.invalidarSesion(

                codigo,

                identidad.idSesion

            )

            throw new SessionError(

                'La sesión dejó de estar disponible.',

                {

                    code: codigo,

                    status: response.status,

                }

            )

        }

    }


    // ==================================================
    // SOLICITUD PROTEGIDA
    // ==================================================

    async function apiFetchAutenticado(

        path,

        options = {}

    ) {

        const identidad =
            gestorSesion.obtenerIdentidadSesion()


        if (!identidad) {

            throw new SessionError(

                'No existe una sesión autenticada.',

                {

                    code: 'SESION_NO_ENCONTRADA',

                    status: 401,

                }

            )

        }


        // 1. Obtener credencial vigente.

        const token =
            await gestorSesion.obtenerAccessToken()


        // 2. Ejecutar solicitud.

        let response = await enviar(

            path,

            options,

            token,

            identidad

        )


        if (

    response.status !== 401 &&

    response.status !== 403

) {

    return protegerRespuesta(

        response,

        identidad

    )

}


        // 3. Identificar la causa del rechazo.

        let codigo =
            await obtenerCodigoError(response)

        verificarIdentidad(identidad)


        // 4. Renovar solamente ante expiracion explicita.

        if (

            response.status === 401 &&

            codigo === 'ACCESS_TOKEN_EXPIRADO' &&

            cuerpoReutilizable(options.body)

        ) {

            const nuevoToken =

                await gestorSesion.obtenerAccessToken({

                    forzarRenovacion: true,

                    tokenAnterior: token,

                })


            verificarIdentidad(identidad)


            // Un unico reintento.

            response = await enviar(

                path,

                options,

                nuevoToken,

                identidad

            )


            codigo =

                response.status === 401 ||
                response.status === 403

                    ? await obtenerCodigoError(response)

                    : null


            verificarIdentidad(identidad)

        }


        // 5. Invalidar solamente ante errores definitivos.

        await verificarErrorDefinitivo(

            response,

            codigo,

            identidad

        )


      verificarIdentidad(identidad)

return protegerRespuesta(

    response,

    identidad

)

    }


    return {

        apiFetchAutenticado,

    }

}
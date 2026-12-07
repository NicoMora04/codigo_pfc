import {

    MobileSessionError,

    esAccessTokenExpirado,

    esErrorDefinitivoSesion,

    obtenerCodigoErrorSesion

} from '../utils/sessionErrors.js';


// ======================================================
// UTILIDADES DEL CLIENTE HTTP
// ======================================================

export function esMismaIdentidadSesion(
    primera,
    segunda
) {

    return Boolean(

        primera &&

        segunda &&

        primera.idSesion === segunda.idSesion &&

        primera.idUsuario === segunda.idUsuario

    );

}


// ======================================================
// OBTENER AUTHORIZATION
// ======================================================

export function obtenerAuthorization(headers) {

    if (!headers) {

        return null;

    }


    if (typeof headers.get === 'function') {

        return headers.get('Authorization') || null;

    }


    const clave = Object.keys(headers).find(

        nombre =>
            nombre.toLowerCase() === 'authorization'

    );


    return clave
        ? headers[clave]
        : null;

}


// ======================================================
// EXTRAER BEARER TOKEN
// ======================================================

export function extraerBearerToken(authorization) {

    if (typeof authorization !== 'string') {

        return null;

    }


    const coincidencia =
        /^Bearer ([^\s]+)$/i.exec(
            authorization.trim()
        );


    return coincidencia?.[1] || null;

}


// ======================================================
// ASIGNAR AUTHORIZATION
// ======================================================

function asignarAuthorization(config, token) {

    config.headers = config.headers || {};


    if (
        typeof config.headers.set === 'function'
    ) {

        config.headers.set(

            'Authorization',

            `Bearer ${token}`

        );

        return;

    }


    for (const clave of Object.keys(config.headers)) {

        if (
            clave.toLowerCase() === 'authorization'
        ) {

            delete config.headers[clave];

        }

    }


    config.headers.Authorization =
        `Bearer ${token}`;

}


// ======================================================
// VALIDAR DESTINO DE UNA SOLICITUD
// ======================================================

export function esDestinoBackend(
    config,
    baseURL
) {

    try {

        const base = new URL(baseURL);

        const destino = new URL(

            config.url || '',

            config.baseURL || baseURL

        );


        return (

            destino.origin === base.origin &&

            (

                destino.pathname === '/api' ||

                destino.pathname.startsWith('/api/')

            )

        );

    }

    catch {

        return false;

    }

}


// ======================================================
// ERROR POR SOLICITUD OBSOLETA
// ======================================================

function errorSesionObsoleta() {

    return new MobileSessionError(

        'SOLICITUD_SESION_OBSOLETA',

        'La solicitud pertenece a una sesion que ya no esta activa'

    );

}


// ======================================================
// CREAR CONTROLADORES DEL CLIENTE HTTP
// ======================================================

export function crearControladoresApi({

    gestor,

    baseURL,

    reenviarSolicitud

}) {

    // ==================================================
    // 1. COMPROBAR IDENTIDAD
    // ==================================================

    function verificarIdentidad(identidadEsperada) {

        const identidadActual =
            gestor.obtenerIdentidadSesion();


        if (

            !esMismaIdentidadSesion(

                identidadEsperada,

                identidadActual

            )

        ) {

            throw errorSesionObsoleta();

        }

    }


    // ==================================================
    // 2. PREPARAR SOLICITUD
    // ==================================================

    async function prepararSolicitud(config) {

        const authorization =
            obtenerAuthorization(
                config.headers
            );


        const requiereAutenticacion =

            config.requiereAutenticacion === true ||

            config._sesionProtegida === true ||

            Boolean(authorization);


        // Las solicitudes públicas no necesitan
        // consultar ni renovar credenciales.

        if (!requiereAutenticacion) {

            return config;

        }


        // Nunca enviar credenciales administradas
        // a servidores externos.

        if (
            !esDestinoBackend(
                config,
                baseURL
            )
        ) {

            throw new MobileSessionError(

                'DESTINO_AUTENTICACION_INVALIDO',

                'No se permite enviar credenciales a este destino'

            );

        }


        const identidadActual =
            gestor.obtenerIdentidadSesion();


        if (!identidadActual) {

            throw new MobileSessionError(

                'SIN_SESION',

                'No existe una sesion activa'

            );

        }


        // Un reintento debe continuar perteneciendo
        // exactamente a la sesión original.

        if (config._identidadSesion) {

            verificarIdentidad(
                config._identidadSesion
            );

        }

        else {

            if (authorization) {

                const tokenAnterior =
                    extraerBearerToken(
                        authorization
                    );


                if (

                    !tokenAnterior ||

                    !gestor.perteneceTokenSesionActual(
                        tokenAnterior
                    )

                ) {

                    throw errorSesionObsoleta();

                }

            }


            config._identidadSesion = {
                ...identidadActual
            };

        }


        config._sesionProtegida = true;


        const token =
            await gestor.obtenerAccessToken();


        // La sesión puede haber cambiado mientras
        // esperábamos una renovación.

        verificarIdentidad(
            config._identidadSesion
        );


        asignarAuthorization(
            config,
            token
        );


        config._accessTokenEnviado = token;


        return config;

    }


    // ==================================================
    // 3. PROCESAR RESPUESTA EXITOSA
    // ==================================================

    function procesarRespuesta(response) {

        const config = response.config;


        if (config?._sesionProtegida) {

            verificarIdentidad(

                config._identidadSesion

            );

        }


        return response;

    }


    // ==================================================
    // 4. PROCESAR ERROR
    // ==================================================

    async function procesarError(error) {

        const config = error?.config;


        if (!config?._sesionProtegida) {

            throw error;

        }


        verificarIdentidad(
            config._identidadSesion
        );


        // ==============================================
        // SESIÓN DEFINITIVAMENTE INVALIDADA
        // ==============================================

     // ==============================================
// SESION DEFINITIVAMENTE INVALIDADA
// ==============================================

if (esErrorDefinitivoSesion(error)) {

    const codigo =
        obtenerCodigoErrorSesion(error);

    const invalidada =
        await gestor.invalidarSesion({

            idSesion:
                config._identidadSesion.idSesion,

            codigo

        });

    if (!invalidada) {

        throw errorSesionObsoleta();

    }

    throw new MobileSessionError(

        'SESION_FINALIZADA',

        'La sesion fue finalizada por el sistema'

    );

}


        // ==============================================
        // ACCESS TOKEN EXPIRADO
        // ==============================================

        if (esAccessTokenExpirado(error)) {

            // No repetir indefinidamente.

           if (config._reintentoSesion === true) {

    throw new MobileSessionError(

        'ACCESS_TOKEN_REINTENTO_AGOTADO',

        'No fue posible completar la solicitud con las credenciales renovadas'

    );

}


            config._reintentoSesion = true;


            const token =
                await gestor.obtenerAccessToken({

                    forzarRenovacion: true,

                    tokenRechazado:
                        config._accessTokenEnviado

                });


            verificarIdentidad(
                config._identidadSesion
            );


            asignarAuthorization(
                config,
                token
            );


            config._accessTokenEnviado = token;


            return reenviarSolicitud(config);

        }


        // No repetir automáticamente:
        //
        // - Timeouts.
        // - Errores de conexión.
        // - HTTP 429.
        // - HTTP 500.
        // - Errores funcionales.
        //
        // En estos casos se desconoce si la operación
        // llegó a ejecutarse en el servidor.

        throw error;

    }


    return Object.freeze({

        prepararSolicitud,

        procesarRespuesta,

        procesarError

    });

}
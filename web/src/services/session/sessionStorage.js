import { SessionError } from './sessionErrors.js'


// ======================================================
// ALMACENAMIENTO DE METADATOS DE SESION
// AUTH-W07.2
// ======================================================

const CLAVE_ESTADO =
    'voluntariado_web_session_state_v1'

const ESTADOS_VALIDOS = new Set([

    'SIN_SESION',
    'ACTIVA',
    'LOGIN_PENDIENTE',
    'RENOVACION_PENDIENTE',
    'CIERRE_PENDIENTE',
    'INCIERTA',

])


// ======================================================
// ERROR DE ALMACENAMIENTO
// ======================================================

function crearErrorAlmacenamiento() {

    return new SessionError(

        'No se pudo acceder al almacenamiento de seguridad de la sesión.',

        {
            code: 'ERROR_ALMACENAMIENTO',
        }

    )

}


// ======================================================
// LEER ESTADO COMPARTIDO
// ======================================================

export function leerEstadoCompartido() {

    try {

        const contenido =
            globalThis.localStorage.getItem(
                CLAVE_ESTADO
            )

        if (contenido === null) {

            return null

        }

        const estado =
            JSON.parse(contenido)

        if (

            !estado ||

            estado.version !== 1 ||

            !ESTADOS_VALIDOS.has(estado.estado) ||

            typeof estado.actualizadoEn !== 'number'

        ) {

            throw crearErrorAlmacenamiento()

        }

        return {

            version: 1,

            estado: estado.estado,

            idSesion:
                typeof estado.idSesion === 'string'
                    ? estado.idSesion
                    : null,

            idOperacion:
                typeof estado.idOperacion === 'string'
                    ? estado.idOperacion
                    : null,

            actualizadoEn:
                estado.actualizadoEn,

        }

    } catch {

        throw crearErrorAlmacenamiento()

    }

}


// ======================================================
// ESCRIBIR ESTADO COMPARTIDO
//
// No almacena credenciales ni datos del usuario.
// ======================================================

export function escribirEstadoCompartido({

    estado,

    idSesion = null,

    idOperacion = null,

}) {

    if (!ESTADOS_VALIDOS.has(estado)) {

        throw crearErrorAlmacenamiento()

    }

    const registro = {

        version: 1,

        estado,

        idSesion,

        idOperacion,

        actualizadoEn: Date.now(),

    }

    try {

        globalThis.localStorage.setItem(

            CLAVE_ESTADO,

            JSON.stringify(registro)

        )

        return registro

    } catch {

        throw crearErrorAlmacenamiento()

    }

}


// ======================================================
// SUSCRIPCION A CAMBIOS ENTRE PESTANAS
// ======================================================

export function suscribirEstadoCompartido(
    listener
) {

    function manejarEvento(evento) {

        if (

            evento.key === CLAVE_ESTADO ||

            evento.key === null

        ) {

            listener()

        }

    }

    globalThis.addEventListener(

        'storage',

        manejarEvento

    )

    return () => {

        globalThis.removeEventListener(

            'storage',

            manejarEvento

        )

    }

}
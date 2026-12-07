import {

    SessionError,

} from './sessionErrors.js'


// ======================================================
// COORDINACION DE SESIONES ENTRE PESTANAS
// AUTH-W07
// ======================================================

const NOMBRE_BLOQUEO =

    'voluntariado-web-session-v1'


const NOMBRE_CANAL =

    'voluntariado-web-session-events-v1'


// ======================================================
// COMPROBAR DISPONIBILIDAD DE WEB LOCKS
// ======================================================

export function soportaCoordinacionSegura() {

    return Boolean(

        globalThis.navigator?.locks &&

        typeof globalThis.navigator.locks.request
            === 'function'

    )

}


// ======================================================
// EJECUTAR OPERACION EXCLUSIVA
//
// Una sola pestana del mismo origen puede realizar
// operaciones de sesion simultaneamente.
// ======================================================

export async function ejecutarOperacionExclusiva(

    operacion

) {

    if (!soportaCoordinacionSegura()) {

        throw new SessionError(

            'El navegador no permite gestionar la sesión de forma segura.',

            {

                code: 'COORDINACION_NO_DISPONIBLE',

            }

        )

    }


    return globalThis.navigator.locks.request(

        NOMBRE_BLOQUEO,

        {

            mode: 'exclusive',

        },

        async () => {

            return operacion()

        }

    )

}


// ======================================================
// CANAL DE COMUNICACION ENTRE PESTANAS
// ======================================================

export function crearCanalSesion(

    recibirEvento

) {

    if (
        typeof globalThis.BroadcastChannel
            !== 'function'
    ) {

        return {

            disponible: false,

            publicar: () => {},

            cerrar: () => {},

        }

    }


    const canal =
        new globalThis.BroadcastChannel(

            NOMBRE_CANAL

        )


    canal.onmessage = (evento) => {

        const datos = evento.data

        if (

            !datos ||

            typeof datos !== 'object' ||

            ![

                'SESION_INICIADA',

                'SESION_CERRADA',

                'SESION_INVALIDADA',

                'SESION_INCIERTA',

            ].includes(datos.tipo)

        ) {

            return

        }


        recibirEvento({

            tipo: datos.tipo,

            idSesion:

                typeof datos.idSesion === 'string'

                    ? datos.idSesion

                    : null,

        })

    }


    return {

        disponible: true,


        publicar(evento) {

            canal.postMessage({

                tipo: evento.tipo,

                idSesion:

                    typeof evento.idSesion === 'string'

                        ? evento.idSesion

                        : null,

            })

        },


        cerrar() {

            canal.close()

        },

    }

}
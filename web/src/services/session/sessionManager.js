import {

    crearGestorSesiones,

} from './sessionManagerCore.js'

import {

    iniciarSesionWeb,

    renovarSesionWeb,

    cerrarSesionWeb,

} from './sessionTransport.js'

import {

    ejecutarOperacionExclusiva,

    crearCanalSesion,

} from './sessionCoordinator.js'

import {

    leerEstadoCompartido,

    escribirEstadoCompartido,

    suscribirEstadoCompartido,

} from './sessionStorage.js'


// ======================================================
// INSTANCIA CENTRALIZADA DE SESIONES WEB
// AUTH-W04.4
// ======================================================

let gestor


// ======================================================
// CANAL ENTRE PESTANAS
// ======================================================

const canal = crearCanalSesion(
    () => {

        gestor?.sincronizarEstadoCompartido()

    }
)


// ======================================================
// CREAR INSTANCIA
// ======================================================

gestor = crearGestorSesiones({

    transporte: {

        login:
            iniciarSesionWeb,

        refresh:
            renovarSesionWeb,

        logout:
            cerrarSesionWeb,

    },


    coordinador: {

        ejecutar:
            ejecutarOperacionExclusiva,

        publicar:
            canal.publicar,

    },


    almacenamiento: {

        leer:
            leerEstadoCompartido,

        escribir:
            escribirEstadoCompartido,

    },

})


// ======================================================
// ESCUCHAR CAMBIOS DE OTRAS PESTANAS
// ======================================================

const cancelarSuscripcion =
    suscribirEstadoCompartido(
        () => {

            gestor.sincronizarEstadoCompartido()

        }
    )


// ======================================================
// LIMPIEZA DURANTE HOT MODULE REPLACEMENT
// ======================================================

if (import.meta.hot) {

    import.meta.hot.dispose(() => {

        cancelarSuscripcion()

        canal.cerrar()

    })

}


// ======================================================
// EXPORTACIONES
// ======================================================

export const obtenerEstadoSesion =
    gestor.obtenerEstado

export const suscribirSesion =
    gestor.suscribir

export const iniciarSesion =
    gestor.iniciarSesion

export const restaurarSesion =
    gestor.restaurarSesion

export const renovarSesion =
    gestor.renovarSesion

export const obtenerAccessToken =
    gestor.obtenerAccessToken

export const cerrarSesion =
    gestor.cerrarSesion

export const invalidarSesion =
    gestor.invalidarSesion

export const obtenerIdentidadSesion =
    gestor.obtenerIdentidadSesion

export const esIdentidadSesionVigente =
    gestor.esIdentidadSesionVigente

export default gestor
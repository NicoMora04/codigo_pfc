import {
  useSyncExternalStore,
} from 'react'

import {
  obtenerEstadoSesion,
  suscribirSesion,
} from '../services/session/sessionManager.js'


// ======================================================
// SUSCRIPCION REACTIVA A LA SESION
// AUTH-W06
// ======================================================

export function useSesion() {

  return useSyncExternalStore(

    suscribirSesion,

    obtenerEstadoSesion,

    obtenerEstadoSesion

  )

}
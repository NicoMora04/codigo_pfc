import {
  eliminarCredencialesLegacy,
} from './legacySessionCleanup.js'

import {
  restaurarSesion,
} from './sessionManager.js'


// ======================================================
// INICIALIZACION DE SESIONES WEB
// ======================================================

let inicializacionEnCurso = null


export function inicializarSesionWeb() {

  if (inicializacionEnCurso) {

    return inicializacionEnCurso

  }

  inicializacionEnCurso = Promise.resolve()

    .then(() => {

      eliminarCredencialesLegacy()

      return restaurarSesion()

    })

  return inicializacionEnCurso

}
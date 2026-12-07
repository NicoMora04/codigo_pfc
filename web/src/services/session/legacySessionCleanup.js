import { SessionError } from './sessionErrors.js'


// ======================================================
// ELIMINACION DE CREDENCIALES HEREDADAS
// AUTH-W08
// ======================================================

const CLAVES_LEGACY = [

  'voluntariado_web_token',

  'voluntariado_web_user',

]


export function eliminarCredencialesLegacy() {

  try {

    for (const clave of CLAVES_LEGACY) {

      globalThis.localStorage.removeItem(clave)

    }

  } catch {

    throw new SessionError(

      'No se pudo limpiar el almacenamiento anterior de la sesión.',

      {
        code: 'ERROR_ALMACENAMIENTO',
      }

    )

  }

}
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from 'vitest'

import {
  leerEstadoCompartido,
  escribirEstadoCompartido,
  suscribirEstadoCompartido,
} from '../../src/services/session/sessionStorage.js'

import {
  soportaCoordinacionSegura,
  ejecutarOperacionExclusiva,
  crearCanalSesion,
} from '../../src/services/session/sessionCoordinator.js'

import {
  eliminarCredencialesLegacy,
} from '../../src/services/session/legacySessionCleanup.js'


// ======================================================
// CONFIGURACION
// AUTH-W09.4
// ======================================================

const CLAVE =
  'voluntariado_web_session_state_v1'

const ID_SESION =
  '11111111-1111-4111-8111-111111111111'


beforeEach(() => {

  localStorage.clear()

})


// ======================================================
// 1. ALMACENAMIENTO
// ======================================================

describe('Almacenamiento de metadatos de sesion', () => {

  test('WI01 - devuelve null cuando no existe un marcador', () => {

    expect(
      leerEstadoCompartido()
    ).toBeNull()

  })


  test('WI02 - persiste y recupera los metadatos', () => {

    const registro = escribirEstadoCompartido({

      estado: 'ACTIVA',

      idSesion: ID_SESION,

    })

    expect(
      leerEstadoCompartido()
    ).toEqual(registro)

    expect(registro.version).toBe(1)

    expect(registro.actualizadoEn)
      .toEqual(expect.any(Number))

  })


  test('WI03 - conserva exclusivamente los campos autorizados', () => {

    escribirEstadoCompartido({

      estado: 'ACTIVA',

      idSesion: ID_SESION,

      token: 'access-token-secreto',

      refreshToken: 'refresh-token-secreto',

      password: 'password-secreto',

    })

    const registro =
      JSON.parse(localStorage.getItem(CLAVE))

    expect(Object.keys(registro).sort())
      .toEqual([

        'actualizadoEn',

        'estado',

        'idOperacion',

        'idSesion',

        'version',

      ])

  })


  test('WI04 - rechaza estados no reconocidos', () => {

    expect(() => {

      escribirEstadoCompartido({

        estado: 'ESTADO_INVALIDO',

      })

    }).toThrow()

    expect(
      localStorage.getItem(CLAVE)
    ).toBeNull()

  })


  test('WI05 - rechaza marcadores corruptos', () => {

    localStorage.setItem(
      CLAVE,
      '{contenido-invalido'
    )

    expect(() => {

      leerEstadoCompartido()

    }).toThrow()

  })


  test('WI06 - detecta errores de lectura del almacenamiento', () => {

    vi.spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {

        throw new Error(
          'Almacenamiento no disponible'
        )

      })

    expect(() => {

      leerEstadoCompartido()

    }).toThrow()

  })


  test('WI07 - detecta errores de escritura', () => {

    vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {

        throw new Error(
          'Almacenamiento no disponible'
        )

      })

    expect(() => {

      escribirEstadoCompartido({

        estado: 'RENOVACION_PENDIENTE',

        idSesion: ID_SESION,

      })

    }).toThrow()

  })


  test('WI08 - escucha cambios relevantes del almacenamiento', () => {

    const listener = vi.fn()

    const cancelar =
      suscribirEstadoCompartido(listener)

    try {

      window.dispatchEvent(

        new StorageEvent('storage', {

          key: 'preferencia-ajena',

        })

      )

      expect(listener)
        .not.toHaveBeenCalled()

      window.dispatchEvent(

        new StorageEvent('storage', {

          key: CLAVE,

        })

      )

      expect(listener)
        .toHaveBeenCalledTimes(1)

      cancelar()

      window.dispatchEvent(

        new StorageEvent('storage', {

          key: CLAVE,

        })

      )

      expect(listener)
        .toHaveBeenCalledTimes(1)

    } finally {

      cancelar()

    }

  })


  test('WI09 - elimina credenciales legacy sin borrar preferencias', () => {

    localStorage.setItem(
      'voluntariado_web_token',
      'token-anterior'
    )

    localStorage.setItem(
      'voluntariado_web_user',
      '{"id":"usuario-anterior"}'
    )

    localStorage.setItem(
      'preferencia-tema',
      'claro'
    )

    eliminarCredencialesLegacy()

    expect(

      localStorage.getItem(
        'voluntariado_web_token'
      )

    ).toBeNull()

    expect(

      localStorage.getItem(
        'voluntariado_web_user'
      )

    ).toBeNull()

    expect(

      localStorage.getItem(
        'preferencia-tema'
      )

    ).toBe('claro')

  })

})


// ======================================================
// 2. COORDINACION ENTRE PESTAÑAS
// ======================================================

describe('Coordinacion segura de sesiones', () => {

  test('WI10 - rechaza operaciones si Web Locks no esta disponible', async () => {

    vi.stubGlobal('navigator', {})

    const operacion = vi.fn()

    expect(
      soportaCoordinacionSegura()
    ).toBe(false)

    await expect(

      ejecutarOperacionExclusiva(operacion)

    ).rejects.toMatchObject({

      code: 'COORDINACION_NO_DISPONIBLE',

    })

    expect(operacion)
      .not.toHaveBeenCalled()

  })


  test('WI11 - solicita un bloqueo exclusivo', async () => {

    const request = vi.fn(

      async (nombre, opciones, callback) => {

        return callback()

      }

    )

    vi.stubGlobal('navigator', {

      locks: {

        request,

      },

    })

    const operacion =
      vi.fn().mockResolvedValue('correcto')

    expect(
      soportaCoordinacionSegura()
    ).toBe(true)

    expect(

      await ejecutarOperacionExclusiva(
        operacion
      )

    ).toBe('correcto')

    expect(request)
      .toHaveBeenCalledWith(

        'voluntariado-web-session-v1',

        { mode: 'exclusive' },

        expect.any(Function)

      )

  })


  test('WI12 - publica solamente metadatos autorizados', () => {

    const postMessage = vi.fn()

    const close = vi.fn()

    let instancia

    class CanalSimulado {

      constructor() {

        this.postMessage = postMessage

        this.close = close

        instancia = this

      }

    }

    vi.stubGlobal(
      'BroadcastChannel',
      CanalSimulado
    )

    const recibir = vi.fn()

    const canal =
      crearCanalSesion(recibir)

    try {

      canal.publicar({

        tipo: 'SESION_INICIADA',

        idSesion: ID_SESION,

        token: 'token-secreto',

        password: 'password-secreto',

      })

      expect(postMessage)
        .toHaveBeenCalledWith({

          tipo: 'SESION_INICIADA',

          idSesion: ID_SESION,

        })

      instancia.onmessage({

        data: {

          tipo: 'EVENTO_INVALIDO',

        },

      })

      expect(recibir)
        .not.toHaveBeenCalled()

      instancia.onmessage({

        data: {

          tipo: 'SESION_CERRADA',

          idSesion: ID_SESION,

          token: 'token-secreto',

        },

      })

      expect(recibir)
        .toHaveBeenCalledWith({

          tipo: 'SESION_CERRADA',

          idSesion: ID_SESION,

        })

    } finally {

      canal.cerrar()

    }

    expect(close)
      .toHaveBeenCalledTimes(1)

  })

})
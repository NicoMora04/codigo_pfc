import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from 'vitest'

import {
  crearClienteHttp,
} from '../../src/services/apiClientCore.js'

import {
  SessionError,
} from '../../src/services/session/sessionErrors.js'


// ======================================================
// CONFIGURACION DE PRUEBAS
// AUTH-W09.2
// ======================================================

const ID_SESION =
  '11111111-1111-4111-8111-111111111111'

const TOKEN_ORIGINAL =
  'access-token-original'

const TOKEN_RENOVADO =
  'access-token-renovado'

const RUTA =
  '/organizaciones/mi-perfil'

const IDENTIDAD = {

  idSesion: ID_SESION,

  version: 1,

}


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function crearRespuesta(
  status = 200,
  datos = {}
) {

  return new Response(

    JSON.stringify(datos),

    {

      status,

      headers: {
        'Content-Type': 'application/json',
      },

    }

  )

}


function respuestaExpirada() {

  return crearRespuesta(

    401,

    {

      codigo: 'ACCESS_TOKEN_EXPIRADO',

      error: 'Access Token expirado',

    }

  )

}


function crearEntorno() {

  let identidadVigente = true

  const transporte = vi.fn()

    .mockImplementation(async () => {

      return crearRespuesta(
        200,
        { correcto: true }
      )

    })


  const gestorSesion = {

    obtenerIdentidadSesion:
      vi.fn(() => IDENTIDAD),

    esIdentidadSesionVigente:
      vi.fn(() => identidadVigente),

    obtenerAccessToken:
      vi.fn().mockResolvedValue(
        TOKEN_ORIGINAL
      ),

    invalidarSesion:
      vi.fn().mockImplementation(async () => {

        identidadVigente = false

        return true

      }),

  }


  const cliente = crearClienteHttp({

    transporte,

    gestorSesion,

  })


  return {

    cliente,

    transporte,

    gestorSesion,

    cambiarIdentidad() {

      identidadVigente = false

    },

  }

}


// ======================================================
// PRUEBAS DEL CLIENTE HTTP
// ======================================================

describe('AUTH-W09.2 - Cliente HTTP autenticado', () => {

  let entorno
  let cliente
  let transporte
  let gestorSesion

  beforeEach(() => {

    entorno = crearEntorno()

    cliente = entorno.cliente

    transporte = entorno.transporte

    gestorSesion = entorno.gestorSesion

  })


  // ====================================================
  // 1. SOLICITUDES AUTENTICADAS
  // ====================================================

  test('WH01 - ejecuta una solicitud autenticada valida', async () => {

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(200)

    expect(await respuesta.json())
      .toEqual({ correcto: true })

    expect(transporte)
      .toHaveBeenCalledTimes(1)

  })


  test('WH02 - rechaza solicitudes sin sesion', async () => {

    gestorSesion.obtenerIdentidadSesion
      .mockReturnValue(null)

    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toMatchObject({

      code: 'SESION_NO_ENCONTRADA',

      status: 401,

    })

    expect(transporte)
      .not.toHaveBeenCalled()

  })


  test('WH03 - reemplaza cualquier Authorization anterior', async () => {

    await cliente.apiFetchAutenticado(

      RUTA,

      {

        headers: {

          Authorization: 'Bearer token-antiguo',

        },

      }

    )

    const opciones =
      transporte.mock.calls[0][1]

    expect(
      opciones.headers.get('Authorization')
    ).toBe(`Bearer ${TOKEN_ORIGINAL}`)

  })


  test('WH04 - conserva los encabezados personalizados', async () => {

    await cliente.apiFetchAutenticado(

      RUTA,

      {

        headers: {

          'Content-Type': 'application/json',

          'X-Prueba': 'valor-prueba',

        },

      }

    )

    const opciones =
      transporte.mock.calls[0][1]

    expect(
      opciones.headers.get('Content-Type')
    ).toBe('application/json')

    expect(
      opciones.headers.get('X-Prueba')
    ).toBe('valor-prueba')

  })


  test('WH05 - no adjunta cookies a las solicitudes protegidas', async () => {

    await cliente.apiFetchAutenticado(

      RUTA,

      {

        credentials: 'include',

      }

    )

    expect(transporte.mock.calls[0][1].credentials)
      .toBe('omit')

  })


  test('WH06 - protege la cache y las redirecciones', async () => {

    await cliente.apiFetchAutenticado(

      RUTA,

      {

        cache: 'force-cache',

        redirect: 'follow',

      }

    )

    const opciones =
      transporte.mock.calls[0][1]

    expect(opciones.cache)
      .toBe('no-store')

    expect(opciones.redirect)
      .toBe('error')

  })


  // ====================================================
  // 2. RENOVACION CONTROLADA
  // ====================================================

  test('WH07 - renueva ante un Access Token expirado', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    gestorSesion.obtenerAccessToken

      .mockResolvedValueOnce(TOKEN_ORIGINAL)

      .mockResolvedValueOnce(TOKEN_RENOVADO)


    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)


    expect(respuesta.status)
      .toBe(200)

    expect(
      gestorSesion.obtenerAccessToken
    ).toHaveBeenNthCalledWith(

      2,

      {

        forzarRenovacion: true,

        tokenAnterior: TOKEN_ORIGINAL,

      }

    )

    expect(transporte)
      .toHaveBeenCalledTimes(2)

    expect(

      transporte.mock.calls[1][1]
        .headers.get('Authorization')

    ).toBe(`Bearer ${TOKEN_RENOVADO}`)

  })


  test('WH08 - limita la renovacion a un solo reintento', async () => {

    transporte.mockImplementation(
      async () => respuestaExpirada()
    )

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(401)

    expect(transporte)
      .toHaveBeenCalledTimes(2)

    expect(
      gestorSesion.obtenerAccessToken
    ).toHaveBeenCalledTimes(2)

  })


  test('WH09 - no reintenta si falla la renovacion', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    gestorSesion.obtenerAccessToken

      .mockResolvedValueOnce(TOKEN_ORIGINAL)

      .mockRejectedValueOnce(

        new SessionError(

          'Renovacion incierta',

          {

            code: 'TIMEOUT',

            incierto: true,

          }

        )

      )


    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toMatchObject({

      code: 'TIMEOUT',

    })

    expect(transporte)
      .toHaveBeenCalledTimes(1)

  })


  // ====================================================
  // 3. ERRORES DEFINITIVOS Y TEMPORALES
  // ====================================================

  test.each([

    ['WH10', 'SESION_REVOCADA', 401],

    ['WH11', 'CUENTA_BLOQUEADA', 403],

  ])(

    '%s - invalida la sesion ante %s',

    async (id, codigo, status) => {

      transporte.mockResolvedValueOnce(

        crearRespuesta(status, { codigo })

      )

      await expect(

        cliente.apiFetchAutenticado(RUTA)

      ).rejects.toMatchObject({

        code: codigo,

        status,

      })

      expect(

        gestorSesion.invalidarSesion

      ).toHaveBeenCalledWith(

        codigo,

        ID_SESION

      )

      expect(transporte)
        .toHaveBeenCalledTimes(1)

    }

  )


  test('WH12 - conserva la sesion ante permisos insuficientes', async () => {

    transporte.mockResolvedValueOnce(

      crearRespuesta(

        403,

        {

          codigo: 'PERMISOS_INSUFICIENTES',

        }

      )

    )

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(403)

    expect(gestorSesion.invalidarSesion)
      .not.toHaveBeenCalled()

    expect(transporte)
      .toHaveBeenCalledTimes(1)

  })


  test('WH13 - no renueva ante un HTTP 401 generico', async () => {

    transporte.mockResolvedValueOnce(

      crearRespuesta(

        401,

        {

          error: 'No autorizado',

        }

      )

    )

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(401)

    expect(transporte)
      .toHaveBeenCalledTimes(1)

    expect(gestorSesion.obtenerAccessToken)
      .toHaveBeenCalledTimes(1)

  })


  test('WH14 - no reintenta errores HTTP 500', async () => {

    transporte.mockResolvedValueOnce(

      crearRespuesta(

        500,

        {

          error: 'Error interno',

        }

      )

    )

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(500)

    expect(transporte)
      .toHaveBeenCalledTimes(1)

    expect(gestorSesion.invalidarSesion)
      .not.toHaveBeenCalled()

  })


  test('WH15 - no reintenta errores de conectividad', async () => {

    transporte.mockRejectedValueOnce(

      new TypeError('Failed to fetch')

    )

    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toThrow('Failed to fetch')

    expect(transporte)
      .toHaveBeenCalledTimes(1)

    expect(gestorSesion.invalidarSesion)
      .not.toHaveBeenCalled()

  })


  // ====================================================
  // 4. AISLAMIENTO DE IDENTIDADES
  // ====================================================

  test('WH16 - rechaza solicitudes de una identidad anterior', async () => {

    gestorSesion.obtenerAccessToken
      .mockImplementationOnce(async () => {

        entorno.cambiarIdentidad()

        return TOKEN_ORIGINAL

      })

    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toMatchObject({

      code: 'SESION_CAMBIADA',

    })

    expect(transporte)
      .not.toHaveBeenCalled()

  })


  test('WH17 - descarta respuestas de una sesion anterior', async () => {

    transporte.mockImplementationOnce(async () => {

      entorno.cambiarIdentidad()

      return crearRespuesta(

        200,

        {

          datos: 'informacion de la cuenta anterior',

        }

      )

    })

    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toMatchObject({

      code: 'SESION_CAMBIADA',

    })

    expect(transporte)
      .toHaveBeenCalledTimes(1)

  })


  test('WH18 - cancela el reintento si cambia la cuenta', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    gestorSesion.obtenerAccessToken

      .mockResolvedValueOnce(TOKEN_ORIGINAL)

      .mockImplementationOnce(async () => {

        entorno.cambiarIdentidad()

        return TOKEN_RENOVADO

      })


    await expect(

      cliente.apiFetchAutenticado(RUTA)

    ).rejects.toMatchObject({

      code: 'SESION_CAMBIADA',

    })

    expect(transporte)
      .toHaveBeenCalledTimes(1)

  })


  // ====================================================
  // 5. OPERACIONES DE ESCRITURA
  // ====================================================

  test('WH19 - conserva el cuerpo JSON durante el reintento', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    const body = JSON.stringify({

      descripcion: 'Descripcion actualizada',

    })


    const respuesta =
      await cliente.apiFetchAutenticado(

        RUTA,

        {

          method: 'PATCH',

          headers: {

            'Content-Type': 'application/json',

          },

          body,

        }

      )


    expect(respuesta.status)
      .toBe(200)

    expect(transporte)
      .toHaveBeenCalledTimes(2)

    for (const [, opciones] of transporte.mock.calls) {

      expect(opciones.method)
        .toBe('PATCH')

      expect(opciones.body)
        .toBe(body)

    }

  })


  test('WH20 - permite reenviar un FormData reutilizable', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    const body = new FormData()

    body.append(

      'imagen',

      new Blob(

        ['imagen-simulada'],

        { type: 'image/png' }

      ),

      'logo.png'

    )


    const respuesta =
      await cliente.apiFetchAutenticado(

        `${RUTA}/imagenes/logo`,

        {

          method: 'PATCH',

          body,

        }

      )


    expect(respuesta.status)
      .toBe(200)

    expect(transporte)
      .toHaveBeenCalledTimes(2)

    for (const [, opciones] of transporte.mock.calls) {

      expect(opciones.body)
        .toBe(body)

      expect(
        opciones.headers.has('Content-Type')
      ).toBe(false)

    }

  })


  test('WH21 - no reintenta cuerpos no reutilizables', async () => {

    transporte.mockResolvedValueOnce(
      respuestaExpirada()
    )

    const body = new ReadableStream({

      start(controller) {

        controller.close()

      },

    })


    const respuesta =
      await cliente.apiFetchAutenticado(

        RUTA,

        {

          method: 'POST',

          body,

        }

      )


    expect(respuesta.status)
      .toBe(401)

    expect(transporte)
      .toHaveBeenCalledTimes(1)

    expect(gestorSesion.obtenerAccessToken)
      .toHaveBeenCalledTimes(1)

  })


  test('WH22 - conserva los errores de negocio originales', async () => {

    const datos = {

      codigo: 'DATOS_INVALIDOS',

      error: 'La descripcion es obligatoria',

    }

    transporte.mockResolvedValueOnce(

      crearRespuesta(400, datos)

    )

    const respuesta =
      await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
      .toBe(400)

    expect(await respuesta.json())
      .toEqual(datos)

    expect(transporte)
      .toHaveBeenCalledTimes(1)

    expect(gestorSesion.invalidarSesion)
      .not.toHaveBeenCalled()

  })
  // ====================================================
// 6. PROTECCION DE RESPUESTAS TARDIAS
// AUTH-W09.3
// ====================================================

test('WH23 - permite leer el JSON con la identidad vigente', async () => {

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    expect(await respuesta.json())
        .toEqual({

            correcto: true,

        })

})


test('WH24 - rechaza el JSON si cambia la identidad antes de leerlo', async () => {

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    entorno.cambiarIdentidad()

    await expect(
        respuesta.json()
    ).rejects.toMatchObject({

        code: 'SESION_CAMBIADA',

    })

})


test('WH25 - rechaza una lectura JSON interrumpida por un cambio de cuenta', async () => {

    const respuestaOriginal =
        crearRespuesta(200)

    respuestaOriginal.json =
        vi.fn(async () => {

            entorno.cambiarIdentidad()

            return {

                datos:
                    'informacion anterior',

            }

        })

    transporte.mockResolvedValueOnce(
        respuestaOriginal
    )

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    await expect(
        respuesta.json()
    ).rejects.toMatchObject({

        code: 'SESION_CAMBIADA',

    })

})


test('WH26 - protege tambien la lectura de texto', async () => {

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    entorno.cambiarIdentidad()

    await expect(
        respuesta.text()
    ).rejects.toMatchObject({

        code: 'SESION_CAMBIADA',

    })

})


test('WH27 - protege las respuestas clonadas', async () => {

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    const copia =
        respuesta.clone()

    entorno.cambiarIdentidad()

    await expect(
        copia.json()
    ).rejects.toMatchObject({

        code: 'SESION_CAMBIADA',

    })

})


test('WH28 - conserva las propiedades originales de la respuesta', async () => {

    const respuesta =
        await cliente.apiFetchAutenticado(RUTA)

    expect(respuesta.status)
        .toBe(200)

    expect(respuesta.ok)
        .toBe(true)

    expect(
        respuesta.headers.get('Content-Type')
    ).toBe('application/json')

    expect(respuesta.bodyUsed)
        .toBe(false)

    await respuesta.json()

    expect(respuesta.bodyUsed)
        .toBe(true)

})

})
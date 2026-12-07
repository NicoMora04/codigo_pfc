import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from 'vitest'


vi.mock(

  '../../src/services/httpTransport.js',

  () => ({

    httpFetch: vi.fn(),

  })

)


import {
  httpFetch,
} from '../../src/services/httpTransport.js'

import {
  iniciarSesionWeb,
  renovarSesionWeb,
  cerrarSesionWeb,
} from '../../src/services/session/sessionTransport.js'


// ======================================================
// DATOS DE PRUEBA
// ======================================================

function crearSesion() {

  const ahora = Date.now()

  const dia = 86400000

  return {

    token: 'access-token-prueba',

    tokenType: 'Bearer',

    expiresIn: 900,

    sesion: {

      id: '11111111-1111-4111-8111-111111111111',

      expiraEn:
        new Date(ahora + 30 * dia).toISOString(),

      expiraAbsolutaEn:
        new Date(ahora + 90 * dia).toISOString(),

    },

    user: {

      id: '22222222-2222-4222-8222-222222222222',

      email: 'organizacion@example.test',

      rol: 'ORGANIZACION',

    },

  }

}


function respuesta(
  datos,
  status = 200,
  headers = {}
) {

  return new Response(

    JSON.stringify(datos),

    {

      status,

      headers: {

        'Content-Type': 'application/json',

        ...headers,

      },

    }

  )

}


beforeEach(() => {

  httpFetch.mockReset()

})


// ======================================================
// PRUEBAS DEL TRANSPORTE
// ======================================================

describe('AUTH-W09.4 - Transporte de sesiones', () => {

  test('WT01 - envia correctamente las credenciales de login', async () => {

    httpFetch.mockResolvedValueOnce(
      respuesta(crearSesion())
    )

    const resultado = await iniciarSesionWeb(

      ' organizacion@example.test ',

      'PasswordPrueba'

    )

    expect(resultado.user.rol)
      .toBe('ORGANIZACION')

    expect(httpFetch)
      .toHaveBeenCalledTimes(1)

    const [ruta, opciones] =
      httpFetch.mock.calls[0]

    expect(ruta)
      .toBe('/auth/web/login')

    expect(opciones)
      .toMatchObject({

        method: 'POST',

        credentials: 'include',

        cache: 'no-store',

        redirect: 'error',

        referrerPolicy: 'no-referrer',

      })

    expect(JSON.parse(opciones.body))
      .toEqual({

        email: 'organizacion@example.test',

        password: 'PasswordPrueba',

      })

  })


  test('WT02 - renueva utilizando exclusivamente la cookie', async () => {

    httpFetch.mockResolvedValueOnce(
      respuesta(crearSesion())
    )

    await renovarSesionWeb()

    const [ruta, opciones] =
      httpFetch.mock.calls[0]

    expect(ruta)
      .toBe('/auth/web/refresh')

    expect(opciones.credentials)
      .toBe('include')

    expect(JSON.parse(opciones.body))
      .toEqual({})

  })


  test('WT03 - cierra la sesion utilizando la cookie', async () => {

    httpFetch.mockResolvedValueOnce(

      respuesta({

        cerrada: true,

      })

    )

    expect(await cerrarSesionWeb())
      .toEqual({

        cerrada: true,

      })

    const [ruta, opciones] =
      httpFetch.mock.calls[0]

    expect(ruta)
      .toBe('/auth/web/logout')

    expect(opciones.credentials)
      .toBe('include')

    expect(JSON.parse(opciones.body))
      .toEqual({})

  })


  test('WT04 - rechaza respuestas que exponen el Refresh Token', async () => {

    httpFetch.mockResolvedValueOnce(

      respuesta({

        ...crearSesion(),

        refreshToken: 'token-no-permitido',

      })

    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      code: 'RESPUESTA_SESION_INVALIDA',

      incierto: true,

    })

  })


  test('WT05 - rechaza respuestas con roles no autorizados', async () => {

    const sesion = crearSesion()

    sesion.user.rol = 'VOLUNTARIO'

    httpFetch.mockResolvedValueOnce(
      respuesta(sesion)
    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      code: 'RESPUESTA_SESION_INVALIDA',

      incierto: true,

    })

  })


  test('WT06 - conserva el codigo de una sesion revocada', async () => {

    httpFetch.mockResolvedValueOnce(

      respuesta(

        {

          codigo: 'SESION_REVOCADA',

          error: 'Sesion revocada',

        },

        401

      )

    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      code: 'SESION_REVOCADA',

      status: 401,

      incierto: false,

    })

  })


  test('WT07 - interpreta Retry-After', async () => {

    httpFetch.mockResolvedValueOnce(

      respuesta(

        {},

        429,

        {

          'Retry-After': '60',

        }

      )

    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      code: 'RATE_LIMIT',

      status: 429,

      retryAfter: 60,

      incierto: false,

    })

  })


  test('WT08 - considera inciertos los errores internos', async () => {

    httpFetch.mockResolvedValueOnce(
      respuesta({}, 500)
    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      status: 500,

      incierto: true,

    })

    expect(httpFetch)
      .toHaveBeenCalledTimes(1)

  })


  test('WT09 - no reintenta automaticamente errores de conexion', async () => {

    httpFetch.mockRejectedValueOnce(

      new TypeError('Failed to fetch')

    )

    await expect(
      renovarSesionWeb()
    ).rejects.toMatchObject({

      code: 'ERROR_CONEXION',

      incierto: true,

    })

    expect(httpFetch)
      .toHaveBeenCalledTimes(1)

  })


  test('WT10 - exige confirmacion explicita del logout', async () => {

    httpFetch.mockResolvedValueOnce(

      respuesta({

        cerrada: false,

      })

    )

    await expect(
      cerrarSesionWeb()
    ).rejects.toMatchObject({

      code: 'CIERRE_SESION_INCIERTO',

      incierto: true,

    })

  })

})
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
} from 'vitest'

import {
  crearGestorSesiones,
  ESTADOS_SESION,
} from '../../src/services/session/sessionManagerCore.js'

import {
  SessionError,
} from '../../src/services/session/sessionErrors.js'


// ======================================================
// DATOS DE PRUEBA
// AUTH-W09.1
// ======================================================

const ID_SESION_A =
  '11111111-1111-4111-8111-111111111111'

const ID_SESION_B =
  '22222222-2222-4222-8222-222222222222'

const INICIO =
  Date.parse('2026-12-07T12:00:00Z')

const DIA =
  24 * 60 * 60 * 1000


function crearResultado({
  idSesion = ID_SESION_A,
  token = 'access-token-a',
  expiresIn = 900,
} = {}) {

  return {

    token,

    tokenType: 'Bearer',

    expiresIn,

    sesion: {

      id: idSesion,

      expiraEn:
        new Date(INICIO + 30 * DIA).toISOString(),

      expiraAbsolutaEn:
        new Date(INICIO + 90 * DIA).toISOString(),

    },

    user: {

      id: `usuario-${idSesion}`,

      email: 'organizacion@example.test',

      rol: 'ORGANIZACION',

    },

  }

}


// ======================================================
// INFRAESTRUCTURA DE PRUEBAS
// ======================================================

function crearEntorno(estadoInicial = null) {

  let compartido = estadoInicial

  let tiempo = INICIO

  let contador = 0

  let cola = Promise.resolve()


  const transporte = {

    login: vi.fn().mockResolvedValue(
      crearResultado()
    ),

    refresh: vi.fn().mockResolvedValue(
      crearResultado({
        token: 'access-token-renovado',
      })
    ),

    logout: vi.fn().mockResolvedValue({
      cerrada: true,
    }),

  }


  const almacenamiento = {

    leer: vi.fn(() => {

      return compartido
        ? { ...compartido }
        : null

    }),

    escribir: vi.fn((registro) => {

      compartido = { ...registro }

      return compartido

    }),

  }


  const coordinador = {

    publicar: vi.fn(),

    ejecutar: vi.fn((operacion) => {

      const resultado =
        cola.then(operacion)

      cola = resultado.catch(() => {})

      return resultado

    }),

  }


  function crearGestor() {

    return crearGestorSesiones({

      transporte,

      almacenamiento,

      coordinador,

      ahora: () => tiempo,

      generarId: () => {

        contador += 1

        return `operacion-${contador}`

      },

    })

  }


  return {

    gestor: crearGestor(),

    crearGestor,

    transporte,

    almacenamiento,

    coordinador,

    avanzarTiempo(ms) {

      tiempo += ms

    },

    obtenerCompartido() {

      return compartido

    },

    cambiarCompartido(registro) {

      compartido = registro

    },

  }

}


// ======================================================
// PRUEBAS DEL GESTOR
// ======================================================

describe('AUTH-W09.1 - Gestor de sesiones web', () => {

  let entorno
  let gestor
  let transporte

  beforeEach(() => {

    entorno = crearEntorno()

    gestor = entorno.gestor

    transporte = entorno.transporte

  })


  // ====================================================
  // 1. ESTADO INICIAL Y LOGIN
  // ====================================================

  test('WG01 - inicia sin credenciales', () => {

    expect(gestor.obtenerEstado())
      .toMatchObject({

        estado: ESTADOS_SESION.SIN_SESION,

        autenticada: false,

        usuario: null,

        inicializada: false,

      })

  })


  test('WG02 - inicia sesion correctamente', async () => {

    const usuario =
      await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
      )

    expect(usuario.rol)
      .toBe('ORGANIZACION')

    expect(gestor.obtenerEstado())
      .toMatchObject({

        estado: ESTADOS_SESION.AUTENTICADA,

        autenticada: true,

        inicializada: true,

        idSesion: ID_SESION_A,

      })

    expect(transporte.login)
      .toHaveBeenCalledTimes(1)

  })


  test('WG03 - escribe el marcador antes del login', async () => {

    transporte.login.mockImplementationOnce(
      async () => {

        expect(entorno.obtenerCompartido())
          .toMatchObject({

            estado: 'LOGIN_PENDIENTE',

          })

        return crearResultado()

      }
    )

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    expect(entorno.obtenerCompartido())
      .toMatchObject({

        estado: 'ACTIVA',

        idSesion: ID_SESION_A,

      })

  })


  test('WG04 - no persiste tokens ni contrasenas', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const escrituras = JSON.stringify(

      entorno.almacenamiento.escribir.mock.calls

    )

    expect(escrituras)
      .not.toContain('access-token-a')

    expect(escrituras)
      .not.toContain('PasswordPrueba')

    expect(escrituras)
      .not.toContain('organizacion@example.test')

  })


  test('WG05 - rechaza credenciales incorrectas', async () => {

    transporte.login.mockRejectedValueOnce(

      new SessionError(

        'Credenciales incorrectas',

        {

          code: 'CREDENCIALES_INVALIDAS',

          status: 401,

        }

      )

    )

    await expect(

      gestor.iniciarSesion(
        'organizacion@example.test',
        'incorrecta'
      )

    ).rejects.toMatchObject({

      code: 'CREDENCIALES_INVALIDAS',

    })

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(entorno.obtenerCompartido().estado)
      .toBe('SIN_SESION')

  })


  // ====================================================
  // 2. RESTAURACION
  // ====================================================

  test('WG06 - restaura una sesion existente', async () => {

    entorno.cambiarCompartido({

      estado: 'ACTIVA',

      idSesion: ID_SESION_A,

    })

    await gestor.restaurarSesion()

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

    expect(gestor.obtenerEstado().autenticada)
      .toBe(true)

  })


  test('WG07 - no restaura una sesion cerrada', async () => {

    entorno.cambiarCompartido({

      estado: 'SIN_SESION',

      idSesion: null,

    })

    await gestor.restaurarSesion()

    expect(transporte.refresh)
      .not.toHaveBeenCalled()

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(gestor.obtenerEstado().inicializada)
      .toBe(true)

  })


  test('WG08 - no repite la restauracion inicial', async () => {

    await gestor.restaurarSesion()

    await gestor.restaurarSesion()

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

  })


  // ====================================================
  // 3. RENOVACION
  // ====================================================

  test('WG09 - entrega el Access Token vigente', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    expect(await gestor.obtenerAccessToken())
      .toBe('access-token-a')

    expect(transporte.refresh)
      .not.toHaveBeenCalled()

  })


  test('WG10 - renueva preventivamente antes del vencimiento', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    entorno.avanzarTiempo(875000)

    expect(await gestor.obtenerAccessToken())
      .toBe('access-token-renovado')

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

  })


  test('WG11 - comparte renovaciones simultaneas', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const resultados = await Promise.all([

      gestor.renovarSesion(),

      gestor.renovarSesion(),

      gestor.renovarSesion(),

    ])

    expect(resultados).toEqual([

      'access-token-renovado',

      'access-token-renovado',

      'access-token-renovado',

    ])

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

  })


  test('WG12 - no renueva nuevamente un token ya reemplazado', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    await gestor.renovarSesion()

    const token = await gestor.obtenerAccessToken({

      forzarRenovacion: true,

      tokenAnterior: 'access-token-a',

    })

    expect(token)
      .toBe('access-token-renovado')

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

  })


  test('WG13 - conserva la identidad durante una renovacion', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const identidad =
      gestor.obtenerIdentidadSesion()

    await gestor.renovarSesion()

    expect(
      gestor.esIdentidadSesionVigente(identidad)
    ).toBe(true)

  })


  // ====================================================
  // 4. REVOCACION Y ERRORES
  // ====================================================

  test.each([

    ['WG14', 'SESION_REVOCADA'],

    ['WG15', 'REFRESH_TOKEN_REUTILIZADO'],

    ['WG16', 'CUENTA_BLOQUEADA'],

    ['WG17', 'SESION_EXPIRADA'],

  ])(
    '%s - invalida la sesion ante %s',

    async (id, code) => {

      await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
      )

      transporte.refresh.mockRejectedValueOnce(

        new SessionError(

          'Sesion invalidada',

          {

            code,

            status:
              code === 'CUENTA_BLOQUEADA'
                ? 403
                : 401,

          }

        )

      )

      await expect(
        gestor.renovarSesion()
      ).rejects.toMatchObject({ code })

      expect(gestor.obtenerEstado().autenticada)
        .toBe(false)

      expect(entorno.obtenerCompartido().estado)
        .toBe('SIN_SESION')

    }

  )


  test('WG18 - respeta Retry-After', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    transporte.refresh.mockRejectedValueOnce(

      new SessionError(

        'Demasiadas solicitudes',

        {

          code: 'RATE_LIMIT',

          status: 429,

          retryAfter: 60,

        }

      )

    )

    await expect(
      gestor.renovarSesion()
    ).rejects.toMatchObject({

      code: 'RATE_LIMIT',

    })

    await expect(
      gestor.renovarSesion()
    ).rejects.toMatchObject({

      code: 'RATE_LIMIT',

    })

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

    expect(gestor.obtenerEstado().autenticada)
      .toBe(true)

    entorno.avanzarTiempo(61000)

    await gestor.renovarSesion()

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(2)

  })


  test('WG19 - no repite una renovacion incierta', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    transporte.refresh.mockRejectedValueOnce(

      new SessionError(

        'Respuesta perdida',

        {

          code: 'TIMEOUT',

          incierto: true,

        }

      )

    )

    await expect(
      gestor.renovarSesion()
    ).rejects.toMatchObject({

      code: 'TIMEOUT',

    })

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(entorno.obtenerCompartido().estado)
      .toBe('INCIERTA')

    await expect(
      gestor.renovarSesion()
    ).rejects.toMatchObject({

      code: 'SESION_INCIERTA',

    })

    expect(transporte.refresh)
      .toHaveBeenCalledTimes(1)

  })


  test.each([

    ['WG20', 'RENOVACION_PENDIENTE'],

    ['WG21', 'LOGIN_PENDIENTE'],

    ['WG22', 'CIERRE_PENDIENTE'],

    ['WG23', 'INCIERTA'],

  ])(
    '%s - bloquea restauraciones ante %s',

    async (id, estado) => {

      entorno.cambiarCompartido({

        estado,

        idSesion: ID_SESION_A,

      })

      await gestor.restaurarSesion()

      expect(transporte.refresh)
        .not.toHaveBeenCalled()

      expect(gestor.obtenerEstado().autenticada)
        .toBe(false)

      expect(entorno.obtenerCompartido().estado)
        .toBe('INCIERTA')

    }

  )


  // ====================================================
  // 5. CIERRE DE SESION
  // ====================================================

  test('WG24 - revoca la sesion y limpia las credenciales', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    await gestor.cerrarSesion()

    expect(transporte.logout)
      .toHaveBeenCalledTimes(1)

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(entorno.obtenerCompartido().estado)
      .toBe('SIN_SESION')

    expect(gestor.obtenerIdentidadSesion())
      .toBeNull()

  })


  test('WG25 - no restaura una sesion despues del logout', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    await gestor.cerrarSesion()

    const nuevoGestor =
      entorno.crearGestor()

    await nuevoGestor.restaurarSesion()

    expect(transporte.refresh)
      .not.toHaveBeenCalled()

    expect(nuevoGestor.obtenerEstado().autenticada)
      .toBe(false)

  })


  test('WG26 - registra un cierre de resultado incierto', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    transporte.logout.mockRejectedValueOnce(

      new SessionError(

        'No se pudo confirmar el cierre',

        {

          code: 'ERROR_CONEXION',

          incierto: true,

        }

      )

    )

    await expect(
      gestor.cerrarSesion()
    ).rejects.toMatchObject({

      code: 'ERROR_CONEXION',

    })

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(entorno.obtenerCompartido().estado)
      .toBe('INCIERTA')

  })


  // ====================================================
  // 6. AISLAMIENTO DE IDENTIDADES
  // ====================================================

  test('WG27 - invalida la identidad de una cuenta anterior', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const identidadAnterior =
      gestor.obtenerIdentidadSesion()

    transporte.login.mockResolvedValueOnce(

      crearResultado({

        idSesion: ID_SESION_B,

        token: 'access-token-b',

      })

    )

    await gestor.iniciarSesion(
      'otra@example.test',
      'PasswordPrueba'
    )

    expect(

      gestor.esIdentidadSesionVigente(
        identidadAnterior
      )

    ).toBe(false)

    expect(gestor.obtenerEstado().idSesion)
      .toBe(ID_SESION_B)

  })


  test('WG28 - no invalida una sesion diferente', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const resultado = await gestor.invalidarSesion(

      'SESION_REVOCADA',

      ID_SESION_B

    )

    expect(resultado)
      .toBe(false)

    expect(gestor.obtenerEstado().autenticada)
      .toBe(true)

  })


  test('WG29 - detecta un cambio de cuenta en otra pestana', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const identidad =
      gestor.obtenerIdentidadSesion()

    entorno.cambiarCompartido({

      estado: 'ACTIVA',

      idSesion: ID_SESION_B,

    })

    gestor.sincronizarEstadoCompartido()

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

    expect(
      gestor.esIdentidadSesionVigente(identidad)
    ).toBe(false)

  })


  test('WG30 - detecta el logout realizado en otra pestana', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    entorno.cambiarCompartido({

      estado: 'SIN_SESION',

      idSesion: null,

    })

    gestor.sincronizarEstadoCompartido()

    expect(gestor.obtenerEstado().autenticada)
      .toBe(false)

  })


  // ====================================================
  // 7. SUSCRIPCIONES REACTIVAS
  // ====================================================

  test('WG31 - notifica cambios de autenticacion', async () => {

    const listener = vi.fn()

    const cancelar =
      gestor.suscribir(listener)

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    expect(listener)
      .toHaveBeenCalled()

    cancelar()

    listener.mockClear()

    await gestor.cerrarSesion()

    expect(listener)
      .not.toHaveBeenCalled()

  })


  test('WG32 - no expone credenciales en el estado reactivo', async () => {

    await gestor.iniciarSesion(
      'organizacion@example.test',
      'PasswordPrueba'
    )

    const estado =
      gestor.obtenerEstado()

    expect(estado)
      .not.toHaveProperty('token')

    expect(estado)
      .not.toHaveProperty('refreshToken')

    expect(estado)
      .not.toHaveProperty('password')

  })

  // ====================================================
// 8. CONCURRENCIA Y FALLOS DE ALMACENAMIENTO
// AUTH-W09.3
// ====================================================

test('WG33 - conserva el error original de una renovacion incierta', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    transporte.refresh.mockRejectedValueOnce(

        new SessionError(

            'Tiempo de espera agotado',

            {
                code: 'TIMEOUT',
                incierto: true,
            }

        )

    )

    await expect(
        gestor.renovarSesion()
    ).rejects.toMatchObject({

        code: 'TIMEOUT',

    })

    expect(gestor.obtenerEstado())
        .toMatchObject({

            estado:
                ESTADOS_SESION.RENOVACION_INCIERTA,

            ultimoError:
                'TIMEOUT',

            autenticada:
                false,

        })

})


test('WG34 - conserva la identidad durante una renovacion externa', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    const identidad =
        gestor.obtenerIdentidadSesion()

    entorno.cambiarCompartido({

        estado:
            'RENOVACION_PENDIENTE',

        idSesion:
            ID_SESION_A,

    })

    expect(

        gestor.esIdentidadSesionVigente(
            identidad
        )

    ).toBe(true)

})


test('WG35 - rechaza la identidad ante un cierre externo pendiente', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    const identidad =
        gestor.obtenerIdentidadSesion()

    entorno.cambiarCompartido({

        estado:
            'CIERRE_PENDIENTE',

        idSesion:
            ID_SESION_A,

    })

    expect(

        gestor.esIdentidadSesionVigente(
            identidad
        )

    ).toBe(false)

})


test('WG36 - elimina credenciales locales si falla el marcador de logout', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    entorno.almacenamiento.escribir
        .mockImplementationOnce(() => {

            throw new SessionError(

                'Almacenamiento no disponible',

                {
                    code: 'ERROR_ALMACENAMIENTO',
                }

            )

        })

    await expect(
        gestor.cerrarSesion()
    ).rejects.toMatchObject({

        code:
            'ERROR_ALMACENAMIENTO',

    })

    expect(gestor.obtenerEstado())
        .toMatchObject({

            estado:
                ESTADOS_SESION.ERROR_ALMACENAMIENTO,

            autenticada:
                false,

        })

    expect(gestor.obtenerIdentidadSesion())
        .toBeNull()

    expect(transporte.logout)
        .not.toHaveBeenCalled()

})


test('WG37 - serializa renovaciones entre dos gestores', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    const gestorB =
        entorno.crearGestor()

    await gestorB.restaurarSesion()

    transporte.refresh.mockClear()

    let solicitudesActivas = 0

    let maximoSimultaneo = 0

    transporte.refresh.mockImplementation(
        async () => {

            solicitudesActivas += 1

            maximoSimultaneo = Math.max(

                maximoSimultaneo,

                solicitudesActivas

            )

            try {

                await new Promise(
                    resolve => setTimeout(resolve, 10)
                )

                return crearResultado({

                    token:
                        'token-renovado',

                })

            } finally {

                solicitudesActivas -= 1

            }

        }
    )

    await Promise.all([

        gestor.renovarSesion(),

        gestorB.renovarSesion(),

    ])

    expect(maximoSimultaneo)
        .toBe(1)

    expect(transporte.refresh)
        .toHaveBeenCalledTimes(2)

    expect(gestor.obtenerEstado().autenticada)
        .toBe(true)

    expect(gestorB.obtenerEstado().autenticada)
        .toBe(true)

})


test('WG38 - una pestaña antigua no renueva la sesion de otra cuenta', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    entorno.cambiarCompartido({

        estado: 'ACTIVA',

        idSesion: ID_SESION_B,

    })

    await expect(
        gestor.renovarSesion()
    ).rejects.toMatchObject({

        code: 'SESION_CAMBIADA',

    })

    expect(transporte.refresh)
        .not.toHaveBeenCalled()

    expect(gestor.obtenerEstado().autenticada)
        .toBe(false)

    expect(entorno.obtenerCompartido().idSesion)
        .toBe(ID_SESION_B)

})


test('WG39 - impide restaurar una renovacion interrumpida desde otra pestaña', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    entorno.cambiarCompartido({

        estado:
            'RENOVACION_PENDIENTE',

        idSesion:
            ID_SESION_A,

        idOperacion:
            'operacion-interrumpida',

    })

    const gestorB =
        entorno.crearGestor()

    await gestorB.restaurarSesion()

    expect(transporte.refresh)
        .not.toHaveBeenCalled()

    expect(gestorB.obtenerEstado().autenticada)
        .toBe(false)

    expect(entorno.obtenerCompartido().estado)
        .toBe('INCIERTA')

})


test('WG40 - una pestaña antigua no cierra la sesion de otra cuenta', async () => {

    await gestor.iniciarSesion(
        'organizacion@example.test',
        'PasswordPrueba'
    )

    entorno.cambiarCompartido({

        estado: 'ACTIVA',

        idSesion: ID_SESION_B,

    })

    const resultado =
        await gestor.cerrarSesion()

    expect(resultado).toMatchObject({

        cerrada: false,

        sesionCambiada: true,

    })

    expect(transporte.logout)
        .not.toHaveBeenCalled()

    expect(entorno.obtenerCompartido().idSesion)
        .toBe(ID_SESION_B)

})

})
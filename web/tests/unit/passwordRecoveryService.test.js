import {
    describe,
    it,
    expect,
    vi,
} from 'vitest'

import {
    http,
    HttpResponse,
} from 'msw'

import {
    server,
} from '../mocks/server.js'

import {
    PasswordRecoveryError,
    validarEnlaceRecuperacion,
    solicitarRecuperacionPassword,
    restablecerPassword,
} from '../../src/services/passwordRecoveryService.js'


// ======================================================
// CONFIGURACION DE PRUEBAS
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

const TOKEN_VALIDO = 'a'.repeat(64)

const PASSWORD = 'Prueba123'

const EMAIL = 'prueba@example.com'

const VALIDATE_URL = '*/auth/validate-reset-token'

const FORGOT_URL = '*/auth/forgot-password'

const RESET_URL = '*/auth/reset-password'


const MENSAJE_RECUPERACION =
    'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.'

const MENSAJE_RESTABLECIMIENTO =
    'Contraseña actualizada correctamente'


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function responderJson(url, data, status = 200, headers = {}) {

    server.use(

        http.post(url, () => {

            return HttpResponse.json(data, {

                status,

                headers,

            })

        })

    )

}


// ======================================================
// 1. VALIDACION ANTICIPADA DEL ENLACE
// ======================================================

describe('Validación del enlace de recuperación', () => {

    it('SR-01 - reconoce un enlace válido', async () => {

        responderJson(VALIDATE_URL, {
            valido: true,
        })

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).resolves.toEqual({

            valido: true,

        })

    })


    it('SR-02 - reconoce un enlace no disponible', async () => {

        responderJson(
            VALIDATE_URL,
            { valido: false },
            400
        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).resolves.toEqual({

            valido: false,

        })

    })


    it.each([

        null,

        undefined,

        '',

        'prueba',

        'a'.repeat(63),

        'a'.repeat(65),

        'g'.repeat(64),

        'A'.repeat(64),

        123456,

        {},

    ])(

        'SR-03 - rechaza localmente un token incorrecto: %j',

        async token => {

            const fetchSpy = vi.spyOn(globalThis, 'fetch')

            await expect(

                validarEnlaceRecuperacion(token)

            ).resolves.toEqual({

                valido: false,

            })

            expect(fetchSpy).not.toHaveBeenCalled()

        }

    )


    it('SR-04 - envía el token mediante una solicitud POST JSON', async () => {

        let solicitudRecibida

        server.use(

            http.post(VALIDATE_URL, async ({ request }) => {

                solicitudRecibida = {

                    method: request.method,

                    body: await request.json(),

                    contentType: request.headers.get('Content-Type'),

                }

                return HttpResponse.json({

                    valido: true,

                })

            })

        )

        await validarEnlaceRecuperacion(TOKEN_VALIDO)

        expect(solicitudRecibida).toEqual({

            method: 'POST',

            body: {

                token: TOKEN_VALIDO,

            },

            contentType: 'application/json',

        })

    })


    it.each([

        {},

        { valido: 'true' },

        { valido: 1 },

        { valido: null },

    ])(

        'SR-05 - rechaza una respuesta de validación inesperada: %j',

        async respuesta => {

            responderJson(VALIDATE_URL, respuesta)

            await expect(

                validarEnlaceRecuperacion(TOKEN_VALIDO)

            ).rejects.toMatchObject({

                code: 'INVALID_RESPONSE',

            })

        }

    )


    it('SR-06 - distingue un error HTTP 400 de un enlace inválido', async () => {

        responderJson(

            VALIDATE_URL,

            { error: 'Solicitud incorrecta' },

            400

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            status: 400,

            code: 'REQUEST_ERROR',

            message: 'Solicitud incorrecta',

        })

    })

})


// ======================================================
// 2. SOLICITUD DE RECUPERACION
// ======================================================

describe('Solicitud de recuperación de contraseña', () => {

    it('SR-07 - reconoce una solicitud procesada correctamente', async () => {

        responderJson(FORGOT_URL, {

            message: MENSAJE_RECUPERACION,

            vigencia_minutos: 15,

        })

        await expect(

            solicitarRecuperacionPassword(EMAIL)

        ).resolves.toEqual({

            message: MENSAJE_RECUPERACION,

            vigenciaMinutos: 15,

        })

    })


    it('SR-08 - normaliza los espacios exteriores del correo', async () => {

        let body

        server.use(

            http.post(FORGOT_URL, async ({ request }) => {

                body = await request.json()

                return HttpResponse.json({

                    message: MENSAJE_RECUPERACION,

                    vigencia_minutos: 15,

                })

            })

        )

        await solicitarRecuperacionPassword(

            `  ${EMAIL}  `

        )

        expect(body).toEqual({

            email: EMAIL,

        })

    })


    it('SR-09 - obtiene dinámicamente la vigencia del enlace', async () => {

        responderJson(FORGOT_URL, {

            message: MENSAJE_RECUPERACION,

            vigencia_minutos: 20,

        })

        const resultado = await solicitarRecuperacionPassword(

            EMAIL

        )

        expect(resultado.vigenciaMinutos).toBe(20)

    })


    it.each([

        undefined,

        null,

        0,

        -5,

        1.5,

        '15',

    ])(

        'SR-10 - utiliza vigencia genérica ante un valor incorrecto: %j',

        async vigencia => {

            responderJson(FORGOT_URL, {

                message: MENSAJE_RECUPERACION,

                vigencia_minutos: vigencia,

            })

            const resultado =

                await solicitarRecuperacionPassword(EMAIL)

            expect(resultado.vigenciaMinutos).toBeNull()

        }

    )


    it.each([

        {},

        { message: '' },

        { message: 'Respuesta inesperada' },

    ])(

        'SR-11 - no confirma solicitudes con respuestas incorrectas: %j',

        async respuesta => {

            responderJson(FORGOT_URL, respuesta)

            await expect(

                solicitarRecuperacionPassword(EMAIL)

            ).rejects.toMatchObject({

                code: 'INVALID_RESPONSE',

            })

        }

    )


    it('SR-12 - conserva un mensaje de error de validación del servidor', async () => {

        responderJson(

            FORGOT_URL,

            { error: 'El correo no es válido' },

            400

        )

        await expect(

            solicitarRecuperacionPassword(EMAIL)

        ).rejects.toMatchObject({

            status: 400,

            code: 'REQUEST_ERROR',

            message: 'El correo no es válido',

        })

    })

})


// ======================================================
// 3. RESTABLECIMIENTO DE CONTRASENA
// ======================================================

describe('Restablecimiento de contraseña', () => {

    it('SR-13 - reconoce una actualización exitosa', async () => {

        responderJson(RESET_URL, {

            message: MENSAJE_RESTABLECIMIENTO,

        })

        await expect(

            restablecerPassword(TOKEN_VALIDO, PASSWORD)

        ).resolves.toEqual({

            message: MENSAJE_RESTABLECIMIENTO,

        })

    })


    it('SR-14 - envía exclusivamente el token y la nueva contraseña', async () => {

        let body

        server.use(

            http.post(RESET_URL, async ({ request }) => {

                body = await request.json()

                return HttpResponse.json({

                    message: MENSAJE_RESTABLECIMIENTO,

                })

            })

        )

        await restablecerPassword(

            TOKEN_VALIDO,

            PASSWORD

        )

        expect(body).toEqual({

            token: TOKEN_VALIDO,

            nuevaPassword: PASSWORD,

        })

    })


    it('SR-15 - conserva exactamente la contraseña ingresada', async () => {

        const passwordConEspacios = '  Prueba123  '

        let body

        server.use(

            http.post(RESET_URL, async ({ request }) => {

                body = await request.json()

                return HttpResponse.json({

                    message: MENSAJE_RESTABLECIMIENTO,

                })

            })

        )

        await restablecerPassword(

            TOKEN_VALIDO,

            passwordConEspacios

        )

        expect(body.nuevaPassword).toBe(

            passwordConEspacios

        )

    })


    it.each([

        {},

        { message: '' },

        { message: 'Operación desconocida' },

        { success: true },

    ])(

        'SR-16 - no confirma un restablecimiento con respuesta inesperada: %j',

        async respuesta => {

            responderJson(RESET_URL, respuesta)

            await expect(

                restablecerPassword(TOKEN_VALIDO, PASSWORD)

            ).rejects.toMatchObject({

                code: 'INVALID_RESPONSE',

            })

        }

    )


    it('SR-17 - conserva el rechazo de un enlace expirado', async () => {

        responderJson(

            RESET_URL,

            {

                error: 'El enlace de recuperación es inválido o ha expirado.',

            },

            400

        )

        await expect(

            restablecerPassword(TOKEN_VALIDO, PASSWORD)

        ).rejects.toMatchObject({

            status: 400,

            code: 'REQUEST_ERROR',

        })

    })

})


// ======================================================
// 4. LIMITACION DE SOLICITUDES HTTP
// ======================================================

describe('Limitación HTTP 429', () => {

    it('SR-18 - identifica la limitación temporal', async () => {

        responderJson(

            VALIDATE_URL,

            { error: 'Demasiadas solicitudes' },

            429,

            { 'Retry-After': '45' }

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            status: 429,

            code: 'RATE_LIMIT',

            retryAfter: 45,

        })

    })


    it('SR-19 - interpreta Retry-After como una fecha HTTP', async () => {

        vi.spyOn(Date, 'now').mockReturnValue(

            Date.parse('2026-01-01T12:00:00Z')

        )

        responderJson(

            VALIDATE_URL,

            {},

            429,

            {

                'Retry-After':

                    'Thu, 01 Jan 2026 12:00:30 GMT',

            }

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            code: 'RATE_LIMIT',

            retryAfter: 30,

        })

    })


    it('SR-20 - admite una respuesta sin encabezado Retry-After', async () => {

        responderJson(FORGOT_URL, {}, 429)

        await expect(

            solicitarRecuperacionPassword(EMAIL)

        ).rejects.toMatchObject({

            status: 429,

            code: 'RATE_LIMIT',

            retryAfter: null,

        })

    })


    it('SR-21 - ignora un encabezado Retry-After incorrecto', async () => {

        responderJson(

            VALIDATE_URL,

            {},

            429,

            { 'Retry-After': 'desconocido' }

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            code: 'RATE_LIMIT',

            retryAfter: null,

        })

    })


    it('SR-22 - no genera tiempos negativos para fechas vencidas', async () => {

        vi.spyOn(Date, 'now').mockReturnValue(

            Date.parse('2026-01-01T12:00:00Z')

        )

        responderJson(

            VALIDATE_URL,

            {},

            429,

            {

                'Retry-After':

                    'Thu, 01 Jan 2026 11:59:30 GMT',

            }

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            code: 'RATE_LIMIT',

            retryAfter: 0,

        })

    })

})


// ======================================================
// 5. ERRORES HTTP Y RESPUESTAS INESPERADAS
// ======================================================

describe('Errores del servicio', () => {

    it.each([

        500,

        502,

        503,

        504,

    ])(

        'SR-23 - identifica correctamente HTTP %i',

        async status => {

            responderJson(

                VALIDATE_URL,

                { error: 'Error interno' },

                status

            )

            await expect(

                validarEnlaceRecuperacion(TOKEN_VALIDO)

            ).rejects.toMatchObject({

                status,

                code: 'SERVICE_ERROR',

            })

        }

    )


    it('SR-24 - controla un error HTTP 500 al restablecer', async () => {

        responderJson(RESET_URL, {}, 500)

        await expect(

            restablecerPassword(TOKEN_VALIDO, PASSWORD)

        ).rejects.toMatchObject({

            status: 500,

            code: 'SERVICE_ERROR',

        })

    })


    it('SR-25 - controla un error HTTP 503 al solicitar recuperación', async () => {

        responderJson(FORGOT_URL, {}, 503)

        await expect(

            solicitarRecuperacionPassword(EMAIL)

        ).rejects.toMatchObject({

            status: 503,

            code: 'SERVICE_ERROR',

        })

    })


    it('SR-26 - rechaza una respuesta HTML recibida con HTTP 200', async () => {

        server.use(

            http.post(RESET_URL, () => {

                return new HttpResponse(

                    '<html>Error inesperado</html>',

                    {

                        status: 200,

                        headers: {

                            'Content-Type': 'text/html',

                        },

                    }

                )

            })

        )

        await expect(

            restablecerPassword(TOKEN_VALIDO, PASSWORD)

        ).rejects.toMatchObject({

            code: 'INVALID_RESPONSE',

        })

    })


    it.each([

        null,

        [],

        'respuesta',

        123,

        true,

    ])(

        'SR-27 - rechaza JSON que no representa un objeto válido: %j',

        async respuesta => {

            responderJson(RESET_URL, respuesta)

            await expect(

                restablecerPassword(TOKEN_VALIDO, PASSWORD)

            ).rejects.toMatchObject({

                code: 'INVALID_RESPONSE',

            })

        }

    )

})


// ======================================================
// 6. RED, TIMEOUT Y CANCELACION
// ======================================================

describe('Conectividad y cancelación', () => {

    it('SR-28 - identifica una falla de conexión', async () => {

        server.use(

            http.post(VALIDATE_URL, () => {

                return HttpResponse.error()

            })

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toMatchObject({

            code: 'NETWORK_ERROR',

        })

    })


    it('SR-29 - distingue un timeout de una cancelación externa', async () => {

        vi.spyOn(globalThis, 'fetch').mockImplementation(

            (_url, options) => {

                return new Promise((resolve, reject) => {

                    const signal = options.signal

                    const cancelar = () => {

                        reject(

                            new DOMException(

                                'Solicitud cancelada',

                                'AbortError'

                            )

                        )

                    }

                    if (signal.aborted) {

                        cancelar()

                        return

                    }

                    signal.addEventListener(

                        'abort',

                        cancelar,

                        { once: true }

                    )

                })

            }

        )

        await expect(

            validarEnlaceRecuperacion(

                TOKEN_VALIDO,

                { timeoutMs: 50 }

            )

        ).rejects.toMatchObject({

            code: 'TIMEOUT',

        })

    })


    it('SR-30 - admite una señal previamente cancelada', async () => {

        const controller = new AbortController()

        controller.abort()

        await expect(

            validarEnlaceRecuperacion(

                TOKEN_VALIDO,

                { signal: controller.signal }

            )

        ).rejects.toMatchObject({

            code: 'ABORTED',

        })

    })


    it('SR-31 - permite cancelar una operación en curso', async () => {

        const controller = new AbortController()

        vi.spyOn(globalThis, 'fetch').mockImplementation(

            (_url, options) => {

                return new Promise((resolve, reject) => {

                    const signal = options.signal

                    const cancelar = () => {

                        reject(

                            new DOMException(

                                'Solicitud cancelada',

                                'AbortError'

                            )

                        )

                    }

                    if (signal.aborted) {

                        cancelar()

                        return

                    }

                    signal.addEventListener(

                        'abort',

                        cancelar,

                        { once: true }

                    )

                })

            }

        )

        const operacion = validarEnlaceRecuperacion(

            TOKEN_VALIDO,

            { signal: controller.signal }

        )

        const comprobacion = expect(

            operacion

        ).rejects.toMatchObject({

            code: 'ABORTED',

        })

        controller.abort()

        await comprobacion

    })

})


// ======================================================
// 7. SEGURIDAD Y CONTRATO DE ERRORES
// ======================================================

describe('Seguridad de las solicitudes', () => {

    it('SR-32 - solicita recursos sin caché ni referencia', async () => {

        responderJson(VALIDATE_URL, {

            valido: true,

        })

        const fetchSpy = vi.spyOn(globalThis, 'fetch')

        await validarEnlaceRecuperacion(TOKEN_VALIDO)

        expect(fetchSpy).toHaveBeenCalledWith(

            expect.any(String),

            expect.objectContaining({

                method: 'POST',

                cache: 'no-store',

                referrerPolicy: 'no-referrer',

            })

        )

    })


    it('SR-33 - no incluye el token dentro de la URL HTTP', async () => {

        let urlRecibida

        server.use(

            http.post(VALIDATE_URL, ({ request }) => {

                urlRecibida = request.url

                return HttpResponse.json({

                    valido: true,

                })

            })

        )

        await validarEnlaceRecuperacion(TOKEN_VALIDO)

        expect(urlRecibida).not.toContain(TOKEN_VALIDO)

    })


    it('SR-34 - utiliza errores estructurados reutilizables', async () => {

        responderJson(

            VALIDATE_URL,

            {},

            429,

            { 'Retry-After': '10' }

        )

        await expect(

            validarEnlaceRecuperacion(TOKEN_VALIDO)

        ).rejects.toBeInstanceOf(PasswordRecoveryError)

    })

})
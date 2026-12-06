const secretoHmacOriginal =
    process.env.PASSWORD_RECOVERY_HMAC_SECRET;


process.env.PASSWORD_RECOVERY_HMAC_SECRET =
    'ab'.repeat(32);


afterAll(() => {

    if (secretoHmacOriginal === undefined) {

        delete process.env.PASSWORD_RECOVERY_HMAC_SECRET;

    }

    else {

        process.env.PASSWORD_RECOVERY_HMAC_SECRET =
            secretoHmacOriginal;

    }

});

const express = require('express');

const request = require('supertest');


// ======================================================
// MOCKS
// ======================================================

jest.mock('../src/config/db', () => ({

    query: jest.fn(),

    connect: jest.fn(),

}));


jest.mock(

    '../src/services/passwordRecoveryService',

    () => ({

        GENERIC_MESSAGE:
            'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.',

        prepararSolicitud: jest.fn(),

        invalidarPorErrorEnvio: jest.fn(),

        limpiarSolicitudesAntiguas: jest.fn(),

        restablecerPassword: jest.fn(),
        validarEnlaceRecuperacion: jest.fn(),

    })

);


jest.mock(

    '../src/services/passwordRecoveryMailer',

    () => ({

        enviarCorreoRecuperacion: jest.fn(),

    })

);


const service =
    require('../src/services/passwordRecoveryService');

const mailer =
    require('../src/services/passwordRecoveryMailer');

const authRoutes =
    require('../src/routes/authRoutes');
    const passwordRecoveryConfig =

    require('../src/config/passwordRecovery');


// ======================================================
// APLICACION EXPRESS PARA PRUEBAS
// ======================================================

const app = express();

app.use(express.json());

app.use('/api/auth', authRoutes);


// ======================================================
// PRUEBAS DE ENDPOINTS DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Endpoints de recuperación de contraseña', () => {

    const EMAIL = 'usuario@example.com';

    const TOKEN = 'a'.repeat(64);

    const PASSWORD = 'NuevaPassword123';

    const FORGOT_URL = '/api/auth/forgot-password';

    const RESET_URL = '/api/auth/reset-password';
    const VALIDATE_URL = '/api/auth/validate-reset-token';


    const envio = {

        idToken:
            '11111111-1111-4111-8111-111111111111',

        idUsuario:
            '22222222-2222-4222-8222-222222222222',

        email: EMAIL,

        token: TOKEN,

        expiraEn: new Date(),

    };


    const esperarOperacionesPendientes = () =>

        new Promise(resolve => setImmediate(resolve));


    beforeEach(() => {

        jest.resetAllMocks();
        service.validarEnlaceRecuperacion

    .mockResolvedValue(true);


        service.prepararSolicitud.mockResolvedValue({

            estado: 'PROCESADA',

            envio: null,

        });


        service.restablecerPassword.mockResolvedValue({

            message:
                'Contraseña actualizada correctamente',

        });


        mailer.enviarCorreoRecuperacion
            .mockResolvedValue(true);


        service.invalidarPorErrorEnvio
            .mockResolvedValue(undefined);


        jest.spyOn(console, 'error')
            .mockImplementation(() => {});

    });


    afterEach(async () => {

        await esperarOperacionesPendientes();

        jest.restoreAllMocks();

    });


    // ==================================================
    // 1. SOLICITUD DE RECUPERACION
    // ==================================================

    describe('POST /api/auth/forgot-password', () => {

        test('responde HTTP 200 para una solicitud procesada', async () => {

            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(response.status).toBe(200);


            expect(response.body).toEqual({

    message: service.GENERIC_MESSAGE,

    vigencia_minutos:
        passwordRecoveryConfig.tokenMinutes,

});

        });


        test('envía el correo y la IP al servicio', async () => {

            await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(service.prepararSolicitud)

                .toHaveBeenCalledWith(

                    EMAIL,

                    expect.any(String)

                );

        });

        test('informa la vigencia configurada del enlace', async () => {

    const response = await request(app)

        .post(FORGOT_URL)

        .send({

            email: EMAIL,

        });


    expect(response.status).toBe(200);


    expect(response.body.vigencia_minutos)

        .toBe(
            passwordRecoveryConfig.tokenMinutes
        );

});
test('informa la misma vigencia para solicitudes limitadas', async () => {

    service.prepararSolicitud.mockResolvedValue({

        estado: 'LIMITADA',

        envio: null,

    });


    const response = await request(app)

        .post(FORGOT_URL)

        .send({

            email: EMAIL,

        });


    expect(response.status).toBe(200);


    expect(response.body.vigencia_minutos)

        .toBe(
            passwordRecoveryConfig.tokenMinutes
        );


    expect(mailer.enviarCorreoRecuperacion)

        .not.toHaveBeenCalled();

});

        test('no requiere un JWT para recuperar contraseña', async () => {

            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(response.status).toBe(200);

        });


        test('no confía directamente en X-Forwarded-For', async () => {

            await request(app)

                .post(FORGOT_URL)

                .set(

                    'X-Forwarded-For',

                    '203.0.113.50'

                )

                .send({

                    email: EMAIL,

                });


            const ip =
                service.prepararSolicitud.mock.calls[0][1];


            expect(ip)
                .not.toBe('203.0.113.50');

        });


        test('genera el envío para una cuenta registrada', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            await esperarOperacionesPendientes();


            expect(response.status).toBe(200);


            expect(mailer.enviarCorreoRecuperacion)

                .toHaveBeenCalledWith(envio);


            expect(mailer.enviarCorreoRecuperacion)
                .toHaveBeenCalledTimes(1);

        });


        test('no incluye el token en la respuesta HTTP', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


           expect(response.body).toEqual({

    message: service.GENERIC_MESSAGE,

    vigencia_minutos:
        passwordRecoveryConfig.tokenMinutes,

});

            expect(JSON.stringify(response.body))

                .not.toContain(TOKEN);

        });

    });


    // ==================================================
    // 2. PRIVACIDAD
    // ==================================================

    describe('Privacidad de cuentas', () => {

        test('responde igual para correos registrados e inexistentes', async () => {

            service.prepararSolicitud

                .mockResolvedValueOnce({

                    estado: 'PROCESADA',

                    envio,

                })

                .mockResolvedValueOnce({

                    estado: 'PROCESADA',

                    envio: null,

                });


            const existente = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            const inexistente = await request(app)

                .post(FORGOT_URL)

                .send({

                    email:
                        'inexistente@example.com',

                });


            expect(existente.status)
                .toBe(inexistente.status);


            expect(existente.body)
                .toEqual(inexistente.body);

        });


        test('no envía correo si el servicio no genera un enlace', async () => {

            await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(mailer.enviarCorreoRecuperacion)
                .not.toHaveBeenCalled();

        });


        test('utiliza una respuesta genérica al limitar un correo', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'LIMITADA',

                envio: null,

            });


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(response.status).toBe(200);

expect(response.body).toEqual({

    message: service.GENERIC_MESSAGE,

    vigencia_minutos:
        passwordRecoveryConfig.tokenMinutes,

});

            expect(mailer.enviarCorreoRecuperacion)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 3. LIMITACION POR IP
    // ==================================================

    test('responde HTTP 429 cuando se alcanza el límite por IP', async () => {

        service.prepararSolicitud.mockResolvedValue({

            estado: 'LIMITE_IP',

            envio: null,

        });


        const response = await request(app)

            .post(FORGOT_URL)

            .send({

                email: EMAIL,

            });


        expect(response.status).toBe(429);


        expect(response.body.error)
            .toContain('Demasiadas solicitudes');


        expect(mailer.enviarCorreoRecuperacion)
            .not.toHaveBeenCalled();

    });


    // ==================================================
    // 4. VALIDACIONES Y ERRORES
    // ==================================================

    describe('Validaciones y errores de recuperación', () => {

        test('responde HTTP 400 cuando el correo es inválido', async () => {

            const error = new Error(

                'Ingresá un correo electrónico válido.'

            );

            error.status = 400;


            service.prepararSolicitud
                .mockRejectedValue(error);


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: 'correo-invalido',

                });


            expect(response.status).toBe(400);


            expect(response.body.error)

                .toBe(
                    'Ingresá un correo electrónico válido.'
                );

        });


        test('responde HTTP 400 si falta el correo', async () => {

            const error = new Error(

                'Ingresá un correo electrónico válido.'

            );

            error.status = 400;


            service.prepararSolicitud
                .mockRejectedValue(error);


            const response = await request(app)

                .post(FORGOT_URL)

                .send({});


            expect(response.status).toBe(400);


            expect(service.prepararSolicitud)

                .toHaveBeenCalledWith(

                    undefined,

                    expect.any(String)

                );

        });


        test('responde HTTP 503 ante un error interno', async () => {

            service.prepararSolicitud.mockRejectedValue(

                new Error(
                    'Detalle interno de PostgreSQL'
                )

            );


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            expect(response.status).toBe(503);


            expect(response.body).toEqual({

                error:
                    'No se pudo procesar la solicitud de recuperación.',

            });


            expect(JSON.stringify(response.body))

                .not.toContain(
                    'Detalle interno de PostgreSQL'
                );

        });

    });


    // ==================================================
    // 5. ERRORES SMTP
    // ==================================================

    describe('Tratamiento de errores SMTP', () => {

        test('conserva la respuesta genérica cuando falla SMTP', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            mailer.enviarCorreoRecuperacion
                .mockRejectedValue(

                    new Error('Error SMTP simulado')

                );


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            await esperarOperacionesPendientes();


            expect(response.status).toBe(200);


            expect(response.body).toEqual({

    message: service.GENERIC_MESSAGE,

    vigencia_minutos:
        passwordRecoveryConfig.tokenMinutes,

});
        });


        test('invalida el token correspondiente ante un error SMTP', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            mailer.enviarCorreoRecuperacion
                .mockRejectedValue(

                    new Error('Error SMTP simulado')

                );


            await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            await esperarOperacionesPendientes();


            expect(service.invalidarPorErrorEnvio)

                .toHaveBeenCalledWith(envio);


            expect(service.invalidarPorErrorEnvio)
                .toHaveBeenCalledTimes(1);

        });


        test('no invalida el token si SMTP acepta el envío', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            await esperarOperacionesPendientes();


            expect(service.invalidarPorErrorEnvio)

                .not.toHaveBeenCalled();

        });


        test('responde sin esperar a que termine SMTP', async () => {

            let finalizarEnvio;


            mailer.enviarCorreoRecuperacion

                .mockImplementation(

                    () => new Promise(resolve => {

                        finalizarEnvio = resolve;

                    })

                );


            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            try {

                const response = await request(app)

                    .post(FORGOT_URL)

                    .send({

                        email: EMAIL,

                    })

                    .timeout({

                        response: 2000,

                        deadline: 3000,

                    });


                expect(response.status).toBe(200);


                expect(mailer.enviarCorreoRecuperacion)
                    .toHaveBeenCalledTimes(1);


            }

            finally {

                finalizarEnvio?.(true);

                await esperarOperacionesPendientes();

            }

        });


        test('controla errores durante la invalidación por fallo SMTP', async () => {

            service.prepararSolicitud.mockResolvedValue({

                estado: 'PROCESADA',

                envio,

            });


            mailer.enviarCorreoRecuperacion
                .mockRejectedValue(

                    new Error('Error SMTP')

                );


            service.invalidarPorErrorEnvio
                .mockRejectedValue(

                    new Error(
                        'Error de invalidación'
                    )

                );


            const response = await request(app)

                .post(FORGOT_URL)

                .send({

                    email: EMAIL,

                });


            await esperarOperacionesPendientes();


            expect(response.status).toBe(200);


            expect(console.error)

                .toHaveBeenCalledWith(

                    'ERROR AL INVALIDAR TOKEN DE RECUPERACION:',

                    'ERROR_INVALIDACION'

                );

        });

    });


    // ==================================================
    // 6. RESTABLECIMIENTO DE CONTRASENA
    // ==================================================

    describe('POST /api/auth/reset-password', () => {

        test('responde HTTP 200 si se actualiza la contraseña', async () => {

            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: PASSWORD,

                });


            expect(response.status).toBe(200);


            expect(response.body).toEqual({

                message:
                    'Contraseña actualizada correctamente',

            });

        });


        test('envía los parámetros correctos al servicio', async () => {

            await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: PASSWORD,

                });


            expect(service.restablecerPassword)

                .toHaveBeenCalledWith(

                    TOKEN,

                    PASSWORD

                );

        });


        test('no requiere autenticación mediante JWT', async () => {

            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: PASSWORD,

                });


            expect(response.status).toBe(200);

        });


        test('responde HTTP 400 para un token inválido', async () => {

            const error = new Error(

                'El enlace de recuperación es inválido o ha expirado.'

            );

            error.status = 400;


            service.restablecerPassword
                .mockRejectedValue(error);


            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: 'token-invalido',

                    nuevaPassword: PASSWORD,

                });


            expect(response.status).toBe(400);


            expect(response.body.error)

                .toBe(error.message);

        });


        test('responde HTTP 400 para una contraseña inválida', async () => {

            const error = new Error(

                'La contraseña debe tener al menos 6 caracteres y no superar los 72 bytes.'

            );

            error.status = 400;


            service.restablecerPassword
                .mockRejectedValue(error);


            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: '123',

                });


            expect(response.status).toBe(400);


            expect(response.body.error)

                .toBe(error.message);

        });


        test('responde HTTP 400 cuando faltan parámetros', async () => {

            const error = new Error(

                'El enlace de recuperación es inválido o ha expirado.'

            );

            error.status = 400;


            service.restablecerPassword
                .mockRejectedValue(error);


            const response = await request(app)

                .post(RESET_URL)

                .send({});


            expect(response.status).toBe(400);


            expect(service.restablecerPassword)

                .toHaveBeenCalledWith(

                    undefined,

                    undefined

                );

        });


        test('responde HTTP 500 ante errores internos', async () => {

            service.restablecerPassword

                .mockRejectedValue(

                    new Error(
                        'Detalle interno de base de datos'
                    )

                );


            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: PASSWORD,

                });


            expect(response.status).toBe(500);


            expect(response.body).toEqual({

                error:
                    'No se pudo restablecer la contraseña.',

            });

        });


        test('no incluye la contraseña ni el token en la respuesta', async () => {

            const response = await request(app)

                .post(RESET_URL)

                .send({

                    token: TOKEN,

                    nuevaPassword: PASSWORD,

                });


            const contenido =
                JSON.stringify(response.body);


            expect(contenido)
                .not.toContain(PASSWORD);


            expect(contenido)
                .not.toContain(TOKEN);

        });

    });
    // ======================================================
// 7. VALIDACION ANTICIPADA DEL ENLACE
// ======================================================

describe('POST /api/auth/validate-reset-token', () => {

    test('responde HTTP 200 para enlaces vigentes', async () => {

        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.status).toBe(200);

        expect(response.body).toEqual({

            valido: true,

        });

    });


    test('transmite el token al servicio', async () => {

        await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(service.validarEnlaceRecuperacion)

            .toHaveBeenCalledWith(TOKEN);

    });


    test('no requiere autenticación JWT', async () => {

        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.status).toBe(200);

    });


    test('responde HTTP 400 para enlaces no disponibles', async () => {

        service.validarEnlaceRecuperacion

            .mockResolvedValue(false);


        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.status).toBe(400);

        expect(response.body).toEqual({

            valido: false,

        });

    });


    test('controla solicitudes sin token', async () => {

        service.validarEnlaceRecuperacion

            .mockResolvedValue(false);


        const response = await request(app)

            .post(VALIDATE_URL)

            .send({});


        expect(response.status).toBe(400);


        expect(service.validarEnlaceRecuperacion)

            .toHaveBeenCalledWith(undefined);

    });


    test('diferencia errores internos de enlaces inválidos', async () => {

        service.validarEnlaceRecuperacion

            .mockRejectedValue(

                new Error('Detalle interno PostgreSQL')

            );


        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.status).toBe(500);


        expect(response.body).toEqual({

            error:
                'No se pudo verificar el enlace de recuperación.',

        });

    });


    test('impide almacenar respuestas válidas en caché', async () => {

        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.headers['cache-control'])

            .toBe('no-store');


        expect(response.headers.pragma)

            .toBe('no-cache');

    });


    test('impide almacenar respuestas inválidas en caché', async () => {

        service.validarEnlaceRecuperacion

            .mockResolvedValue(false);


        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(response.headers['cache-control'])

            .toBe('no-store');

    });


    test('no expone información personal ni el token original', async () => {

        const response = await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(Object.keys(response.body))

            .toEqual(['valido']);


        expect(JSON.stringify(response.body))

            .not.toContain(TOKEN);

    });


    test('no genera correos ni consume solicitudes de recuperación', async () => {

        await request(app)

            .post(VALIDATE_URL)

            .send({ token: TOKEN });


        expect(service.prepararSolicitud)

            .not.toHaveBeenCalled();


        expect(service.restablecerPassword)

            .not.toHaveBeenCalled();


        expect(mailer.enviarCorreoRecuperacion)

            .not.toHaveBeenCalled();

    });

});

});


// ======================================================
// LIMITACION HTTP DE VALIDACION DE ENLACES
// ======================================================

test('limita solicitudes de validación sin ejecutar el controlador', async () => {

    const {

        crearRateLimit,

    } = require('../src/middleware/rateLimitMiddleware');


    const appLimitada = express();


    const controlador = jest.fn((req, res) => {

        res.status(200).json({

            valido: true,

        });

    });


    appLimitada.use(express.json());


    appLimitada.post(

        '/validate',

        crearRateLimit({

            maxSolicitudes: 2,

            ventanaMs: 60000,

            obtenerIdentificador: req => req.ip,

        }),

        controlador

    );


    await request(appLimitada)

        .post('/validate')

        .send({ token: 'prueba' })

        .expect(200);


    await request(appLimitada)

        .post('/validate')

        .send({ token: 'prueba' })

        .expect(200);


    const bloqueada = await request(appLimitada)

        .post('/validate')

        .send({ token: 'prueba' })

        .expect(429);


    expect(bloqueada.headers['retry-after'])

        .toBeDefined();


    expect(bloqueada.headers['cache-control'])

        .toBe('no-store');


    expect(controlador)

        .toHaveBeenCalledTimes(2);

});
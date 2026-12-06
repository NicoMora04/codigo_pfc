jest.mock('nodemailer', () => ({

    createTransport: jest.fn(),

}));


const nodemailer = require('nodemailer');


// ======================================================
// PRUEBAS DEL SERVICIO SMTP DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Servicio SMTP de recuperación de contraseña', () => {

    const TOKEN = 'a'.repeat(64);

    const EMAIL = 'usuario@example.com';

    const entornoOriginal = { ...process.env };

    let mailer;

    let transportador;


    const envio = {

        idToken: '11111111-1111-4111-8111-111111111111',

        idUsuario: '22222222-2222-4222-8222-222222222222',

        email: EMAIL,

        token: TOKEN,

        expiraEn: new Date(),

    };


    beforeEach(() => {

        jest.resetModules();

        process.env = {

            ...entornoOriginal,

            NODE_ENV: 'test',

            WEB_URL: 'http://localhost:5173',

            SMTP_HOST: 'smtp.example.com',

            SMTP_PORT: '587',

            SMTP_USER: 'notificaciones@example.com',

            SMTP_PASS: 'password-exclusivo-pruebas',

            PASSWORD_RECOVERY_TOKEN_MINUTES: '15',

        };


        transportador = {

            sendMail: jest.fn().mockResolvedValue({

                accepted: [EMAIL],

                rejected: [],

            }),

        };


        const nodemailerActual =
            require('nodemailer');


        nodemailerActual.createTransport
            .mockReturnValue(transportador);


        mailer = require(

            '../src/services/passwordRecoveryMailer'

        );

    });


    afterEach(() => {

        process.env = { ...entornoOriginal };

        jest.clearAllMocks();

        jest.resetModules();

    });


    // ==================================================
    // 1. GENERACION DEL ENLACE
    // ==================================================

    describe('Construcción del enlace', () => {

        test('genera la ruta de restablecimiento correcta', () => {

            const enlace =
                mailer.construirEnlace(TOKEN);

            const url = new URL(enlace);


            expect(url.pathname)
                .toBe('/restablecer-contrasena');

            expect(url.origin)
                .toBe('http://localhost:5173');

            expect(url.searchParams.get('token'))
                .toBe(TOKEN);

        });


        test('evita duplicar barras al final de WEB_URL', () => {

            process.env.WEB_URL =
                'http://localhost:5173///';


            const url = new URL(

                mailer.construirEnlace(TOKEN)

            );


            expect(url.pathname)
                .toBe('/restablecer-contrasena');

        });


        test('permite HTTPS en producción', () => {

            process.env.NODE_ENV = 'production';

            process.env.WEB_URL =
                'https://voluntariado.example.com';


            expect(

                mailer.construirEnlace(TOKEN)

            ).toMatch(/^https:\/\//);

        });


        test('rechaza HTTP en producción', () => {

            process.env.NODE_ENV = 'production';


            expect(() => {

                mailer.construirEnlace(TOKEN);

            }).toThrow(
                'WEB_URL debe utilizar HTTPS en produccion'
            );

        });


        test('rechaza WEB_URL ausente', () => {

            delete process.env.WEB_URL;


            expect(() => {

                mailer.construirEnlace(TOKEN);

            }).toThrow('WEB_URL no configurada');

        });


        test('rechaza protocolos no permitidos', () => {

            process.env.WEB_URL =
                'ftp://example.com';


            expect(() => {

                mailer.construirEnlace(TOKEN);

            }).toThrow(
                'Protocolo WEB_URL no permitido'
            );

        });


        test('rechaza una URL inválida', () => {

            process.env.WEB_URL =
                'direccion-invalida';


            expect(() => {

                mailer.construirEnlace(TOKEN);

            }).toThrow();

        });

    });


    // ==================================================
    // 2. CONFIGURACION SMTP
    // ==================================================

    describe('Configuración SMTP', () => {

        test('configura STARTTLS en el puerto 587', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            expect(

                require('nodemailer').createTransport

            ).toHaveBeenCalledWith(

                expect.objectContaining({

                    host: 'smtp.example.com',

                    port: 587,

                    secure: false,

                    requireTLS: true,

                    auth: {

                        user:
                            'notificaciones@example.com',

                        pass:
                            'password-exclusivo-pruebas',

                    },

                })

            );

        });


        test('utiliza TLS directo en el puerto 465', async () => {

            process.env.SMTP_PORT = '465';


            await mailer.enviarCorreoRecuperacion(
                envio
            );


            expect(

                require('nodemailer').createTransport

            ).toHaveBeenCalledWith(

                expect.objectContaining({

                    port: 465,

                    secure: true,

                    requireTLS: false,

                })

            );

        });


        test('configura tiempos máximos de espera', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            expect(

                require('nodemailer').createTransport

            ).toHaveBeenCalledWith(

                expect.objectContaining({

                    connectionTimeout: 10000,

                    greetingTimeout: 10000,

                    socketTimeout: 15000,

                })

            );

        });


        test.each([

            'SMTP_HOST',

            'SMTP_USER',

            'SMTP_PASS',

            'SMTP_PORT',

        ])('rechaza configuración incompleta: %s', async variable => {

            delete process.env[variable];


            await expect(

                mailer.enviarCorreoRecuperacion(envio)

            ).rejects.toThrow(
                'Configuracion SMTP incompleta'
            );


            expect(transportador.sendMail)
                .not.toHaveBeenCalled();

        });


        test.each([

            '0',

            '-1',

            'abc',

            '65536',

            '587.5',

        ])('rechaza puerto SMTP inválido: %s', async puerto => {

            process.env.SMTP_PORT = puerto;


            await expect(

                mailer.enviarCorreoRecuperacion(envio)

            ).rejects.toThrow(
                'Configuracion SMTP incompleta'
            );

        });


        test('reutiliza el transportador SMTP', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            expect(

                require('nodemailer').createTransport

            ).toHaveBeenCalledTimes(1);


            expect(transportador.sendMail)
                .toHaveBeenCalledTimes(2);

        });

    });


    // ==================================================
    // 3. CONTENIDO DEL CORREO
    // ==================================================

    describe('Contenido del correo', () => {

        test('envía el mensaje al destinatario correcto', async () => {

            const resultado =
                await mailer.enviarCorreoRecuperacion(
                    envio
                );


            expect(resultado).toBe(true);


            expect(transportador.sendMail)

                .toHaveBeenCalledWith(

                    expect.objectContaining({

                        to: EMAIL,

                        from: {

                            name:
                                'Voluntariado Geolocalizado',

                            address:
                                'notificaciones@example.com',

                        },

                    })

                );

        });


        test('incluye asunto de recuperación', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            expect(mensaje.subject)
                .toContain('Recuperá tu contraseña');

        });


        test('incluye una versión HTML y otra de texto plano', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            expect(typeof mensaje.html)
                .toBe('string');

            expect(typeof mensaje.text)
                .toBe('string');

        });


        test('incluye el enlace en ambas versiones', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            const enlace =
                mailer.construirEnlace(TOKEN);


            expect(mensaje.text)
                .toContain(enlace);

            expect(mensaje.html)
                .toContain(`href="${enlace}"`);

        });


        test('informa el vencimiento del enlace', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            expect(mensaje.text)
                .toContain('15 minutos');

            expect(mensaje.html)
                .toContain('15 minutos');

        });


        test('respeta una vigencia diferente configurada', async () => {

            process.env
                .PASSWORD_RECOVERY_TOKEN_MINUTES = '20';


            jest.resetModules();


            require('nodemailer').createTransport
                .mockReturnValue(transportador);


            mailer = require(

                '../src/services/passwordRecoveryMailer'

            );


            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            expect(mensaje.text)
                .toContain('20 minutos');

        });


        test('incluye instrucciones para solicitudes no reconocidas', async () => {

            await mailer.enviarCorreoRecuperacion(
                envio
            );


            const mensaje =
                transportador.sendMail.mock.calls[0][0];


            expect(mensaje.text)
                .toContain(
                    'Si no solicitaste este cambio'
                );

            expect(mensaje.html)
                .toContain(
                    'podés ignorar este mensaje'
                );

        });

    });


    // ==================================================
    // 4. ERRORES SMTP
    // ==================================================

    describe('Errores de envío', () => {

        test('propaga errores del servidor SMTP', async () => {

            transportador.sendMail.mockRejectedValue(

                new Error('Error SMTP simulado')

            );


            await expect(

                mailer.enviarCorreoRecuperacion(envio)

            ).rejects.toThrow(
                'Error SMTP simulado'
            );

        });


        test('rechaza un envío sin destinatarios aceptados', async () => {

            transportador.sendMail.mockResolvedValue({

                accepted: [],

                rejected: [EMAIL],

            });


            await expect(

                mailer.enviarCorreoRecuperacion(envio)

            ).rejects.toThrow(
                'El servidor SMTP no acepto el destinatario'
            );

        });


        test('rechaza una respuesta SMTP sin lista de destinatarios', async () => {

            transportador.sendMail.mockResolvedValue({

                messageId: 'mensaje-simulado',

            });


            await expect(

                mailer.enviarCorreoRecuperacion(envio)

            ).rejects.toThrow(
                'El servidor SMTP no acepto el destinatario'
            );

        });

    });

});
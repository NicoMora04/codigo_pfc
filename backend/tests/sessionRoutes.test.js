const express =
    require('express');

const request =
    require('supertest');


jest.mock(

    '../src/services/sessionService',

    () => ({

        renovarSesion:
            jest.fn(),

        cerrarSesion:
            jest.fn()

    })

);


const sessionService =
    require('../src/services/sessionService');

const sessionController =
    require('../src/controllers/sessionController');

const {

    SessionError

} = require('../src/utils/sessionError');


// ======================================================
// CONFIGURACION
// ======================================================

const app = express();

app.use(express.json());

app.post(

    '/api/auth/refresh',

    sessionController.refresh

);

app.post(

    '/api/auth/logout',

    sessionController.logout

);


const REFRESH_TOKEN =
    'a'.repeat(64);

const NUEVO_REFRESH_TOKEN =
    'b'.repeat(64);


const RESPUESTA_SESION = {

    token:
        'access-token-simulado',

    refreshToken:
        NUEVO_REFRESH_TOKEN,

    tokenType:
        'Bearer',

    expiresIn:
        900,

    sesion: {

        id:
            '22222222-2222-4222-8222-222222222222',

        expiraEn:
            '2027-01-05T00:00:00.000Z',

        expiraAbsolutaEn:
            '2027-03-06T00:00:00.000Z'

    },

    user: {

        id:
            '11111111-1111-4111-8111-111111111111',

        email:
            'voluntario@example.com',

        rol:
            'VOLUNTARIO'

    }

};


beforeEach(() => {

    jest.resetAllMocks();

});


// ======================================================
// RENOVACION
// ======================================================

describe('POST /api/auth/refresh', () => {

    test('devuelve nuevos tokens', async () => {

        sessionService.renovarSesion
            .mockResolvedValue(
                RESPUESTA_SESION
            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(200);

        expect(response.body.token)
            .toBe(RESPUESTA_SESION.token);

        expect(response.body.refreshToken)
            .toBe(NUEVO_REFRESH_TOKEN);

        expect(response.body.expiresIn)
            .toBe(900);

        expect(response.body.user)
            .toEqual(RESPUESTA_SESION.user);


        expect(
            sessionService.renovarSesion
        ).toHaveBeenCalledWith(
            REFRESH_TOKEN
        );

    });


    test('no permite almacenar la respuesta en cache', async () => {

        sessionService.renovarSesion
            .mockResolvedValue(
                RESPUESTA_SESION
            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(
            response.headers['cache-control']
        ).toContain('no-store');

        expect(
            response.headers.pragma
        ).toBe('no-cache');

    });


    test.each([

        'REFRESH_TOKEN_INVALIDO',

        'REFRESH_TOKEN_EXPIRADO',

        'REFRESH_TOKEN_REVOCADO',

        'REFRESH_TOKEN_REUTILIZADO',

        'SESION_NO_ENCONTRADA',

        'SESION_EXPIRADA',

        'SESION_REVOCADA',

        'USUARIO_NO_ENCONTRADO'

    ])(

        'devuelve HTTP 401 para %s',

        async codigo => {

            sessionService.renovarSesion
                .mockRejectedValue(

                    new SessionError(

                        codigo,

                        'Sesión no disponible',

                        401

                    )

                );


            const response =
                await request(app)

                    .post('/api/auth/refresh')

                    .send({

                        refreshToken:
                            REFRESH_TOKEN

                    });


            expect(response.status)
                .toBe(401);

            expect(response.body.codigo)
                .toBe(codigo);

            expect(response.body.token)
                .toBeUndefined();

            expect(response.body.refreshToken)
                .toBeUndefined();

        }

    );


    test('rechaza una cuenta bloqueada', async () => {

        sessionService.renovarSesion
            .mockRejectedValue(

                new SessionError(

                    'CUENTA_BLOQUEADA',

                    'Cuenta bloqueada',

                    403,

                    {

                        motivo_bloqueo:
                            'Motivo de prueba'

                    }

                )

            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(403);

        expect(response.body.codigo)
            .toBe('CUENTA_BLOQUEADA');

        expect(response.body.motivo_bloqueo)
            .toBe('Motivo de prueba');

    });


    test('rechaza una cuenta no activa', async () => {

        sessionService.renovarSesion
            .mockRejectedValue(

                new SessionError(

                    'CUENTA_NO_ACTIVA',

                    'Cuenta no activa',

                    403

                )

            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(403);

        expect(response.body.codigo)
            .toBe('CUENTA_NO_ACTIVA');

    });


    test('procesa correctamente una solicitud sin token', async () => {

        sessionService.renovarSesion
            .mockRejectedValue(

                new SessionError(

                    'REFRESH_TOKEN_INVALIDO',

                    'Token de renovación inválido',

                    401

                )

            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({});


        expect(response.status)
            .toBe(401);

        expect(
            sessionService.renovarSesion
        ).toHaveBeenCalledWith(undefined);

    });


    test('no expone detalles internos de PostgreSQL', async () => {

        sessionService.renovarSesion
            .mockRejectedValue(

                new Error(
                    'Error SQL interno confidencial'
                )

            );


        const response =
            await request(app)

                .post('/api/auth/refresh')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(500);

        expect(response.body.codigo)
            .toBe('ERROR_INTERNO_SESION');

        expect(
            JSON.stringify(response.body)
        ).not.toContain(
            'Error SQL interno confidencial'
        );

    });

});


// ======================================================
// CIERRE DE SESION
// ======================================================

describe('POST /api/auth/logout', () => {

    test('cierra la sesion correctamente', async () => {

        sessionService.cerrarSesion
            .mockResolvedValue({

                cerrada:
                    true

            });


        const response =
            await request(app)

                .post('/api/auth/logout')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(200);

        expect(response.body.cerrada)
            .toBe(true);


        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledWith(
            REFRESH_TOKEN
        );

    });


    test('no requiere Access Token', async () => {

        sessionService.cerrarSesion
            .mockResolvedValue({

                cerrada:
                    true

            });


        const response =
            await request(app)

                .post('/api/auth/logout')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(200);

    });


    test('no devuelve credenciales en la respuesta', async () => {

        sessionService.cerrarSesion
            .mockResolvedValue({

                cerrada:
                    true

            });


        const response =
            await request(app)

                .post('/api/auth/logout')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.body.token)
            .toBeUndefined();

        expect(response.body.refreshToken)
            .toBeUndefined();

    });


    test('no informa cierre exitoso ante un error del servidor', async () => {

        sessionService.cerrarSesion
            .mockRejectedValue(

                new Error(
                    'Error PostgreSQL'
                )

            );


        const response =
            await request(app)

                .post('/api/auth/logout')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(response.status)
            .toBe(500);

        expect(response.body.cerrada)
            .toBeUndefined();

    });


    test('impide almacenar la respuesta en cache', async () => {

        sessionService.cerrarSesion
            .mockResolvedValue({

                cerrada:
                    true

            });


        const response =
            await request(app)

                .post('/api/auth/logout')

                .send({

                    refreshToken:
                        REFRESH_TOKEN

                });


        expect(
            response.headers['cache-control']
        ).toContain('no-store');

    });

});
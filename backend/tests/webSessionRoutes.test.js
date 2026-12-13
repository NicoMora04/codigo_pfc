const express = require('express');
const request = require('supertest');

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

const webSessionController =
    require('../src/controllers/webSessionController');

const verificarSolicitudSesionWeb =
    require('../src/middleware/webSessionSecurityMiddleware');

const {
    SessionError
} = require('../src/utils/sessionError');

const {
    COOKIE_REFRESH_WEB
} = require('../src/config/webSession');


// ======================================================
// CONFIGURACION
// ======================================================

const ORIGEN =
    'http://localhost:5173';

const REFRESH_TOKEN =
    'a'.repeat(64);

const NUEVO_REFRESH_TOKEN =
    'b'.repeat(64);

const COOKIE =
    `${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}`;

const corsOriginal =
    process.env.CORS_ORIGINS;
const cookieSecureOriginal = process.env.WEB_COOKIE_SECURE;
const nodeEnvOriginal = process.env.NODE_ENV;


const app = express();

app.use(express.json());

app.post(

    '/api/auth/web/refresh',

    verificarSolicitudSesionWeb,

    webSessionController.refresh

);

app.post(

    '/api/auth/web/logout',

    verificarSolicitudSesionWeb,

    webSessionController.logout

);


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function crearRespuestaSesion(
    rol = 'ORGANIZACION'
) {

    const ahora = Date.now();

    const dia =
        24 * 60 * 60 * 1000;

    return {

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
                new Date(ahora + 30 * dia),

            expiraAbsolutaEn:
                new Date(ahora + 90 * dia)

        },

        user: {

            id:
                '11111111-1111-4111-8111-111111111111',

            email:
                'organizacion@example.test',

            rol

        }

    };

}


function solicitarRefresh(
    cookie = COOKIE
) {

    const solicitud = request(app)

        .post('/api/auth/web/refresh')

        .set('Origin', ORIGEN);

    if (cookie) {

        solicitud.set(
            'Cookie',
            cookie
        );

    }

    return solicitud.send({});

}


function solicitarLogout(
    cookie = COOKIE
) {

    const solicitud = request(app)

        .post('/api/auth/web/logout')

        .set('Origin', ORIGEN);

    if (cookie) {

        solicitud.set(
            'Cookie',
            cookie
        );

    }

    return solicitud.send({});

}


function verificarCookieEliminada(respuesta) {

    const cookies =
        respuesta.headers['set-cookie'];

    expect(cookies)
        .toBeDefined();

    expect(cookies[0])
        .toContain(`${COOKIE_REFRESH_WEB}=;`);

    expect(cookies[0])
        .toContain('Path=/api/auth/web');

    expect(cookies[0])
        .toContain('HttpOnly');

    expect(cookies[0])
        .toContain('SameSite=Strict');

    expect(cookies[0])
        .toContain('Expires=');

}


// ======================================================
// PREPARACION Y LIMPIEZA
// ======================================================

beforeEach(() => {

    jest.resetAllMocks();
    process.env.NODE_ENV = 'test';
    process.env.WEB_COOKIE_SECURE = 'false';

    process.env.CORS_ORIGINS =
        ORIGEN;

    sessionService.cerrarSesion
        .mockResolvedValue({

            cerrada: true

        });

});


afterAll(() => {
    if (cookieSecureOriginal === undefined) delete process.env.WEB_COOKIE_SECURE;
    else process.env.WEB_COOKIE_SECURE = cookieSecureOriginal;
    if (nodeEnvOriginal === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = nodeEnvOriginal;

    if (corsOriginal === undefined) {

        delete process.env.CORS_ORIGINS;

    } else {

        process.env.CORS_ORIGINS =
            corsOriginal;

    }

});


// ======================================================
// 1. RENOVACION WEB
// ======================================================

describe('POST /api/auth/web/refresh', () => {

    test('AW12 - renueva una sesion web valida', async () => {

        sessionService.renovarSesion
            .mockResolvedValue(
                crearRespuestaSesion()
            );

        const respuesta =
            await solicitarRefresh();


        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.token)
            .toBe('access-token-simulado');

        expect(respuesta.body)
            .not.toHaveProperty('refreshToken');

        expect(
            sessionService.renovarSesion
        ).toHaveBeenCalledWith(
            REFRESH_TOKEN
        );

    });


    test.each([['false', false], ['true', true]])('AW14 - entrega la nueva credencial con WEB_COOKIE_SECURE=%s', async (config, secure) => {
        process.env.WEB_COOKIE_SECURE = config;

        sessionService.renovarSesion
            .mockResolvedValue(
                crearRespuestaSesion()
            );

        const respuesta =
            await solicitarRefresh();

        const cookies =
            respuesta.headers['set-cookie'];


        expect(respuesta.status)
            .toBe(200);

        expect(cookies)
            .toHaveLength(1);

        expect(cookies[0])
            .toContain(
                `${COOKIE_REFRESH_WEB}=${NUEVO_REFRESH_TOKEN}`
            );

        expect(cookies[0])
            .toContain('HttpOnly');

        expect(cookies[0])
            .toContain('SameSite=Strict');

        expect(cookies[0])
            .toContain('Path=/api/auth/web');

        expect(cookies[0])
            .toContain('Expires=');

        if (secure) {
            expect(cookies[0]).toMatch(/;\s*Secure(?:;|$)/i);
        } else {
            expect(cookies[0]).not.toMatch(/;\s*Secure(?:;|$)/i);
        }

    });


    test('AW15 - rechaza una renovacion sin cookie', async () => {

        const respuesta =
            await solicitarRefresh(null);


        expect(respuesta.status)
            .toBe(401);

        expect(respuesta.body.codigo)
            .toBe('REFRESH_TOKEN_INVALIDO');

        expect(
            sessionService.renovarSesion
        ).not.toHaveBeenCalled();

        verificarCookieEliminada(
            respuesta
        );

    });


    test.each([

        [
            'AW16',
            'REFRESH_TOKEN_REUTILIZADO',
            401
        ],

        [
            'AW17',
            'SESION_REVOCADA',
            401
        ],

        [
            'AW18',
            'CUENTA_BLOQUEADA',
            403
        ]

    ])(
        '%s - elimina la cookie ante %s',
        async (id, codigo, status) => {

            sessionService.renovarSesion
                .mockRejectedValue(

                    new SessionError(
                        codigo,
                        'Error de sesion simulado',
                        status
                    )

                );

            const respuesta =
                await solicitarRefresh();


            expect(respuesta.status)
                .toBe(status);

            expect(respuesta.body.codigo)
                .toBe(codigo);

            verificarCookieEliminada(
                respuesta
            );

        }
    );


    test('AW19 - conserva la cookie ante un error interno', async () => {

        sessionService.renovarSesion
            .mockRejectedValue(

                new Error(
                    'Error interno simulado'
                )

            );

        const respuesta =
            await solicitarRefresh();


        expect(respuesta.status)
            .toBe(500);

        expect(
            respuesta.headers['set-cookie']
        ).toBeUndefined();

        expect(
            sessionService.cerrarSesion
        ).not.toHaveBeenCalled();

    });


    test('AW20 - rechaza una sesion con rol no autorizado', async () => {

        sessionService.renovarSesion
            .mockResolvedValue(
                crearRespuestaSesion(
                    'VOLUNTARIO'
                )
            );

        const respuesta =
            await solicitarRefresh();


        expect(respuesta.status)
            .toBe(403);

        expect(respuesta.body.codigo)
            .toBe('ROL_WEB_NO_PERMITIDO');

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledWith(
            NUEVO_REFRESH_TOKEN
        );

        expect(respuesta.body)
            .not.toHaveProperty('token');

        verificarCookieEliminada(
            respuesta
        );

    });

});


// ======================================================
// 2. CIERRE DE SESION WEB
// ======================================================

describe('POST /api/auth/web/logout', () => {

    test('AW21 - revoca la sesion y elimina la cookie', async () => {

        const respuesta =
            await solicitarLogout();


        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.cerrada)
            .toBe(true);

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledWith(
            REFRESH_TOKEN
        );

        verificarCookieEliminada(
            respuesta
        );

    });


    test('AW22 - mantiene el logout idempotente sin cookie', async () => {

        const respuesta =
            await solicitarLogout(null);


        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.cerrada)
            .toBe(true);

        expect(
            sessionService.cerrarSesion
        ).not.toHaveBeenCalled();

        verificarCookieEliminada(
            respuesta
        );

    });


    test('AW23 - conserva la cookie si falla la revocacion', async () => {

        sessionService.cerrarSesion
            .mockRejectedValue(

                new Error(
                    'Error interno simulado'
                )

            );

        const respuesta =
            await solicitarLogout();


        expect(respuesta.status)
            .toBe(500);

        expect(
            respuesta.headers['set-cookie']
        ).toBeUndefined();

    });


    test('AW24 - impide almacenar respuestas de sesion en cache', async () => {

        sessionService.renovarSesion
            .mockResolvedValue(
                crearRespuestaSesion()
            );

        const renovacion =
            await solicitarRefresh();

        const cierre =
            await solicitarLogout();


        for (const respuesta of [

            renovacion,

            cierre

        ]) {

            expect(
                respuesta.headers['cache-control']
            ).toContain('no-store');

            expect(respuesta.headers.pragma)
                .toBe('no-cache');

            expect(respuesta.headers.expires)
                .toBe('0');

        }

    });

});
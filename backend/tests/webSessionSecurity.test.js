const express = require('express');
const request = require('supertest');

const {
    COOKIE_REFRESH_WEB,
    COOKIE_PATH,
    obtenerOpcionesCookieWeb,
    obtenerRefreshTokenWeb,
    obtenerRespuestaSesionWeb
} = require('../src/config/webSession');

const verificarSolicitudSesionWeb =
    require('../src/middleware/webSessionSecurityMiddleware');


// ======================================================
// CONFIGURACION
// ======================================================

const ORIGEN_PERMITIDO =
    'http://localhost:5173';

const ORIGEN_NO_PERMITIDO =
    'https://origen-no-autorizado.example';

const REFRESH_TOKEN =
    'a'.repeat(64);

const entornoOriginal = process.env.NODE_ENV;
const corsOriginal = process.env.CORS_ORIGINS;
const cookieSecureOriginal = process.env.WEB_COOKIE_SECURE;


const app = express();

app.use(express.json());

app.post(
    '/api/auth/web/prueba',
    verificarSolicitudSesionWeb,
    (req, res) => {

        return res.status(200).json({
            autorizado: true
        });

    }
);


beforeEach(() => {

    process.env.NODE_ENV = 'test';
    delete process.env.WEB_COOKIE_SECURE;

    process.env.CORS_ORIGINS =
        ORIGEN_PERMITIDO;

});


afterAll(() => {

    if (cookieSecureOriginal === undefined) {
        delete process.env.WEB_COOKIE_SECURE;
    } else {
        process.env.WEB_COOKIE_SECURE = cookieSecureOriginal;
    }

    if (entornoOriginal === undefined) {

        delete process.env.NODE_ENV;

    } else {

        process.env.NODE_ENV =
            entornoOriginal;

    }

    if (corsOriginal === undefined) {

        delete process.env.CORS_ORIGINS;

    } else {

        process.env.CORS_ORIGINS =
            corsOriginal;

    }

});


// ======================================================
// 1. CONFIGURACION DE COOKIES
// ======================================================

describe('Configuracion de cookies web', () => {

    test('AW01 - configura correctamente la cookie en desarrollo', () => {

        process.env.NODE_ENV =
            'development';

        expect(
            obtenerOpcionesCookieWeb()
        ).toEqual({

            httpOnly: true,

            secure: false,

            sameSite: 'strict',

            path: '/api/auth/web'

        });

        expect(COOKIE_PATH)
            .toBe('/api/auth/web');

    });


    test('MF04 - exige cookie segura en HTTPS local sin alterar otras opciones', () => {
        process.env.NODE_ENV = 'development';
        process.env.WEB_COOKIE_SECURE = 'true';
        expect(obtenerOpcionesCookieWeb()).toEqual({
            httpOnly: true, secure: true, sameSite: 'strict', path: COOKIE_PATH
        });
    });

    test('AW02 - exige cookies seguras en produccion', () => {

        process.env.NODE_ENV =
            'production';

        expect(
            obtenerOpcionesCookieWeb()
        ).toEqual({

            httpOnly: true,

            secure: true,

            sameSite: 'strict',

            path: '/api/auth/web'

        });

    });

});


// ======================================================
// 2. LECTURA SEGURA DE COOKIES
// ======================================================

describe('Lectura del Refresh Token web', () => {

    test('AW03 - obtiene una cookie valida', () => {

        const req = {

            headers: {

                cookie:
                    `otra_cookie=valor; ${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}`

            }

        };

        expect(
            obtenerRefreshTokenWeb(req)
        ).toBe(REFRESH_TOKEN);

    });


    test('AW04 - rechaza una cookie ausente', () => {

        expect(

            obtenerRefreshTokenWeb({
                headers: {}
            })

        ).toBeNull();

    });


    test('AW05 - rechaza cookies duplicadas', () => {

        const req = {

            headers: {

                cookie:
                    `${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}; ` +
                    `${COOKIE_REFRESH_WEB}=${'b'.repeat(64)}`

            }

        };

        expect(
            obtenerRefreshTokenWeb(req)
        ).toBeNull();

    });


    test('AW06 - rechaza un Refresh Token invalido', () => {

        const req = {

            headers: {

                cookie:
                    `${COOKIE_REFRESH_WEB}=token-invalido`

            }

        };

        expect(
            obtenerRefreshTokenWeb(req)
        ).toBeNull();

    });

});


// ======================================================
// 3. PROTECCION DE ORIGEN Y CSRF
// ======================================================

describe('Proteccion de solicitudes web', () => {

    test('AW07 - admite un origen autorizado', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/prueba')

            .set('Origin', ORIGEN_PERMITIDO)

            .send({});


        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.autorizado)
            .toBe(true);

    });


    test('AW08 - rechaza un origen no autorizado', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/prueba')

            .set('Origin', ORIGEN_NO_PERMITIDO)

            .send({});


        expect(respuesta.status)
            .toBe(403);

        expect(respuesta.body.codigo)
            .toBe('ORIGEN_WEB_NO_PERMITIDO');

    });


    test('AW09 - rechaza solicitudes sin Origin', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/prueba')

            .send({});


        expect(respuesta.status)
            .toBe(403);

        expect(respuesta.body.codigo)
            .toBe('ORIGEN_WEB_NO_PERMITIDO');

    });


    test('AW10 - rechaza contenido que no sea JSON', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/prueba')

            .set('Origin', ORIGEN_PERMITIDO)

            .type('form')

            .send({
                prueba: true
            });


        expect(respuesta.status)
            .toBe(415);

        expect(respuesta.body.codigo)
            .toBe('CONTENIDO_WEB_NO_PERMITIDO');

    });


    test('AW11 - rechaza un Refresh Token enviado en el cuerpo', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/prueba')

            .set('Origin', ORIGEN_PERMITIDO)

            .send({

                refreshToken:
                    REFRESH_TOKEN

            });


        expect(respuesta.status)
            .toBe(400);

        expect(respuesta.body.codigo)
            .toBe('REFRESH_TOKEN_WEB_NO_PERMITIDO');

    });


    test('AW13 - excluye el Refresh Token de la respuesta publica', () => {

        const respuesta =
            obtenerRespuestaSesionWeb({

                token: 'access-token',

                refreshToken: REFRESH_TOKEN,

                tokenType: 'Bearer',

                expiresIn: 900,

                sesion: {
                    id: 'sesion-prueba'
                },

                user: {
                    rol: 'ORGANIZACION'
                }

            });


        expect(respuesta)
            .not.toHaveProperty('refreshToken');

        expect(respuesta.token)
            .toBe('access-token');

        expect(respuesta.user.rol)
            .toBe('ORGANIZACION');

    });

});
const request = require('supertest');


// ======================================================
// CONFIGURACION DEL ENTORNO
// ======================================================

const corsOriginal = process.env.CORS_ORIGINS;

const ORIGEN_PERMITIDO =
    'http://localhost:5173';

const ORIGEN_NO_PERMITIDO =
    'https://sitio-no-autorizado.example';

process.env.CORS_ORIGINS =
    ORIGEN_PERMITIDO;


// ======================================================
// SERVICIOS SIMULADOS
// ======================================================

jest.mock('../src/config/db', () => ({

    query: jest.fn(),

    connect: jest.fn(),

    end: jest.fn()

}));

jest.mock('bcrypt', () => ({

    compare: jest.fn(),

    hash: jest.fn()

}));

jest.mock('../src/services/sessionService', () => ({

    crearSesionAutenticada: jest.fn(),

    renovarSesion: jest.fn(),

    cerrarSesion: jest.fn()

}));


// ======================================================
// IMPORTACIONES
// ======================================================

const pool = require('../src/config/db');

const bcrypt = require('bcrypt');

const sessionService =
    require('../src/services/sessionService');

const {
    COOKIE_REFRESH_WEB
} = require('../src/config/webSession');

const app = require('../src/index');


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const ID_USUARIO =
    '11111111-1111-4111-8111-111111111111';

const ID_SESION =
    '22222222-2222-4222-8222-222222222222';

const EMAIL =
    'organizacion@example.test';

const PASSWORD =
    'PasswordPrueba2026';

const REFRESH_TOKEN =
    'a'.repeat(64);

const REFRESH_ANTERIOR =
    'b'.repeat(64);


function crearUsuario(
    rol = 'ORGANIZACION',
    estado = 'ACTIVA'
) {

    return {

        id_usuario:
            ID_USUARIO,

        email:
            EMAIL,

        rol,

        estado_cuenta:
            estado,

        password_hash:
            'hash-simulado',

        motivo_bloqueo:
            null

    };

}


function crearResultadoSesion(
    rol = 'ORGANIZACION'
) {

    const ahora = Date.now();

    const dia =
        24 * 60 * 60 * 1000;

    return {

        token:
            'access-token-simulado',

        refreshToken:
            REFRESH_TOKEN,

        tokenType:
            'Bearer',

        expiresIn:
            900,

        sesion: {

            id:
                ID_SESION,

            expiraEn:
                new Date(
                    ahora + 30 * dia
                ),

            expiraAbsolutaEn:
                new Date(
                    ahora + 90 * dia
                )

        },

        user: {

            id:
                ID_USUARIO,

            email:
                EMAIL,

            rol

        }

    };

}


// ======================================================
// FUNCION AUXILIAR DE LOGIN
// ======================================================

function solicitarLoginWeb({

    origen = ORIGEN_PERMITIDO,

    cookie = null,

    datos = {
        email: EMAIL,
        password: PASSWORD
    }

} = {}) {

    const solicitud = request(app)

        .post('/api/auth/web/login');

    if (origen) {

        solicitud.set(
            'Origin',
            origen
        );

    }

    if (cookie) {

        solicitud.set(
            'Cookie',
            cookie
        );

    }

    return solicitud.send(datos);

}


// ======================================================
// PREPARACION
// ======================================================

beforeEach(() => {

    jest.resetAllMocks();

    pool.query.mockResolvedValue({

        rows: [
            crearUsuario()
        ]

    });

    bcrypt.compare
        .mockResolvedValue(true);

    sessionService.crearSesionAutenticada
        .mockResolvedValue(
            crearResultadoSesion()
        );

    sessionService.renovarSesion
        .mockResolvedValue(
            crearResultadoSesion()
        );

    sessionService.cerrarSesion
        .mockResolvedValue({

            cerrada: true

        });

});


afterAll(() => {

    if (corsOriginal === undefined) {

        delete process.env.CORS_ORIGINS;

    } else {

        process.env.CORS_ORIGINS =
            corsOriginal;

    }

});


// ======================================================
// 1. LOGIN WEB
// ======================================================

describe('Integracion del login web', () => {

    test('AW25 - permite iniciar sesion como organizacion', async () => {

        const respuesta =
            await solicitarLoginWeb();

        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.token)
            .toBe('access-token-simulado');

        expect(respuesta.body.user.rol)
            .toBe('ORGANIZACION');

        expect(respuesta.body)
            .not.toHaveProperty('refreshToken');

        expect(
            sessionService.crearSesionAutenticada
        ).toHaveBeenCalledTimes(1);

    });


    test('AW26 - entrega el Refresh Token exclusivamente mediante cookie', async () => {

        const respuesta =
            await solicitarLoginWeb();

        const cookies =
            respuesta.headers['set-cookie'];

        expect(respuesta.status)
            .toBe(200);

        expect(cookies)
            .toHaveLength(1);

        expect(cookies[0])
            .toContain(
                `${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}`
            );

        expect(cookies[0])
            .toContain('HttpOnly');

        expect(cookies[0])
            .toContain('SameSite=Strict');

        expect(cookies[0])
            .toContain('Path=/api/auth/web');

        expect(cookies[0])
            .toContain('Expires=');

        expect(
            JSON.stringify(respuesta.body)
        ).not.toContain(REFRESH_TOKEN);

    });


    test.each([

        ['AW27', 'VOLUNTARIO'],

        ['AW28', 'ADMIN']

    ])(
        '%s - rechaza el acceso web del rol %s',
        async (id, rol) => {

            pool.query.mockResolvedValue({

                rows: [
                    crearUsuario(rol)
                ]

            });

            const respuesta =
                await solicitarLoginWeb();

            expect(respuesta.status)
                .toBe(403);

            expect(respuesta.body.codigo)
                .toBe('ROL_WEB_NO_PERMITIDO');

            expect(
                sessionService.crearSesionAutenticada
            ).not.toHaveBeenCalled();

            expect(
                respuesta.headers['set-cookie']
            ).toBeUndefined();

        }
    );


    test('AW29 - rechaza una contraseña incorrecta', async () => {

        bcrypt.compare
            .mockResolvedValue(false);

        const respuesta =
            await solicitarLoginWeb();

        expect(respuesta.status)
            .toBe(401);

        expect(
            sessionService.crearSesionAutenticada
        ).not.toHaveBeenCalled();

        expect(
            respuesta.headers['set-cookie']
        ).toBeUndefined();

    });


    test('AW30 - rechaza una cuenta bloqueada', async () => {

        pool.query.mockResolvedValue({

            rows: [

                crearUsuario(
                    'ORGANIZACION',
                    'BLOQUEADA'
                )

            ]

        });

        const respuesta =
            await solicitarLoginWeb();

        expect(respuesta.status)
            .toBe(403);

        expect(respuesta.body.codigo)
            .toBe('CUENTA_BLOQUEADA');

        expect(
            sessionService.crearSesionAutenticada
        ).not.toHaveBeenCalled();

    });


    test('AW31 - revoca la sesion web anterior al iniciar otra', async () => {

        const respuesta =
            await solicitarLoginWeb({

                cookie:
                    `${COOKIE_REFRESH_WEB}=${REFRESH_ANTERIOR}`

            });

        expect(respuesta.status)
            .toBe(200);

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledWith(
            REFRESH_ANTERIOR
        );

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledTimes(1);

    });


    test('AW32 - revoca la nueva sesion si falla el reemplazo de la anterior', async () => {

        sessionService.cerrarSesion

            .mockRejectedValueOnce(
                new Error(
                    'Error interno simulado'
                )
            )

            .mockResolvedValueOnce({
                cerrada: true
            });

        const respuesta =
            await solicitarLoginWeb({

                cookie:
                    `${COOKIE_REFRESH_WEB}=${REFRESH_ANTERIOR}`

            });

        expect(respuesta.status)
            .toBe(500);

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenNthCalledWith(
            1,
            REFRESH_ANTERIOR
        );

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenNthCalledWith(
            2,
            REFRESH_TOKEN
        );

        expect(
            respuesta.headers['set-cookie']
        ).toBeUndefined();

        expect(respuesta.body)
            .not.toHaveProperty('token');

    });

});


// ======================================================
// 2. CONFIGURACION CORS REAL
// ======================================================

describe('Integracion CORS y CSRF', () => {

    test('AW33 - permite credenciales desde un origen autorizado', async () => {

        const respuesta =
            await solicitarLoginWeb();

        expect(respuesta.status)
            .toBe(200);

        expect(
            respuesta.headers[
                'access-control-allow-origin'
            ]
        ).toBe(ORIGEN_PERMITIDO);

        expect(
            respuesta.headers[
                'access-control-allow-credentials'
            ]
        ).toBe('true');

    });


    test('AW34 - rechaza login desde un origen no autorizado', async () => {

        const respuesta =
            await solicitarLoginWeb({

                origen:
                    ORIGEN_NO_PERMITIDO

            });

        expect(respuesta.status)
            .toBe(403);

        expect(
            respuesta.headers[
                'access-control-allow-origin'
            ]
        ).toBeUndefined();

        expect(pool.query)
            .not.toHaveBeenCalled();

        expect(
            sessionService.crearSesionAutenticada
        ).not.toHaveBeenCalled();

    });


    test('AW35 - admite preflight de solicitudes JSON autorizadas', async () => {

        const respuesta =
            await request(app)

                .options(
                    '/api/auth/web/login'
                )

                .set(
                    'Origin',
                    ORIGEN_PERMITIDO
                )

                .set(
                    'Access-Control-Request-Method',
                    'POST'
                )

                .set(
                    'Access-Control-Request-Headers',
                    'content-type'
                );

        expect(respuesta.status)
            .toBe(204);

        expect(
            respuesta.headers[
                'access-control-allow-origin'
            ]
        ).toBe(ORIGEN_PERMITIDO);

        expect(
            respuesta.headers[
                'access-control-allow-credentials'
            ]
        ).toBe('true');

        expect(
            respuesta.headers[
                'access-control-allow-methods'
            ]
        ).toContain('POST');

        expect(
            respuesta.headers[
                'access-control-allow-headers'
            ].toLowerCase()
        ).toContain('content-type');

    });


    test('AW36 - conserva compatibilidad con el login movil sin Origin', async () => {

        pool.query.mockResolvedValue({

            rows: [
                crearUsuario('VOLUNTARIO')
            ]

        });

        sessionService.crearSesionAutenticada
            .mockResolvedValue(
                crearResultadoSesion(
                    'VOLUNTARIO'
                )
            );

        const respuesta = await request(app)

            .post('/api/auth/login')

            .send({

                email: EMAIL,

                password: PASSWORD,

                sistemaSesion: true

            });

        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.refreshToken)
            .toBe(REFRESH_TOKEN);

        expect(respuesta.body.user.rol)
            .toBe('VOLUNTARIO');

        expect(
            respuesta.headers['set-cookie']
        ).toBeUndefined();

    });


    test('AW37 - rechaza login web sin Origin', async () => {

        const respuesta =
            await solicitarLoginWeb({

                origen: null

            });

        expect(respuesta.status)
            .toBe(403);

        expect(respuesta.body.codigo)
            .toBe('ORIGEN_WEB_NO_PERMITIDO');

        expect(pool.query)
            .not.toHaveBeenCalled();

    });


    test('AW38 - impide almacenar la respuesta del login en cache', async () => {

        const respuesta =
            await solicitarLoginWeb();

        expect(respuesta.status)
            .toBe(200);

        expect(
            respuesta.headers['cache-control']
        ).toContain('no-store');

        expect(respuesta.headers.pragma)
            .toBe('no-cache');

        expect(respuesta.headers.expires)
            .toBe('0');

    });

});


// ======================================================
// 3. INTEGRACION DE RUTAS DE SESION
// ======================================================

describe('Integracion de rutas de sesion web', () => {

    test('AW39 - integra correctamente la ruta de renovacion', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/refresh')

            .set(
                'Origin',
                ORIGEN_PERMITIDO
            )

            .set(
                'Cookie',
                `${COOKIE_REFRESH_WEB}=${REFRESH_ANTERIOR}`
            )

            .send({});

        expect(respuesta.status)
            .toBe(200);

        expect(
            sessionService.renovarSesion
        ).toHaveBeenCalledWith(
            REFRESH_ANTERIOR
        );

        expect(
            respuesta.headers['set-cookie'][0]
        ).toContain(
            `${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}`
        );

        expect(respuesta.body)
            .not.toHaveProperty('refreshToken');

    });


    test('AW40 - integra correctamente la ruta de logout', async () => {

        const respuesta = await request(app)

            .post('/api/auth/web/logout')

            .set(
                'Origin',
                ORIGEN_PERMITIDO
            )

            .set(
                'Cookie',
                `${COOKIE_REFRESH_WEB}=${REFRESH_TOKEN}`
            )

            .send({});

        expect(respuesta.status)
            .toBe(200);

        expect(respuesta.body.cerrada)
            .toBe(true);

        expect(
            sessionService.cerrarSesion
        ).toHaveBeenCalledWith(
            REFRESH_TOKEN
        );

        expect(
            respuesta.headers['set-cookie'][0]
        ).toContain(
            `${COOKIE_REFRESH_WEB}=;`
        );

    });

});
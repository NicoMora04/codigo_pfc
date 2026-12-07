const express =
    require('express');

const request =
    require('supertest');

const jwt =
    require('jsonwebtoken');


jest.mock(

    '../src/config/db',

    () => ({

        query:
            jest.fn()

    })

);


jest.mock(

    '../src/repositories/sessionRepository',

    () => ({

        consultarEstadoAutenticacion:
            jest.fn()

    })

);


const pool =
    require('../src/config/db');

const repository =
    require('../src/repositories/sessionRepository');

const verificarToken =
    require('../src/middleware/authMiddleware');

const {

    generarAccessToken

} = require('../src/utils/sessionTokens');


// ======================================================
// CONFIGURACION
// ======================================================

const app = express();

app.get(

    '/protegido',

    verificarToken,

    (req, res) => {

        return res.json({

            usuario:
                req.user

        });

    }

);


const ID_USUARIO =
    '11111111-1111-4111-8111-111111111111';

const ID_SESION =
    '22222222-2222-4222-8222-222222222222';


const VARIABLES = [

    'NODE_ENV',

    'JWT_SECRET',

    'SESSION_ACCESS_TOKEN_MINUTES',

    'SESSION_IDLE_DAYS',

    'SESSION_ABSOLUTE_DAYS',

    'SESSION_JWT_ISSUER',

    'SESSION_JWT_AUDIENCE'

];


const valoresOriginales =
    Object.fromEntries(

        VARIABLES.map(

            nombre => [

                nombre,

                process.env[nombre]

            ]

        )

    );


let estado;


beforeEach(() => {

    jest.resetAllMocks();


    for (const nombre of VARIABLES) {

        delete process.env[nombre];

    }


    process.env.NODE_ENV =
        'test';

    process.env.JWT_SECRET =
        'secreto-de-prueba-del-middleware-de-sesiones';



    estado = {

        id_usuario:
            ID_USUARIO,

        rol:
            'VOLUNTARIO',

        estado_cuenta:
            'ACTIVA',

        id_sesion:
            ID_SESION,

        revocado_en:
            null,

        sesion_vigente:
            true

    };


    repository.consultarEstadoAutenticacion
        .mockResolvedValue(estado);

});


afterEach(() => {

    for (const nombre of VARIABLES) {

        const valor =
            valoresOriginales[nombre];

        if (valor === undefined) {

            delete process.env[nombre];

        }

        else {

            process.env[nombre] = valor;

        }

    }

});


function crearToken() {

    return generarAccessToken({

        idUsuario:
            ID_USUARIO,

        idSesion:
            ID_SESION,

        rol:
            'VOLUNTARIO'

    });

}


function consultarProtegido(token) {

    return request(app)

        .get('/protegido')

        .set(

            'Authorization',

            `Bearer ${token}`

        );

}


// ======================================================
// NUEVO SISTEMA DE SESIONES
// ======================================================

describe('Middleware de sesiones', () => {

    test('permite una sesion vigente', async () => {

        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(200);

        expect(response.body.usuario.sid)
            .toBe(ID_SESION);


        expect(
            repository.consultarEstadoAutenticacion
        ).toHaveBeenCalledWith(

            ID_USUARIO,

            ID_SESION

        );

    });


    test('consulta el estado de autenticacion una sola vez', async () => {

        await consultarProtegido(
            crearToken()
        );


        expect(
            repository.consultarEstadoAutenticacion
        ).toHaveBeenCalledTimes(1);


        expect(pool.query)
            .not.toHaveBeenCalled();

    });


    test('rechaza solicitudes sin token', async () => {

        const response =
            await request(app)
                .get('/protegido');


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_REQUERIDO');

    });


    test('rechaza un header Authorization mal formado', async () => {

        const response =
            await request(app)

                .get('/protegido')

                .set(
                    'Authorization',
                    'Token incorrecto'
                );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');

    });


    test('rechaza un JWT invalido', async () => {

        const response =
            await consultarProtegido(
                'token-invalido'
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');


        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

    });


    test('rechaza un Access Token expirado', async () => {

        const tokenValido =
            crearToken();

        const claims =
            jwt.decode(tokenValido);

        const ahora =
            Math.floor(Date.now() / 1000);


        const tokenExpirado =
            jwt.sign(

                {

                    ...claims,

                    iat:
                        ahora - 120,

                    exp:
                        ahora - 60

                },

                process.env.JWT_SECRET,

                {

                    algorithm:
                        'HS256'

                }

            );


        const response =
            await consultarProtegido(
                tokenExpirado
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_EXPIRADO');


        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

    });


    test('rechaza un usuario inexistente', async () => {

        repository.consultarEstadoAutenticacion
            .mockResolvedValue(null);


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('USUARIO_NO_ENCONTRADO');

    });


    test('rechaza cuentas bloqueadas', async () => {

        estado.estado_cuenta =
            'BLOQUEADA';


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(403);

        expect(response.body.codigo)
            .toBe('CUENTA_BLOQUEADA');

    });


    test('rechaza cuentas no activas', async () => {

        estado.estado_cuenta =
            'INACTIVA';


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(403);

        expect(response.body.codigo)
            .toBe('CUENTA_NO_ACTIVA');

    });


    test('rechaza una sesion que no pertenece al usuario', async () => {

        estado.id_sesion =
            null;

        estado.sesion_vigente =
            false;


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('SESION_NO_ENCONTRADA');

    });


    test('rechaza una sesion revocada', async () => {

        estado.revocado_en =
            new Date();

        estado.sesion_vigente =
            false;


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('SESION_REVOCADA');

    });


    test('rechaza una sesion expirada', async () => {

        estado.sesion_vigente =
            false;


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('SESION_EXPIRADA');

    });


    test('utiliza el rol actual registrado en PostgreSQL', async () => {

        estado.rol =
            'ORGANIZACION';


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(200);

        expect(response.body.usuario.rol)
            .toBe('ORGANIZACION');

    });


    test('un error de PostgreSQL no se interpreta como token invalido', async () => {

        repository.consultarEstadoAutenticacion
            .mockRejectedValue(

                new Error(
                    'Error PostgreSQL'
                )

            );


        const response =
            await consultarProtegido(
                crearToken()
            );


        expect(response.status)
            .toBe(503);

        expect(response.body.codigo)
            .toBe('ERROR_INTERNO_SESION');

    });

});


// ======================================================
// RECHAZO DEFINITIVO DE AUTENTICACION LEGACY
// AUTH-01.F5
// ======================================================

describe('Rechazo definitivo de JWT heredados', () => {

    function crearTokenLegacy() {

        return jwt.sign(

            {

                id: ID_USUARIO,

                rol: 'VOLUNTARIO'

            },

            process.env.JWT_SECRET,

            {

                algorithm: 'HS256',

                expiresIn: '8h'

            }

        );

    }


    // ==================================================
    // 1. RECHAZAR JWT HEREDADOS
    // ==================================================

    test('rechaza JWT antiguos con firma válida', async () => {

        const response =
            await consultarProtegido(
                crearTokenLegacy()
            );

        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');

        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

        expect(pool.query)
            .not.toHaveBeenCalled();

    });


    // ==================================================
    // 2. RECHAZAR JWT HEREDADOS EN DESARROLLO
    // ==================================================

    test('rechaza JWT antiguos en desarrollo', async () => {

        process.env.NODE_ENV =
            'development';

        const response =
            await consultarProtegido(
                crearTokenLegacy()
            );

        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');

        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

        expect(pool.query)
            .not.toHaveBeenCalled();

    });


    // ==================================================
    // 3. RECHAZAR JWT HEREDADOS EN PRODUCCION
    // ==================================================

    test('rechaza JWT antiguos en producción', async () => {

        process.env.NODE_ENV =
            'production';

        const response =
            await consultarProtegido(
                crearTokenLegacy()
            );

        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');

        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

        expect(pool.query)
            .not.toHaveBeenCalled();

    });


    // ==================================================
    // 4. RECHAZAR ACCESS TOKENS INCOMPLETOS
    // ==================================================

    test('rechaza un token de sesión que no cumple el contrato de autenticación', async () => {

        const token = jwt.sign(

            {

                id: ID_USUARIO,

                rol: 'VOLUNTARIO',

                sid: ID_SESION,

                tipo: 'access'

            },

            process.env.JWT_SECRET,

            {

                algorithm: 'HS256',

                expiresIn: '8h'

            }

        );


        const response =
            await consultarProtegido(token);


        expect(response.status)
            .toBe(401);

        expect(response.body.codigo)
            .toBe('ACCESS_TOKEN_INVALIDO');

        expect(
            repository.consultarEstadoAutenticacion
        ).not.toHaveBeenCalled();

        expect(pool.query)
            .not.toHaveBeenCalled();

    });

});
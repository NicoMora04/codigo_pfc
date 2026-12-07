const crypto = require('node:crypto');

const jwt = require('jsonwebtoken');

const {

    esUuidValido,

    esRefreshTokenValido,

    generarRefreshToken,

    calcularHashRefreshToken,

    crearRefreshToken,

    generarAccessToken,

    verificarAccessToken

} = require('../src/utils/sessionTokens');


// ======================================================
// PRUEBAS DE UTILIDADES CRIPTOGRAFICAS DE SESIONES
// ======================================================

describe('Utilidades de tokens de sesion', () => {

    const VARIABLES = [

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


    const ID_USUARIO =
        '11111111-1111-4111-8111-111111111111';

    const ID_SESION =
        '22222222-2222-4222-8222-222222222222';

    const SECRETO =
        'secreto-exclusivo-de-pruebas-automatizadas-2026';


    beforeEach(() => {

        for (const nombre of VARIABLES) {

            delete process.env[nombre];

        }

        process.env.JWT_SECRET =
            SECRETO;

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


    function generarTokenPrueba() {

        return generarAccessToken({

            idUsuario: ID_USUARIO,

            idSesion: ID_SESION,

            rol: 'VOLUNTARIO'

        });

    }


    // ==================================================
    // UUID
    // ==================================================

    test('reconoce identificadores UUID validos', () => {

        expect(
            esUuidValido(ID_USUARIO)
        ).toBe(true);

    });


    test.each([

        null,

        undefined,

        '',

        123,

        'usuario-invalido'

    ])(

        'rechaza identificadores UUID invalidos: %s',

        valor => {

            expect(
                esUuidValido(valor)
            ).toBe(false);

        }

    );


    // ==================================================
    // REFRESH TOKEN
    // ==================================================

    test('genera un Refresh Token de 64 caracteres', () => {

        const token =
            generarRefreshToken();

        expect(token)
            .toHaveLength(64);

    });


    test('genera Refresh Tokens hexadecimales', () => {

        const token =
            generarRefreshToken();

        expect(token)
            .toMatch(/^[a-f0-9]{64}$/);

    });


    test('los Refresh Tokens generados son diferentes', () => {

        const tokens =
            new Set(

                Array.from(

                    { length: 100 },

                    () => generarRefreshToken()

                )

            );

        expect(tokens.size)
            .toBe(100);

    });


    test('reconoce un Refresh Token valido', () => {

        expect(

            esRefreshTokenValido(
                'a'.repeat(64)
            )

        ).toBe(true);

    });


    test.each([

        null,

        undefined,

        '',

        'a'.repeat(63),

        'a'.repeat(65),

        'g'.repeat(64),

        'A'.repeat(64)

    ])(

        'rechaza formatos de Refresh Token invalidos: %s',

        token => {

            expect(
                esRefreshTokenValido(token)
            ).toBe(false);

        }

    );


    test('calcula un hash SHA-256 hexadecimal', () => {

        const token =
            generarRefreshToken();

        const hash =
            calcularHashRefreshToken(token);

        expect(hash)
            .toMatch(/^[a-f0-9]{64}$/);

    });


    test('el hash coincide con el resultado criptografico esperado', () => {

        const token =
            'a'.repeat(64);

        const esperado =
            crypto

                .createHash('sha256')

                .update(token, 'utf8')

                .digest('hex');

        expect(

            calcularHashRefreshToken(token)

        ).toBe(esperado);

    });


    test('el hash es determinista', () => {

        const token =
            generarRefreshToken();

        expect(

            calcularHashRefreshToken(token)

        ).toBe(

            calcularHashRefreshToken(token)

        );

    });


    test('el hash es diferente del token original', () => {

        const token =
            generarRefreshToken();

        expect(

            calcularHashRefreshToken(token)

        ).not.toBe(token);

    });


    test('rechaza el hash de un token invalido', () => {

        expect(

            () => calcularHashRefreshToken(
                'token-invalido'
            )

        ).toThrow();

    });


    test('genera el Refresh Token y su hash conjuntamente', () => {

        const resultado =
            crearRefreshToken();

        expect(

            calcularHashRefreshToken(
                resultado.token
            )

        ).toBe(resultado.tokenHash);

    });


    // ==================================================
    // ACCESS TOKEN
    // ==================================================

    test('genera un Access Token JWT', () => {

        const token =
            generarTokenPrueba();

        expect(
            token.split('.')
        ).toHaveLength(3);

    });


    test('verifica un Access Token valido', () => {

        const token =
            generarTokenPrueba();

        const decoded =
            verificarAccessToken(token);

        expect(decoded.id)
            .toBe(ID_USUARIO);

        expect(decoded.sid)
            .toBe(ID_SESION);

        expect(decoded.rol)
            .toBe('VOLUNTARIO');

        expect(decoded.tipo)
            .toBe('access');

    });


    test('incluye emisor y audiencia', () => {

        const decoded =
            verificarAccessToken(
                generarTokenPrueba()
            );

        expect(decoded.iss)
            .toBe('voluntariado-geolocalizado');

        expect(decoded.aud)
            .toBe('voluntariado-geolocalizado-api');

    });


    test('respeta la duracion predeterminada', () => {

        const decoded =
            verificarAccessToken(
                generarTokenPrueba()
            );

        expect(

            decoded.exp - decoded.iat

        ).toBe(900);

    });


    test('respeta la duracion personalizada', () => {

        process.env.SESSION_ACCESS_TOKEN_MINUTES =
            '5';

        const decoded =
            verificarAccessToken(
                generarTokenPrueba()
            );

        expect(

            decoded.exp - decoded.iat

        ).toBe(300);

    });


    test('cada Access Token posee un identificador unico', () => {

        const primero =
            verificarAccessToken(
                generarTokenPrueba()
            );

        const segundo =
            verificarAccessToken(
                generarTokenPrueba()
            );

        expect(primero.jti)
            .not.toBe(segundo.jti);

    });


    test('rechaza tokens firmados con otro secreto', () => {

        const token =
            generarTokenPrueba();

        process.env.JWT_SECRET =
            'otro-secreto-exclusivo-de-pruebas-automatizadas';

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza tokens alterados', () => {

        const token =
            generarTokenPrueba();

        const partes =
            token.split('.');

        partes[2] =

            (
                partes[2][0] === 'a'
                    ? 'b'
                    : 'a'
            ) +

            partes[2].slice(1);

        expect(

            () => verificarAccessToken(
                partes.join('.')
            )

        ).toThrow();

    });


    test('rechaza tokens expirados', () => {

        const token = jwt.sign(

            {

                id: ID_USUARIO,

                sid: ID_SESION,

                rol: 'VOLUNTARIO',

                tipo: 'access',

                jti: crypto.randomUUID()

            },

            SECRETO,

            {

                expiresIn: -60,

                issuer:
                    'voluntariado-geolocalizado',

                audience:
                    'voluntariado-geolocalizado-api'

            }

        );

        expect(

            () => verificarAccessToken(token)

        ).toThrow(jwt.TokenExpiredError);

    });


    test('rechaza tokens sin identificador de sesion', () => {

        const token = jwt.sign(

            {

                id: ID_USUARIO,

                rol: 'VOLUNTARIO',

                tipo: 'access',

                jti: crypto.randomUUID()

            },

            SECRETO,

            {

                expiresIn: '15m',

                issuer:
                    'voluntariado-geolocalizado',

                audience:
                    'voluntariado-geolocalizado-api'

            }

        );

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza tokens de un tipo diferente', () => {

        const token = jwt.sign(

            {

                id: ID_USUARIO,

                sid: ID_SESION,

                rol: 'VOLUNTARIO',

                tipo: 'refresh',

                jti: crypto.randomUUID()

            },

            SECRETO,

            {

                expiresIn: '15m',

                issuer:
                    'voluntariado-geolocalizado',

                audience:
                    'voluntariado-geolocalizado-api'

            }

        );

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza un emisor diferente', () => {

        const token =
            generarTokenPrueba();

        process.env.SESSION_JWT_ISSUER =
            'otro-emisor';

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza una audiencia diferente', () => {

        const token =
            generarTokenPrueba();

        process.env.SESSION_JWT_AUDIENCE =
            'otra-audiencia';

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza un algoritmo JWT diferente', () => {

        const token = jwt.sign(

            {

                id: ID_USUARIO,

                sid: ID_SESION,

                rol: 'VOLUNTARIO',

                tipo: 'access',

                jti: crypto.randomUUID()

            },

            SECRETO,

            {

                algorithm: 'HS384',

                expiresIn: '15m',

                issuer:
                    'voluntariado-geolocalizado',

                audience:
                    'voluntariado-geolocalizado-api'

            }

        );

        expect(

            () => verificarAccessToken(token)

        ).toThrow();

    });


    test('rechaza un identificador de usuario invalido', () => {

        expect(

            () => generarAccessToken({

                idUsuario: 'invalido',

                idSesion: ID_SESION,

                rol: 'VOLUNTARIO'

            })

        ).toThrow();

    });


    test('rechaza un identificador de sesion invalido', () => {

        expect(

            () => generarAccessToken({

                idUsuario: ID_USUARIO,

                idSesion: 'invalido',

                rol: 'VOLUNTARIO'

            })

        ).toThrow();

    });


    test('rechaza un rol vacio', () => {

        expect(

            () => generarAccessToken({

                idUsuario: ID_USUARIO,

                idSesion: ID_SESION,

                rol: ''

            })

        ).toThrow();

    });


    test('el Access Token no contiene el Refresh Token ni su hash', () => {

        const decoded =
            verificarAccessToken(
                generarTokenPrueba()
            );

        expect(decoded)
            .not.toHaveProperty('refreshToken');

        expect(decoded)
            .not.toHaveProperty('tokenHash');

        expect(decoded)
            .not.toHaveProperty('password');

    });

});
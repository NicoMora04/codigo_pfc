const crypto = require('crypto');

const config =
    require('../src/config/passwordRecovery');

const {

    normalizarCorreo,

    normalizarIp,

    identificarCorreo,

    identificarIp,

    generarToken,

    hashearToken,

    validarToken,

} = require('../src/utils/passwordRecovery');


// ======================================================
// PRUEBAS UNITARIAS DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Utilidades de recuperación de contraseña', () => {

    const secretoOriginal =
        process.env.PASSWORD_RECOVERY_HMAC_SECRET;


    beforeAll(() => {

        // Clave exclusivamente destinada a pruebas.

        process.env.PASSWORD_RECOVERY_HMAC_SECRET =
            'ab'.repeat(32);

    });


    afterAll(() => {

        if (secretoOriginal === undefined) {

            delete process.env
                .PASSWORD_RECOVERY_HMAC_SECRET;

        }

        else {

            process.env.PASSWORD_RECOVERY_HMAC_SECRET =
                secretoOriginal;

        }

    });


    // ==================================================
    // 1. NORMALIZACION DEL CORREO
    // ==================================================

    describe('normalizarCorreo', () => {

        test('acepta un correo válido', () => {

            expect(
                normalizarCorreo('voluntario@example.com')
            ).toBe('voluntario@example.com');

        });


        test('elimina espacios exteriores', () => {

            expect(
                normalizarCorreo('  voluntario@example.com  ')
            ).toBe('voluntario@example.com');

        });


        test('conserva las mayúsculas para compatibilidad con el registro actual', () => {

            expect(
                normalizarCorreo('Voluntario@Example.com')
            ).toBe('Voluntario@Example.com');

        });


        test.each([

            null,

            undefined,

            123,

            true,

            {},

            [],

            '',

            '   ',

            'correo',

            'correo@',

            '@example.com',

            'correo@example',

            'correo@@example.com',

            'correo invalido@example.com',

        ])('rechaza correo inválido: %p', valor => {

            expect(
                normalizarCorreo(valor)
            ).toBeNull();

        });


        test('rechaza correos que superan los 255 caracteres', () => {

            const email =
                'a'.repeat(250) + '@example.com';

            expect(
                normalizarCorreo(email)
            ).toBeNull();

        });

    });


    // ==================================================
    // 2. NORMALIZACION DE IP
    // ==================================================

    describe('normalizarIp', () => {

        test('acepta IPv4', () => {

            expect(
                normalizarIp('192.168.1.10')
            ).toBe('192.168.1.10');

        });
        test('normaliza IPv4 mapeada en formato hexadecimal', () => {

    expect(

        normalizarIp('::ffff:c0a8:10a')

    ).toBe('192.168.1.10');

});


test('normaliza IPv4 mapeada en representación expandida', () => {

    expect(

        normalizarIp(
            '0:0:0:0:0:ffff:c0a8:010a'
        )

    ).toBe('192.168.1.10');

});


        test('normaliza IPv4 representada como IPv6', () => {

            expect(
                normalizarIp('::ffff:192.168.1.10')
            ).toBe('192.168.1.10');

        });


        test('elimina espacios exteriores de IPv4', () => {

            expect(
                normalizarIp(' 192.168.1.10 ')
            ).toBe('192.168.1.10');

        });


        test('acepta IPv6 loopback', () => {

            expect(
                normalizarIp('::1')
            ).toBe('::1');

        });


        test('normaliza representaciones IPv6 equivalentes', () => {

            expect(
                normalizarIp(
                    '2001:0db8:0000:0000:0000:0000:0000:0001'
                )
            ).toBe(
                normalizarIp('2001:db8::1')
            );

        });


        test('normaliza mayúsculas de IPv6', () => {

            expect(
                normalizarIp('2001:DB8::1')
            ).toBe(
                normalizarIp('2001:db8::1')
            );

        });


        test.each([

            null,

            undefined,

            123,

            {},

            [],

            '',

            'localhost',

            '999.999.999.999',

            '192.168.1.1:3000',

            '192.168.1.1, 192.168.1.2',

        ])('rechaza IP inválida: %p', valor => {

            expect(
                normalizarIp(valor)
            ).toBeNull();

        });

    });


    // ==================================================
    // 3. IDENTIFICADORES HMAC DE CORREO
    // ==================================================

    describe('identificarCorreo', () => {

        test('genera un identificador hexadecimal de 64 caracteres', () => {

            const identificador =
                identificarCorreo('voluntario@example.com');

            expect(identificador)
                .toMatch(/^[0-9a-f]{64}$/);

        });


        test('genera el mismo identificador para el mismo correo', () => {

            expect(
                identificarCorreo('voluntario@example.com')
            ).toBe(
                identificarCorreo('voluntario@example.com')
            );

        });


        test('ignora mayúsculas al generar el identificador', () => {

            expect(
                identificarCorreo('Voluntario@Example.com')
            ).toBe(
                identificarCorreo('voluntario@example.com')
            );

        });


        test('ignora espacios exteriores', () => {

            expect(
                identificarCorreo('  voluntario@example.com  ')
            ).toBe(
                identificarCorreo('voluntario@example.com')
            );

        });


        test('genera identificadores distintos para correos diferentes', () => {

            expect(
                identificarCorreo('uno@example.com')
            ).not.toBe(
                identificarCorreo('dos@example.com')
            );

        });


        test('utiliza HMAC-SHA256 con separación de dominio', () => {

            const esperado = crypto

                .createHmac(
                    'sha256',
                    config.obtenerClaveHmac()
                )

                .update('correo:voluntario@example.com')

                .digest('hex');


            expect(
                identificarCorreo('voluntario@example.com')
            ).toBe(esperado);

        });


        test('rechaza correos inválidos', () => {

            expect(() => {

                identificarCorreo('correo-invalido');

            }).toThrow('Correo invalido');

        });

    });


    // ==================================================
    // 4. IDENTIFICADORES HMAC DE IP
    // ==================================================

    describe('identificarIp', () => {

        test('genera un identificador hexadecimal válido', () => {

            expect(
                identificarIp('192.168.1.10')
            ).toMatch(/^[0-9a-f]{64}$/);

        });
        test('todas las representaciones IPv4 equivalentes comparten identificador', () => {

    const esperado =
        identificarIp('192.168.1.10');


    expect(

        identificarIp('::ffff:192.168.1.10')

    ).toBe(esperado);


    expect(

        identificarIp('::ffff:c0a8:10a')

    ).toBe(esperado);


    expect(

        identificarIp(
            '0:0:0:0:0:ffff:c0a8:010a'
        )

    ).toBe(esperado);

});


test('agrupa direcciones IPv6 del mismo prefijo /64', () => {

    expect(

        identificarIp('2001:db8:abcd:1234::1')

    ).toBe(

        identificarIp('2001:db8:abcd:1234::2')

    );

});


test('distingue direcciones IPv6 de diferentes prefijos', () => {

    expect(

        identificarIp('2001:db8:abcd:1234::1')

    ).not.toBe(

        identificarIp('2001:db8:abcd:1235::1')

    );

});


        test('IPv4 e IPv4 mapeada generan el mismo identificador', () => {

            expect(
                identificarIp('192.168.1.10')
            ).toBe(
                identificarIp('::ffff:192.168.1.10')
            );

        });


        test('IPv6 equivalentes generan el mismo identificador', () => {

            expect(
                identificarIp('2001:0db8:0:0:0:0:0:1')
            ).toBe(
                identificarIp('2001:db8::1')
            );

        });


        test('direcciones diferentes generan identificadores diferentes', () => {

            expect(
                identificarIp('192.168.1.10')
            ).not.toBe(
                identificarIp('192.168.1.11')
            );

        });


        test('utiliza HMAC-SHA256 con separación de dominio', () => {

            const esperado = crypto

                .createHmac(
                    'sha256',
                    config.obtenerClaveHmac()
                )

                .update('ip:192.168.1.10')

                .digest('hex');


            expect(
                identificarIp('192.168.1.10')
            ).toBe(esperado);

        });


        test('rechaza direcciones inválidas', () => {

            expect(() => {

                identificarIp('direccion-invalida');

            }).toThrow('Direccion IP invalida');

        });

    });


    // ==================================================
    // 5. GENERACION DE TOKENS
    // ==================================================

    describe('generarToken', () => {

        test('genera un token hexadecimal de 64 caracteres', () => {

            const token = generarToken();

            expect(token)
                .toMatch(/^[0-9a-f]{64}$/);

        });


        test('genera tokens de 32 bytes', () => {

            const token = generarToken();

            expect(
                Buffer.from(token, 'hex').length
            ).toBe(32);

        });


        test('genera tokens diferentes en una muestra de 100', () => {

            const tokens = Array.from(

                { length: 100 },

                () => generarToken()

            );


            expect(
                new Set(tokens).size
            ).toBe(100);

        });

    });


    // ==================================================
    // 6. HASH DE TOKENS
    // ==================================================

    describe('hashearToken', () => {

        test('genera un hash SHA-256 de 64 caracteres', () => {

            const token = generarToken();

            expect(
                hashearToken(token)
            ).toMatch(/^[0-9a-f]{64}$/);

        });


        test('el hash no coincide con el token original', () => {

            const token = generarToken();

            expect(
                hashearToken(token)
            ).not.toBe(token);

        });


        test('el mismo token produce el mismo hash', () => {

            const token = generarToken();

            expect(
                hashearToken(token)
            ).toBe(
                hashearToken(token)
            );

        });


        test('coincide con el cálculo SHA-256 de Node.js', () => {

            const token = generarToken();

            const esperado = crypto

                .createHash('sha256')

                .update(token)

                .digest('hex');


            expect(
                hashearToken(token)
            ).toBe(esperado);

        });

    });


    // ==================================================
    // 7. VALIDACION DEL TOKEN
    // ==================================================

    describe('validarToken', () => {

        test('acepta un token generado por el sistema', () => {

            expect(
                validarToken(generarToken())
            ).toBe(true);

        });


        test.each([

            null,

            undefined,

            123,

            {},

            [],

            '',

            'abc',

            'a'.repeat(63),

            'a'.repeat(65),

            'g'.repeat(64),

            'A'.repeat(64),

            ' '.repeat(64),

        ])('rechaza token inválido: %p', valor => {

            expect(
                validarToken(valor)
            ).toBe(false);

        });

    });

});
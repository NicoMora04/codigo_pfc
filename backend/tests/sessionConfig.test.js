const {

    obtenerConfiguracionSesiones,

    obtenerSecretoJwt

} = require('../src/config/session');


// ======================================================
// PRUEBAS DE CONFIGURACION DE SESIONES
// ======================================================

describe('Configuracion del sistema de sesiones', () => {

    const VARIABLES = [

        'SESSION_ACCESS_TOKEN_MINUTES',

        'SESSION_IDLE_DAYS',

        'SESSION_ABSOLUTE_DAYS',

        'SESSION_JWT_ISSUER',

        'SESSION_JWT_AUDIENCE',

        'JWT_SECRET'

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


    beforeEach(() => {

        for (const nombre of VARIABLES) {

            delete process.env[nombre];

        }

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


    test('utiliza los valores predeterminados', () => {

        const config =
            obtenerConfiguracionSesiones();

        expect(config.accessTokenMinutes)
            .toBe(15);

        expect(config.idleDays)
            .toBe(30);

        expect(config.absoluteDays)
            .toBe(90);

        expect(config.refreshTokenBytes)
            .toBe(32);

        expect(config.jwtAlgorithm)
            .toBe('HS256');

    });


    test('convierte correctamente minutos a segundos', () => {

        const config =
            obtenerConfiguracionSesiones();

        expect(config.accessTokenSeconds)
            .toBe(900);

    });


    test('convierte correctamente dias a milisegundos', () => {

        const config =
            obtenerConfiguracionSesiones();

        expect(config.idleMilliseconds)
            .toBe(30 * 86400000);

        expect(config.absoluteMilliseconds)
            .toBe(90 * 86400000);

    });


    test('permite configurar duraciones personalizadas', () => {

        process.env.SESSION_ACCESS_TOKEN_MINUTES = '20';

        process.env.SESSION_IDLE_DAYS = '10';

        process.env.SESSION_ABSOLUTE_DAYS = '60';

        const config =
            obtenerConfiguracionSesiones();

        expect(config.accessTokenMinutes)
            .toBe(20);

        expect(config.idleDays)
            .toBe(10);

        expect(config.absoluteDays)
            .toBe(60);

    });


    test.each([

        '0',

        '-1',

        '1.5',

        'abc',

        'Infinity',

        '61'

    ])(

        'rechaza una duracion de Access Token invalida: %s',

        valor => {

            process.env.SESSION_ACCESS_TOKEN_MINUTES =
                valor;

            expect(
                obtenerConfiguracionSesiones
            ).toThrow();

        }

    );


    test('rechaza expiracion por inactividad superior a la absoluta', () => {

        process.env.SESSION_IDLE_DAYS = '90';

        process.env.SESSION_ABSOLUTE_DAYS = '30';

        expect(
            obtenerConfiguracionSesiones
        ).toThrow();

    });


    test('permite que ambas expiraciones sean iguales', () => {

        process.env.SESSION_IDLE_DAYS = '30';

        process.env.SESSION_ABSOLUTE_DAYS = '30';

        const config =
            obtenerConfiguracionSesiones();

        expect(config.idleDays)
            .toBe(config.absoluteDays);

    });


    test('permite configurar issuer y audience', () => {

        process.env.SESSION_JWT_ISSUER =
            'emisor-prueba';

        process.env.SESSION_JWT_AUDIENCE =
            'audiencia-prueba';

        const config =
            obtenerConfiguracionSesiones();

        expect(config.jwtIssuer)
            .toBe('emisor-prueba');

        expect(config.jwtAudience)
            .toBe('audiencia-prueba');

    });


    test('rechaza issuer vacio', () => {

        process.env.SESSION_JWT_ISSUER =
            '';

        expect(
            obtenerConfiguracionSesiones
        ).toThrow();

    });


    test('rechaza audience compuesto solamente por espacios', () => {

        process.env.SESSION_JWT_AUDIENCE =
            '   ';

        expect(
            obtenerConfiguracionSesiones
        ).toThrow();

    });


    test('rechaza JWT_SECRET ausente', () => {

        expect(
            obtenerSecretoJwt
        ).toThrow();

    });


    test('rechaza JWT_SECRET demasiado corto', () => {

        process.env.JWT_SECRET =
            'secreto-corto';

        expect(
            obtenerSecretoJwt
        ).toThrow();

    });


    test('acepta JWT_SECRET con longitud suficiente', () => {

        process.env.JWT_SECRET =
            'a'.repeat(64);

        expect(
            obtenerSecretoJwt()
        ).toBe('a'.repeat(64));

    });


    test('la configuracion devuelta es inmutable', () => {

        expect(

            Object.isFrozen(
                obtenerConfiguracionSesiones()
            )

        ).toBe(true);

    });

});
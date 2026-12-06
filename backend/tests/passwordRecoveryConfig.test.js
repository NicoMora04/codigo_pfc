// ======================================================
// PRUEBAS DE CONFIGURACION DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Configuración de recuperación de contraseña', () => {

    const entornoOriginal = {

        ...process.env,

    };


    const VARIABLES = [

        'PASSWORD_RECOVERY_HMAC_SECRET',

        'PASSWORD_RECOVERY_TOKEN_MINUTES',

        'PASSWORD_RECOVERY_COOLDOWN_SECONDS',

        'PASSWORD_RECOVERY_WINDOW_MINUTES',

        'PASSWORD_RECOVERY_MAX_EMAIL_REQUESTS',

        'PASSWORD_RECOVERY_MAX_IP_REQUESTS',

        'PASSWORD_RECOVERY_RETENTION_HOURS',

    ];


    function cargarConfiguracion() {

        jest.resetModules();

        return require(
            '../src/config/passwordRecovery'
        );

    }


    beforeEach(() => {

        process.env = {

            ...entornoOriginal,

        };


        for (const variable of VARIABLES) {

            delete process.env[variable];

        }

    });


    afterEach(() => {

        process.env = {

            ...entornoOriginal,

        };

        jest.resetModules();

    });


    // ==================================================
    // 1. CONFIGURACION PREDETERMINADA
    // ==================================================

    test('utiliza los valores predeterminados', () => {

        const config = cargarConfiguracion();


        expect(config).toMatchObject({

            tokenMinutes: 15,

            cooldownSeconds: 60,

            windowMinutes: 15,

            maxEmailRequests: 3,

            maxIpRequests: 10,

            retentionHours: 24,

        });

    });


    test('permite configurar valores mediante variables de entorno', () => {

        process.env.PASSWORD_RECOVERY_TOKEN_MINUTES = '20';

        process.env.PASSWORD_RECOVERY_COOLDOWN_SECONDS = '30';

        process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '10';

        process.env.PASSWORD_RECOVERY_MAX_EMAIL_REQUESTS = '4';

        process.env.PASSWORD_RECOVERY_MAX_IP_REQUESTS = '15';

        process.env.PASSWORD_RECOVERY_RETENTION_HOURS = '48';


        const config = cargarConfiguracion();


        expect(config).toMatchObject({

            tokenMinutes: 20,

            cooldownSeconds: 30,

            windowMinutes: 10,

            maxEmailRequests: 4,

            maxIpRequests: 15,

            retentionHours: 48,

        });

    });


    test('utiliza valores predeterminados ante variables vacías', () => {

        process.env.PASSWORD_RECOVERY_TOKEN_MINUTES = '';

        process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '   ';


        const config = cargarConfiguracion();


        expect(config.tokenMinutes).toBe(15);

        expect(config.windowMinutes).toBe(15);

    });


    test('la configuración está protegida contra modificaciones', () => {

        const config = cargarConfiguracion();

        expect(
            Object.isFrozen(config)
        ).toBe(true);

    });


    // ==================================================
    // 2. VALIDACION DE PARAMETROS NUMERICOS
    // ==================================================

    test.each([

        '0',

        '-1',

        'abc',

        '1.5',

        'Infinity',

        '9007199254740992',

    ])('rechaza una vigencia inválida: %s', valor => {

        process.env.PASSWORD_RECOVERY_TOKEN_MINUTES =
            valor;


        expect(() => {

            cargarConfiguracion();

        }).toThrow(
            'Configuracion invalida: PASSWORD_RECOVERY_TOKEN_MINUTES'
        );

    });


    test.each([

        'PASSWORD_RECOVERY_COOLDOWN_SECONDS',

        'PASSWORD_RECOVERY_WINDOW_MINUTES',

        'PASSWORD_RECOVERY_MAX_EMAIL_REQUESTS',

        'PASSWORD_RECOVERY_MAX_IP_REQUESTS',

        'PASSWORD_RECOVERY_RETENTION_HOURS',

    ])('rechaza valores negativos en %s', variable => {

        process.env[variable] = '-1';


        expect(() => {

            cargarConfiguracion();

        }).toThrow(
            `Configuracion invalida: ${variable}`
        );

    });


    // ==================================================
    // 3. COHERENCIA DE LA POLITICA
    // ==================================================

    test('rechaza un intervalo superior a la ventana de limitación', () => {

        process.env.PASSWORD_RECOVERY_COOLDOWN_SECONDS = '120';

        process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '1';


        expect(() => {

            cargarConfiguracion();

        }).toThrow(
            'El intervalo entre solicitudes supera la ventana de limitacion'
        );

    });


    test('permite un intervalo igual a la ventana', () => {

        process.env.PASSWORD_RECOVERY_COOLDOWN_SECONDS = '60';

        process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '1';


        expect(() => {

            cargarConfiguracion();

        }).not.toThrow();

    });


    test('rechaza una retención inferior a la ventana de limitación', () => {

        process.env.PASSWORD_RECOVERY_RETENTION_HOURS = '1';

        process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '120';


        expect(() => {

            cargarConfiguracion();

        }).toThrow(
            'La retencion de solicitudes es inferior a la ventana de limitacion'
        );

    });


    // ==================================================
    // 4. VALIDACION DE CLAVE HMAC
    // ==================================================

    test('acepta una clave hexadecimal de 64 caracteres', () => {

        process.env.PASSWORD_RECOVERY_HMAC_SECRET =
            'ab'.repeat(32);


        const config = cargarConfiguracion();

        const clave = config.obtenerClaveHmac();


        expect(
            Buffer.isBuffer(clave)
        ).toBe(true);


        expect(clave.length).toBe(32);

    });


    test('acepta caracteres hexadecimales en mayúsculas', () => {

        process.env.PASSWORD_RECOVERY_HMAC_SECRET =
            'AB'.repeat(32);


        const config = cargarConfiguracion();


        expect(
            config.obtenerClaveHmac().length
        ).toBe(32);

    });


    test('rechaza la ausencia de clave HMAC', () => {

        const config = cargarConfiguracion();


        expect(() => {

            config.obtenerClaveHmac();

        }).toThrow(
            'PASSWORD_RECOVERY_HMAC_SECRET debe contener 64 caracteres hexadecimales'
        );

    });


    test.each([

        '',

        'clave-invalida',

        'a'.repeat(63),

        'a'.repeat(65),

        'z'.repeat(64),

    ])('rechaza una clave HMAC inválida: %p', valor => {

        process.env.PASSWORD_RECOVERY_HMAC_SECRET =
            valor;


        const config = cargarConfiguracion();


        expect(() => {

            config.obtenerClaveHmac();

        }).toThrow(
            'PASSWORD_RECOVERY_HMAC_SECRET debe contener 64 caracteres hexadecimales'
        );

    });

});
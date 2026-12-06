jest.mock(

    '../src/repositories/passwordRecoveryRepository'

);


jest.mock('bcrypt', () => ({

    hash: jest.fn(),

}));


const repository =
    require('../src/repositories/passwordRecoveryRepository');

const bcrypt =
    require('bcrypt');

const config =
    require('../src/config/passwordRecovery');

const service =
    require('../src/services/passwordRecoveryService');

const {

    identificarCorreo,

    identificarIp,

    hashearToken,

} = require('../src/utils/passwordRecovery');


// ======================================================
// PRUEBAS DEL SERVICIO DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Servicio de recuperación de contraseña', () => {

    const EMAIL = 'usuario@example.com';

    const IP = '192.168.1.10';

    const ID_USUARIO =
        '11111111-1111-4111-8111-111111111111';

    const ID_TOKEN =
        '22222222-2222-4222-8222-222222222222';

    const TOKEN = 'a'.repeat(64);

    const PASSWORD = 'NuevaPassword123';

    const PASSWORD_HASH = 'hash-bcrypt-simulado';

    const client = {};

    const secretoOriginal =
        process.env.PASSWORD_RECOVERY_HMAC_SECRET;


    beforeAll(() => {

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


    beforeEach(() => {

        jest.resetAllMocks();


        repository.ejecutarTransaccion

            .mockImplementation(

                async operacion =>
                    operacion(client)

            );


        repository.consultarSolicitudesIp

            .mockResolvedValue({

                cantidad: 0,

            });


        repository.consultarSolicitudesCorreo

    .mockResolvedValue({

        cantidad: 0,

        ultima_solicitud: null,

        dentro_del_intervalo: false,

    });


        repository.bloquearUsuarioPorCorreo

            .mockResolvedValue({

                id_usuario: ID_USUARIO,

                email: EMAIL,

                estado_cuenta: 'ACTIVA',

            });


        repository.bloquearUsuarioPorId

            .mockResolvedValue({

                id_usuario: ID_USUARIO,

                estado_cuenta: 'ACTIVA',

            });


        repository.crearToken

            .mockResolvedValue({

                id_token: ID_TOKEN,

                expira_en: new Date(

                    Date.now() +

                    config.tokenMinutes * 60 * 1000

                ),

            });


        repository.buscarUsuarioPorToken

            .mockResolvedValue({

                id_usuario: ID_USUARIO,

            });


        repository.bloquearTokenVigente

            .mockResolvedValue({

                id_token: ID_TOKEN,

                id_usuario: ID_USUARIO,

            });


        repository.marcarTokenUtilizado

            .mockResolvedValue(1);


        repository.actualizarPassword

            .mockResolvedValue(1);


        bcrypt.hash.mockResolvedValue(

            PASSWORD_HASH

        );

    });


    // ==================================================
    // 1. VALIDACIONES DE ENTRADA
    // ==================================================

    describe('Validaciones', () => {

        test.each([

            null,

            undefined,

            '',

            '   ',

            'correo-invalido',

            123,

            {},

        ])('rechaza correo inválido: %p', async email => {

            await expect(

                service.prepararSolicitud(email, IP)

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(repository.ejecutarTransaccion)
                .not.toHaveBeenCalled();

        });


        test.each([

            null,

            undefined,

            '',

            'ip-invalida',

        ])('rechaza IP inválida: %p', async ip => {

            await expect(

                service.prepararSolicitud(EMAIL, ip)

            ).rejects.toMatchObject({

                status: 503,

            });


            expect(repository.ejecutarTransaccion)
                .not.toHaveBeenCalled();

        });


        test('normaliza espacios del correo antes de buscar la cuenta', async () => {

            await service.prepararSolicitud(

                `  ${EMAIL}  `,

                IP

            );


            expect(repository.bloquearUsuarioPorCorreo)

                .toHaveBeenCalledWith(

                    client,

                    EMAIL

                );

        });

    });


    // ==================================================
    // 2. SOLICITUD ADMITIDA
    // ==================================================

    describe('Solicitud de recuperación admitida', () => {

        test('genera los datos de envío para una cuenta activa', async () => {

            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            expect(resultado.estado)
                .toBe('PROCESADA');

            expect(resultado.envio)
                .toMatchObject({

                    idToken: ID_TOKEN,

                    idUsuario: ID_USUARIO,

                    email: EMAIL,

                });


            expect(resultado.envio.token)
                .toMatch(/^[0-9a-f]{64}$/);

        });


        test('almacena el hash y no el token original', async () => {

            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            const tokenOriginal =
                resultado.envio.token;


            expect(repository.crearToken)

                .toHaveBeenCalledWith(

                    client,

                    ID_USUARIO,

                    hashearToken(tokenOriginal),

                    config.tokenMinutes

                );


            expect(
                repository.crearToken.mock.calls[0][2]
            ).not.toBe(tokenOriginal);

        });


        test('utiliza identificadores HMAC para controlar solicitudes', async () => {

            await service.prepararSolicitud(

                EMAIL,

                IP

            );


            expect(repository.bloquearIdentificadores)

                .toHaveBeenCalledWith(

                    client,

                    identificarCorreo(EMAIL),

                    identificarIp(IP)

                );


           expect(repository.registrarSolicitud)

    .toHaveBeenCalledWith(

        client,

        identificarCorreo(EMAIL),

        identificarIp(IP),

        'ADMITIDA'

    );

        });


        test('invalida tokens anteriores antes de crear uno nuevo', async () => {

            await service.prepararSolicitud(

                EMAIL,

                IP

            );


            expect(repository.invalidarTokensPendientes)

                .toHaveBeenCalledWith(

                    client,

                    ID_USUARIO,

                    'NUEVA_SOLICITUD'

                );


            expect(

                repository.invalidarTokensPendientes

                    .mock.invocationCallOrder[0]

            ).toBeLessThan(

                repository.crearToken

                    .mock.invocationCallOrder[0]

            );

        });


        test('bloquea al usuario antes de modificar sus tokens', async () => {

            await service.prepararSolicitud(

                EMAIL,

                IP

            );


            expect(

                repository.bloquearUsuarioPorCorreo

                    .mock.invocationCallOrder[0]

            ).toBeLessThan(

                repository.invalidarTokensPendientes

                    .mock.invocationCallOrder[0]

            );

        });

    });


    // ==================================================
    // 3. PRIVACIDAD DE LAS CUENTAS
    // ==================================================

    describe('Privacidad de cuentas', () => {

        test('procesa un correo inexistente sin generar token', async () => {

            repository.bloquearUsuarioPorCorreo

                .mockResolvedValue(null);


            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            expect(resultado).toEqual({

                estado: 'PROCESADA',

                envio: null,

            });


            expect(repository.registrarSolicitud)
                .toHaveBeenCalledTimes(1);

            expect(repository.crearToken)
                .not.toHaveBeenCalled();

            expect(repository.invalidarTokensPendientes)
                .not.toHaveBeenCalled();

        });


        test('no genera tokens para cuentas bloqueadas', async () => {



            repository.bloquearUsuarioPorCorreo

                .mockResolvedValue({

                    id_usuario: ID_USUARIO,

                    email: EMAIL,

                    estado_cuenta: 'BLOQUEADA',

                });


            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            expect(resultado).toEqual({

                estado: 'PROCESADA',

                envio: null,

            });


            expect(repository.crearToken)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 4. LIMITACION POR IP
    // ==================================================

    describe('Limitación por IP', () => {

        test('admite la solicitud inmediatamente anterior al límite', async () => {

            repository.consultarSolicitudesIp

                .mockResolvedValue({

                    cantidad: config.maxIpRequests - 1,

                });


            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            expect(resultado.estado)
                .toBe('PROCESADA');

        });


        test('rechaza la solicitud al alcanzar el límite por IP', async () => {

            repository.consultarSolicitudesIp

                .mockResolvedValue({

                    cantidad: config.maxIpRequests,

                });


            const resultado =
                await service.prepararSolicitud(

                    EMAIL,

                    IP

                );


            expect(resultado).toEqual({

                estado: 'LIMITE_IP',

                envio: null,

            });


            expect(repository.registrarSolicitud)
                .not.toHaveBeenCalled();

            expect(repository.bloquearUsuarioPorCorreo)
                .not.toHaveBeenCalled();

            expect(repository.crearToken)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 5. LIMITACION POR CORREO
    // ==================================================

    describe('Limitación por correo', () => {

    test('no genera token cuando se alcanza el máximo de solicitudes', async () => {

    repository.consultarSolicitudesCorreo

        .mockResolvedValue({

            cantidad: config.maxEmailRequests,

            ultima_solicitud: null,

            dentro_del_intervalo: false,

        });


    const resultado =
        await service.prepararSolicitud(

            EMAIL,

            IP

        );


    expect(resultado).toEqual({

        estado: 'LIMITADA',

        envio: null,

    });


    expect(repository.registrarSolicitud)
        .toHaveBeenCalledTimes(1);


    expect(repository.registrarSolicitud)

        .toHaveBeenCalledWith(

            client,

            identificarCorreo(EMAIL),

            identificarIp(IP),

            'LIMITADA_CORREO'

        );


    expect(repository.crearToken)
        .not.toHaveBeenCalled();


    expect(repository.bloquearUsuarioPorCorreo)
        .not.toHaveBeenCalled();

});

test('bloquea la generación antes del intervalo mínimo', async () => {

    repository.consultarSolicitudesCorreo

        .mockResolvedValue({

            cantidad: 1,

            ultima_solicitud: new Date(),

            dentro_del_intervalo: true,

        });


    const resultado =
        await service.prepararSolicitud(

            EMAIL,

            IP

        );


    expect(resultado.estado)
        .toBe('LIMITADA');


    expect(repository.crearToken)
        .not.toHaveBeenCalled();


    expect(repository.registrarSolicitud)

        .toHaveBeenCalledWith(

            client,

            identificarCorreo(EMAIL),

            identificarIp(IP),

            'LIMITADA_INTERVALO'

        );

});

        test('permite un nuevo enlace después del intervalo mínimo', async () => {

    repository.consultarSolicitudesCorreo

        .mockResolvedValue({

            cantidad: 1,

            ultima_solicitud: new Date(),

            dentro_del_intervalo: false,

        });


    const resultado =
        await service.prepararSolicitud(

            EMAIL,

            IP

        );


    expect(resultado.estado)
        .toBe('PROCESADA');


    expect(repository.crearToken)
        .toHaveBeenCalledTimes(1);


    expect(repository.registrarSolicitud)

        .toHaveBeenCalledWith(

            client,

            identificarCorreo(EMAIL),

            identificarIp(IP),

            'ADMITIDA'

        );

});

test('delega el cálculo del intervalo mínimo a PostgreSQL', async () => {

    await service.prepararSolicitud(

        EMAIL,

        IP

    );


    expect(repository.consultarSolicitudesCorreo)

        .toHaveBeenCalledWith(

            client,

            identificarCorreo(EMAIL),

            config.windowMinutes,

            config.cooldownSeconds

        );

});

        test('adquiere bloqueos antes de consultar los límites', async () => {

            await service.prepararSolicitud(

                EMAIL,

                IP

            );


            expect(

                repository.bloquearIdentificadores

                    .mock.invocationCallOrder[0]

            ).toBeLessThan(

                repository.consultarSolicitudesIp

                    .mock.invocationCallOrder[0]

            );

        });

    });


    // ==================================================
    // 6. ERROR DE ENVIO SMTP
    // ==================================================

    describe('Invalidación por error de envío', () => {

        test('invalida exclusivamente el token del envío fallido', async () => {

            await service.invalidarPorErrorEnvio({

                idUsuario: ID_USUARIO,

                idToken: ID_TOKEN,

            });


            expect(repository.bloquearUsuarioPorId)

                .toHaveBeenCalledWith(

                    client,

                    ID_USUARIO

                );


            expect(repository.invalidarTokenIndividual)

                .toHaveBeenCalledWith(

                    client,

                    ID_TOKEN,

                    'ERROR_ENVIO'

                );


            expect(repository.invalidarTokensPendientes)
                .not.toHaveBeenCalled();

        });


        test('no modifica registros si faltan datos del envío', async () => {

            await service.invalidarPorErrorEnvio(null);


            expect(repository.ejecutarTransaccion)
                .not.toHaveBeenCalled();

        });


        test('no modifica tokens si el usuario ya no existe', async () => {

            repository.bloquearUsuarioPorId

                .mockResolvedValue(null);


            await service.invalidarPorErrorEnvio({

                idUsuario: ID_USUARIO,

                idToken: ID_TOKEN,

            });


            expect(repository.invalidarTokenIndividual)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 7. LIMPIEZA
    // ==================================================

    test('utiliza la retención configurada al limpiar solicitudes', async () => {

        repository.limpiarSolicitudesAntiguas

            .mockResolvedValue(5);


        const resultado =
            await service.limpiarSolicitudesAntiguas();


        expect(resultado).toBe(5);

        expect(repository.limpiarSolicitudesAntiguas)

            .toHaveBeenCalledWith(

                config.retentionHours

            );

    });


    // ==================================================
    // 8. VALIDACIONES DE RESTABLECIMIENTO
    // ==================================================

    describe('Validaciones de restablecimiento', () => {

        test.each([

            null,

            undefined,

            '',

            'token-invalido',

            'a'.repeat(63),

            'a'.repeat(65),

            123,

        ])('rechaza token inválido: %p', async token => {

            await expect(

                service.restablecerPassword(

                    token,

                    PASSWORD

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(repository.ejecutarTransaccion)
                .not.toHaveBeenCalled();

        });


        test.each([

            null,

            undefined,

            '',

            '12345',

            123456,

            {},

            'a'.repeat(73),

            'á'.repeat(37),

        ])('rechaza contraseña inválida: %p', async password => {

            await expect(

                service.restablecerPassword(

                    TOKEN,

                    password

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(bcrypt.hash)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 9. RESTABLECIMIENTO CORRECTO
    // ==================================================

    describe('Restablecimiento correcto', () => {

        test('actualiza la contraseña mediante bcrypt', async () => {

            const resultado =
                await service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                );


            expect(resultado).toEqual({

                message:
                    'Contraseña actualizada correctamente',

            });


            expect(bcrypt.hash)

                .toHaveBeenCalledWith(

                    PASSWORD,

                    10

                );


            expect(repository.actualizarPassword)

                .toHaveBeenCalledWith(

                    client,

                    ID_USUARIO,

                    PASSWORD_HASH

                );

        });


        test('busca el token mediante su hash', async () => {

            await service.restablecerPassword(

                TOKEN,

                PASSWORD

            );


            expect(repository.buscarUsuarioPorToken)

                .toHaveBeenCalledWith(

                    client,

                    hashearToken(TOKEN)

                );

        });


        test('bloquea el usuario antes de bloquear el token', async () => {

            await service.restablecerPassword(

                TOKEN,

                PASSWORD

            );


            expect(

                repository.bloquearUsuarioPorId

                    .mock.invocationCallOrder[0]

            ).toBeLessThan(

                repository.bloquearTokenVigente

                    .mock.invocationCallOrder[0]

            );

        });


        test('marca el token utilizado antes de actualizar la contraseña', async () => {

            await service.restablecerPassword(

                TOKEN,

                PASSWORD

            );


            expect(repository.marcarTokenUtilizado)

                .toHaveBeenCalledWith(

                    client,

                    ID_TOKEN

                );


            expect(

                repository.marcarTokenUtilizado

                    .mock.invocationCallOrder[0]

            ).toBeLessThan(

                repository.actualizarPassword

                    .mock.invocationCallOrder[0]

            );

        });


        test('invalida otros tokens pendientes tras actualizar la contraseña', async () => {

            await service.restablecerPassword(

                TOKEN,

                PASSWORD

            );


            expect(repository.invalidarTokensPendientes)

                .toHaveBeenCalledWith(

                    client,

                    ID_USUARIO,

                    'CONTRASENA_ACTUALIZADA'

                );

        });

    });


    // ==================================================
    // 10. RESTABLECIMIENTO RECHAZADO
    // ==================================================

    describe('Restablecimiento rechazado', () => {

        test('rechaza un token inexistente', async () => {

            repository.buscarUsuarioPorToken

                .mockResolvedValue(null);


            await expect(

                service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(repository.actualizarPassword)
                .not.toHaveBeenCalled();

        });


        test('rechaza una cuenta bloqueada', async () => {

            repository.bloquearUsuarioPorId

                .mockResolvedValue({

                    id_usuario: ID_USUARIO,

                    estado_cuenta: 'BLOQUEADA',

                });


            await expect(

                service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(repository.actualizarPassword)
                .not.toHaveBeenCalled();

        });


        test('rechaza tokens que no cumplen la condición de vigencia', async () => {

            repository.bloquearTokenVigente

                .mockResolvedValue(null);


            await expect(

                service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(bcrypt.hash)
                .not.toHaveBeenCalled();

            expect(repository.actualizarPassword)
                .not.toHaveBeenCalled();

        });


        test('no actualiza la contraseña si el token deja de ser válido durante la operación', async () => {

            repository.marcarTokenUtilizado

                .mockResolvedValue(0);


            await expect(

                service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                )

            ).rejects.toMatchObject({

                status: 400,

            });


            expect(repository.actualizarPassword)
                .not.toHaveBeenCalled();

        });


        test('propaga el error cuando falla la actualización del usuario', async () => {

            repository.actualizarPassword

                .mockResolvedValue(0);


            await expect(

                service.restablecerPassword(

                    TOKEN,

                    PASSWORD

                )

            ).rejects.toThrow(

                'No se pudo actualizar la contraseña'

            );


            expect(repository.invalidarTokensPendientes)
                .not.toHaveBeenCalled();

        });

    });
    // ======================================================
// 11. VALIDACION ANTICIPADA DEL ENLACE
// ======================================================

describe('Validación anticipada del enlace', () => {

    test.each([

        null,

        undefined,

        '',

        'token-invalido',

        'a'.repeat(63),

        'a'.repeat(65),

        123,

        {},

    ])('rechaza un formato inválido: %p', async token => {

        await expect(

            service.validarEnlaceRecuperacion(token)

        ).resolves.toBe(false);


        expect(repository.consultarTokenVigente)

            .not.toHaveBeenCalled();

    });


    test('reconoce un enlace vigente', async () => {

        repository.consultarTokenVigente

            .mockResolvedValue(true);


        await expect(

            service.validarEnlaceRecuperacion(TOKEN)

        ).resolves.toBe(true);

    });


    test('rechaza un enlace no disponible', async () => {

        repository.consultarTokenVigente

            .mockResolvedValue(false);


        await expect(

            service.validarEnlaceRecuperacion(TOKEN)

        ).resolves.toBe(false);

    });


    test('consulta utilizando exclusivamente el hash SHA-256', async () => {

        repository.consultarTokenVigente

            .mockResolvedValue(true);


        await service.validarEnlaceRecuperacion(

            TOKEN

        );


        expect(repository.consultarTokenVigente)

            .toHaveBeenCalledWith(

                hashearToken(TOKEN)

            );


        expect(repository.consultarTokenVigente)

            .not.toHaveBeenCalledWith(TOKEN);

    });


    test('no consume tokens ni modifica contraseñas', async () => {

        repository.consultarTokenVigente

            .mockResolvedValue(true);


        await service.validarEnlaceRecuperacion(

            TOKEN

        );


        expect(repository.ejecutarTransaccion)

            .not.toHaveBeenCalled();


        expect(repository.marcarTokenUtilizado)

            .not.toHaveBeenCalled();


        expect(repository.invalidarTokensPendientes)

            .not.toHaveBeenCalled();


        expect(repository.actualizarPassword)

            .not.toHaveBeenCalled();


        expect(repository.registrarSolicitud)

            .not.toHaveBeenCalled();


        expect(bcrypt.hash)

            .not.toHaveBeenCalled();

    });


    test('permite validar repetidamente el mismo enlace', async () => {

        repository.consultarTokenVigente

            .mockResolvedValue(true);


        await expect(

            service.validarEnlaceRecuperacion(TOKEN)

        ).resolves.toBe(true);


        await expect(

            service.validarEnlaceRecuperacion(TOKEN)

        ).resolves.toBe(true);


        expect(repository.consultarTokenVigente)

            .toHaveBeenCalledTimes(2);

    });


    test('propaga errores de persistencia sin confundirlos con enlaces inválidos', async () => {

        repository.consultarTokenVigente

            .mockRejectedValue(

                new Error('Error PostgreSQL')

            );


        await expect(

            service.validarEnlaceRecuperacion(TOKEN)

        ).rejects.toThrow('Error PostgreSQL');

    });

});

});
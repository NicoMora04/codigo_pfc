const jwt = require('jsonwebtoken');

const crypto = require('node:crypto');


jest.mock(

    '../src/repositories/sessionRepository',

    () => ({

        ejecutarTransaccion:
            jest.fn(),

        bloquearUsuario:
            jest.fn(),

        crearSesion:
            jest.fn(),

        crearRefreshToken:
            jest.fn(),

        buscarPropietarioPorHash:
            jest.fn(),

        bloquearSesion:
            jest.fn(),

        bloquearRefreshToken:
            jest.fn(),

        marcarRefreshTokenUtilizado:
            jest.fn(),

        actualizarVigenciaSesion:
            jest.fn(),

        asociarRefreshTokenReemplazo:
            jest.fn(),

        revocarSesion:
            jest.fn(),

        revocarSesionesUsuario:
            jest.fn()

    })

);


const repository =
    require('../src/repositories/sessionRepository');

const sessionService =
    require('../src/services/sessionService');

const {

    verificarAccessToken,

    calcularHashRefreshToken

} = require('../src/utils/sessionTokens');

const {

    SessionError

} = require('../src/utils/sessionError');


// ======================================================
// PRUEBAS DEL SERVICIO DE SESIONES
// ======================================================

describe('Servicio de sesiones', () => {

    const ID_USUARIO =
        '11111111-1111-4111-8111-111111111111';

    const ID_SESION =
        '22222222-2222-4222-8222-222222222222';

    const ID_REFRESH =
        '33333333-3333-4333-8333-333333333333';

    const ID_REFRESH_NUEVO =
        '44444444-4444-4444-8444-444444444444';

    const REFRESH_TOKEN =
        'a'.repeat(64);

    const PASSWORD_HASH =
        'hash-password-de-prueba';


    const client = {

        query: jest.fn()

    };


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


    let usuario;

    let sesion;

    let registroRefresh;

    let eventosTransaccion;


    beforeEach(() => {

        jest.resetAllMocks();


        for (const nombre of VARIABLES) {

            delete process.env[nombre];

        }


        process.env.JWT_SECRET =
            'secreto-para-pruebas-del-servicio-de-sesiones';


        usuario = {

            id_usuario:
                ID_USUARIO,

            email:
                'voluntario@example.com',

            rol:
                'VOLUNTARIO',

            estado_cuenta:
                'ACTIVA',

            password_hash:
                PASSWORD_HASH,

            motivo_bloqueo:
                null

        };


        sesion = {

            id_sesion:
                ID_SESION,

            id_usuario:
                ID_USUARIO,

            expira_en:
                new Date(
                    Date.now() + 86400000
                ),

            expira_absoluta_en:
                new Date(
                    Date.now() + 90 * 86400000
                ),

            revocado_en:
                null,

            expirada:
                false

        };


        registroRefresh = {

            id_refresh_token:
                ID_REFRESH,

            id_sesion:
                ID_SESION,

            utilizado_en:
                null,

            revocado_en:
                null,

            expirado:
                false

        };


        eventosTransaccion = [];


        repository.ejecutarTransaccion
            .mockImplementation(

                async operacion => {

                    eventosTransaccion.push('BEGIN');

                    try {

                        const resultado =
                            await operacion(client);

                        eventosTransaccion.push(
                            'COMMIT'
                        );

                        return resultado;

                    }

                    catch (error) {

                        eventosTransaccion.push(
                            'ROLLBACK'
                        );

                        throw error;

                    }

                }

            );


        repository.bloquearUsuario
            .mockResolvedValue(usuario);


        repository.crearSesion
            .mockResolvedValue(sesion);


        repository.crearRefreshToken
            .mockResolvedValue({

                id_refresh_token:
                    ID_REFRESH_NUEVO,

                id_sesion:
                    ID_SESION

            });


        repository.buscarPropietarioPorHash
            .mockResolvedValue({

                id_usuario:
                    ID_USUARIO,

                id_sesion:
                    ID_SESION,

                id_refresh_token:
                    ID_REFRESH

            });


        repository.bloquearSesion
            .mockResolvedValue(sesion);


        repository.bloquearRefreshToken
            .mockResolvedValue(
                registroRefresh
            );


        repository.marcarRefreshTokenUtilizado
            .mockResolvedValue({

                id_refresh_token:
                    ID_REFRESH

            });


        repository.actualizarVigenciaSesion
            .mockResolvedValue(sesion);


        repository.asociarRefreshTokenReemplazo
            .mockResolvedValue({

                id_refresh_token:
                    ID_REFRESH,

                reemplazado_por:
                    ID_REFRESH_NUEVO

            });


        repository.revocarSesion
            .mockResolvedValue({

                id_sesion:
                    ID_SESION

            });


        repository.revocarSesionesUsuario
            .mockResolvedValue(3);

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


    function crearSesionPrueba() {

        return sessionService
            .crearSesionAutenticada({

                idUsuario:
                    ID_USUARIO,

                passwordHashAutenticado:
                    PASSWORD_HASH,

                dispositivo:
                    'Android'

            });

    }


    // ==================================================
    // NORMALIZACION DE DISPOSITIVO
    // ==================================================

    describe('Normalizacion de dispositivo', () => {

        test('normaliza espacios externos', () => {

            expect(

                sessionService.normalizarDispositivo(
                    '  Android  '
                )

            ).toBe('Android');

        });


        test('limita la longitud a 255 caracteres', () => {

            expect(

                sessionService.normalizarDispositivo(
                    'a'.repeat(300)
                )

            ).toHaveLength(255);

        });


        test.each([

            null,

            undefined,

            '',

            '   ',

            123

        ])(

            'devuelve null ante un dispositivo invalido: %s',

            valor => {

                expect(

                    sessionService.normalizarDispositivo(
                        valor
                    )

                ).toBeNull();

            }

        );


        test('elimina caracteres de control', () => {

            expect(

                sessionService.normalizarDispositivo(
                    'Android\u0000\u0001'
                )

            ).toBe('Android');

        });

    });


    // ==================================================
    // CREACION DE SESIONES
    // ==================================================

    describe('Creacion de sesion', () => {

        test('crea una sesion y emite ambos tokens', async () => {

            const resultado =
                await crearSesionPrueba();


            expect(resultado.token)
                .toBeDefined();

            expect(resultado.refreshToken)
                .toMatch(/^[a-f0-9]{64}$/);

            expect(resultado.tokenType)
                .toBe('Bearer');

            expect(resultado.expiresIn)
                .toBe(900);

            expect(resultado.sesion.id)
                .toBe(ID_SESION);

            expect(resultado.user.id)
                .toBe(ID_USUARIO);

            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'COMMIT'

                ]);

        });


        test('el Access Token pertenece a la sesion creada', async () => {

            const resultado =
                await crearSesionPrueba();

            const decoded =
                verificarAccessToken(
                    resultado.token
                );

            expect(decoded.sid)
                .toBe(ID_SESION);

            expect(decoded.id)
                .toBe(ID_USUARIO);

            expect(decoded.rol)
                .toBe('VOLUNTARIO');

        });


        test('almacena solamente el hash del Refresh Token', async () => {

            const resultado =
                await crearSesionPrueba();


            expect(

                repository.crearRefreshToken

            ).toHaveBeenCalledWith(

                client,

                {

                    idSesion:
                        ID_SESION,

                    tokenHash:

                        calcularHashRefreshToken(
                            resultado.refreshToken
                        ),

                    expiraEn:
                        sesion.expira_en

                }

            );

        });


        test('no devuelve el hash de la contraseña', async () => {

            const resultado =
                await crearSesionPrueba();


            expect(resultado.user)
                .not.toHaveProperty(
                    'password_hash'
                );

            expect(resultado.user)
                .not.toHaveProperty(
                    'password'
                );

        });


        test('rechaza un identificador de usuario invalido', async () => {

            await expect(

                sessionService.crearSesionAutenticada({

                    idUsuario:
                        'invalido',

                    passwordHashAutenticado:
                        PASSWORD_HASH

                })

            ).rejects.toMatchObject({

                codigo:
                    'CREDENCIALES_INVALIDAS',

                statusCode:
                    401

            });


            expect(

                repository.ejecutarTransaccion

            ).not.toHaveBeenCalled();

        });


        test('rechaza un usuario eliminado', async () => {

            repository.bloquearUsuario
                .mockResolvedValue(null);


            await expect(

                crearSesionPrueba()

            ).rejects.toMatchObject({

                codigo:
                    'CREDENCIALES_INVALIDAS'

            });


            expect(repository.crearSesion)
                .not.toHaveBeenCalled();

        });


        test('rechaza si la contraseña cambio concurrentemente', async () => {

            usuario.password_hash =
                'hash-modificado';


            await expect(

                crearSesionPrueba()

            ).rejects.toMatchObject({

                codigo:
                    'CREDENCIALES_INVALIDAS'

            });


            expect(repository.crearSesion)
                .not.toHaveBeenCalled();


            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'ROLLBACK'

                ]);

        });


        test('rechaza una cuenta bloqueada', async () => {

            usuario.estado_cuenta =
                'BLOQUEADA';

            usuario.motivo_bloqueo =
                'Motivo de prueba';


            await expect(

                crearSesionPrueba()

            ).rejects.toMatchObject({

                codigo:
                    'CUENTA_BLOQUEADA',

                statusCode:
                    403,

                detalles: {

                    motivo_bloqueo:
                        'Motivo de prueba'

                }

            });


            expect(repository.crearSesion)
                .not.toHaveBeenCalled();

        });


        test('rechaza una cuenta no activa', async () => {

            usuario.estado_cuenta =
                'INACTIVA';


            await expect(

                crearSesionPrueba()

            ).rejects.toMatchObject({

                codigo:
                    'CUENTA_NO_ACTIVA',

                statusCode:
                    403

            });

        });


        test('revierte si falla la creacion de la sesion', async () => {

            repository.crearSesion
                .mockRejectedValue(

                    new Error(
                        'Error PostgreSQL'
                    )

                );


            await expect(

                crearSesionPrueba()

            ).rejects.toThrow(
                'Error PostgreSQL'
            );


            expect(eventosTransaccion)
                .toContain('ROLLBACK');

        });


        test('revierte si falla el registro del Refresh Token', async () => {

            repository.crearRefreshToken
                .mockRejectedValue(

                    new Error(
                        'Error al insertar token'
                    )

                );


            await expect(

                crearSesionPrueba()

            ).rejects.toThrow(
                'Error al insertar token'
            );


            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'ROLLBACK'

                ]);

        });

    });


    // ==================================================
    // RENOVACION DE SESIONES
    // ==================================================

    describe('Renovacion de sesion', () => {

        test('renueva una sesion valida', async () => {

            const resultado =
                await sessionService
                    .renovarSesion(
                        REFRESH_TOKEN
                    );


            expect(resultado.token)
                .toBeDefined();

            expect(resultado.refreshToken)
                .not.toBe(REFRESH_TOKEN);

            expect(resultado.sesion.id)
                .toBe(ID_SESION);

            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'COMMIT'

                ]);

        });


        test('mantiene la misma sesion despues de renovar', async () => {

            const resultado =
                await sessionService
                    .renovarSesion(
                        REFRESH_TOKEN
                    );


            const decoded =
                verificarAccessToken(
                    resultado.token
                );


            expect(decoded.sid)
                .toBe(ID_SESION);

        });


        test('busca el token mediante su hash', async () => {

            await sessionService
                .renovarSesion(
                    REFRESH_TOKEN
                );


            expect(

                repository.buscarPropietarioPorHash

            ).toHaveBeenCalledWith(

                client,

                calcularHashRefreshToken(
                    REFRESH_TOKEN
                )

            );

        });


        test('respeta el orden de bloqueo de registros', async () => {

            await sessionService
                .renovarSesion(
                    REFRESH_TOKEN
                );


            const ordenUsuario =
                repository.bloquearUsuario
                    .mock.invocationCallOrder[0];

            const ordenSesion =
                repository.bloquearSesion
                    .mock.invocationCallOrder[0];

            const ordenToken =
                repository.bloquearRefreshToken
                    .mock.invocationCallOrder[0];


            expect(ordenUsuario)
                .toBeLessThan(
                    ordenSesion
                );

            expect(ordenSesion)
                .toBeLessThan(
                    ordenToken
                );

        });


        test('consume el token anterior antes de crear su reemplazo', async () => {

            await sessionService
                .renovarSesion(
                    REFRESH_TOKEN
                );


            const ordenConsumo =
                repository.marcarRefreshTokenUtilizado
                    .mock.invocationCallOrder[0];

            const ordenCreacion =
                repository.crearRefreshToken
                    .mock.invocationCallOrder[0];


            expect(ordenConsumo)
                .toBeLessThan(
                    ordenCreacion
                );

        });


        test('registra la relacion entre el token anterior y el nuevo', async () => {

            await sessionService
                .renovarSesion(
                    REFRESH_TOKEN
                );


            expect(

                repository.asociarRefreshTokenReemplazo

            ).toHaveBeenCalledWith(

                client,

                {

                    idSesion:
                        ID_SESION,

                    idRefreshTokenAnterior:
                        ID_REFRESH,

                    idRefreshTokenNuevo:
                        ID_REFRESH_NUEVO

                }

            );

        });


        test('actualiza la expiracion por inactividad', async () => {

            await sessionService
                .renovarSesion(
                    REFRESH_TOKEN
                );


            expect(

                repository.actualizarVigenciaSesion

            ).toHaveBeenCalledWith(

                client,

                ID_SESION,

                30 * 86400000

            );

        });


        test('utiliza la vigencia actualizada para el nuevo Refresh Token', async () => {

            const nuevaExpiracion =
                new Date(
                    Date.now() + 30 * 86400000
                );


            repository.actualizarVigenciaSesion
                .mockResolvedValue({

                    ...sesion,

                    expira_en:
                        nuevaExpiracion

                });


            const resultado =
                await sessionService
                    .renovarSesion(
                        REFRESH_TOKEN
                    );


            expect(

                repository.crearRefreshToken

            ).toHaveBeenCalledWith(

                client,

                expect.objectContaining({

                    expiraEn:
                        nuevaExpiracion

                })

            );


            expect(resultado.sesion.expiraEn)
                .toEqual(
                    nuevaExpiracion
                );

        });


        test.each([

            null,

            undefined,

            '',

            'token-invalido'

        ])(

            'rechaza un Refresh Token mal formado: %s',

            async token => {

                await expect(

                    sessionService.renovarSesion(token)

                ).rejects.toMatchObject({

                    codigo:
                        'REFRESH_TOKEN_INVALIDO'

                });


                expect(

                    repository.ejecutarTransaccion

                ).not.toHaveBeenCalled();

            }

        );


        test('rechaza un token inexistente', async () => {

            repository.buscarPropietarioPorHash
                .mockResolvedValue(null);


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'REFRESH_TOKEN_INVALIDO'

            });

        });


        test('rechaza una sesion inexistente', async () => {

            repository.bloquearSesion
                .mockResolvedValue(null);


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'SESION_NO_ENCONTRADA'

            });

        });


        test('rechaza una sesion revocada', async () => {

            sesion.revocado_en =
                new Date();


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'SESION_REVOCADA'

            });


            expect(repository.crearRefreshToken)
                .not.toHaveBeenCalled();

        });


        test('revoca una sesion expirada y confirma la transaccion', async () => {

            sesion.expirada = true;


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'SESION_EXPIRADA'

            });


            expect(repository.revocarSesion)
                .toHaveBeenCalledWith(

                    client,

                    {

                        idSesion:
                            ID_SESION,

                        motivo:
                            'SESION_EXPIRADA'

                    }

                );


            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'COMMIT'

                ]);

        });


        test('revoca una sesion cuando la cuenta esta bloqueada', async () => {

            usuario.estado_cuenta =
                'BLOQUEADA';


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'CUENTA_BLOQUEADA',

                statusCode:
                    403

            });


            expect(repository.revocarSesion)
                .toHaveBeenCalledWith(

                    client,

                    {

                        idSesion:
                            ID_SESION,

                        motivo:
                            'CUENTA_BLOQUEADA'

                    }

                );


            expect(eventosTransaccion)
                .toContain('COMMIT');

        });

test('detecta la reutilizacion de un Refresh Token', async () => {

    registroRefresh.utilizado_en =
        new Date();


    await expect(

        sessionService.renovarSesion(
            REFRESH_TOKEN
        )

    ).rejects.toMatchObject({

        codigo:
            'REFRESH_TOKEN_REUTILIZADO'

    });


    expect(repository.revocarSesion)
        .toHaveBeenCalledWith(

            client,

            {

                idSesion:
                    ID_SESION,

                motivo:
                    'REUTILIZACION_TOKEN'

            }

        );


    expect(repository.crearRefreshToken)
        .not.toHaveBeenCalled();

});


        test('la revocacion por reutilizacion no se revierte', async () => {

            registroRefresh.utilizado_en =
                new Date();


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toBeInstanceOf(
                SessionError
            );


            expect(eventosTransaccion)
                .toEqual([

                    'BEGIN',

                    'COMMIT'

                ]);


            expect(eventosTransaccion)
                .not.toContain(
                    'ROLLBACK'
                );

        });


        test('rechaza un Refresh Token revocado', async () => {

            registroRefresh.revocado_en =
                new Date();


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'REFRESH_TOKEN_REVOCADO'

            });

        });


        test('rechaza un Refresh Token expirado', async () => {

            registroRefresh.expirado =
                true;


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'REFRESH_TOKEN_EXPIRADO'

            });

        });


        test('revoca si el token expira antes de ser consumido', async () => {

            repository.marcarRefreshTokenUtilizado
                .mockResolvedValue(null);


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'REFRESH_TOKEN_EXPIRADO'

            });


            expect(repository.revocarSesion)
                .toHaveBeenCalled();


            expect(eventosTransaccion)
                .toContain('COMMIT');

        });


        test('revoca si la sesion expira durante la renovacion', async () => {

            repository.actualizarVigenciaSesion
                .mockResolvedValue(null);


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toMatchObject({

                codigo:
                    'SESION_EXPIRADA'

            });


            expect(repository.crearRefreshToken)
                .not.toHaveBeenCalled();

        });


        test('revierte si falla la creacion del token nuevo', async () => {

            repository.crearRefreshToken
                .mockRejectedValue(

                    new Error(
                        'Error al insertar token'
                    )

                );


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toThrow(
                'Error al insertar token'
            );


            expect(eventosTransaccion)
                .toContain('ROLLBACK');

        });


        test('revierte si falla la asociacion del reemplazo', async () => {

            repository.asociarRefreshTokenReemplazo
                .mockResolvedValue(null);


            await expect(

                sessionService.renovarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toThrow();


            expect(eventosTransaccion)
                .toContain('ROLLBACK');

        });

    });


    // ==================================================
    // CIERRE DE SESIONES
    // ==================================================

    describe('Cierre de sesion', () => {

        test('revoca la sesion actual', async () => {

            const resultado =
                await sessionService.cerrarSesion(
                    REFRESH_TOKEN
                );


            expect(resultado)
                .toEqual({

                    cerrada: true

                });


            expect(repository.revocarSesion)
                .toHaveBeenCalledWith(

                    client,

                    {

                        idSesion:
                            ID_SESION,

                        motivo:
                            'CIERRE_SESION'

                    }

                );

        });


        test('cerrar una sesion inexistente es idempotente', async () => {

            repository.buscarPropietarioPorHash
                .mockResolvedValue(null);


            await expect(

                sessionService.cerrarSesion(
                    REFRESH_TOKEN
                )

            ).resolves.toEqual({

                cerrada: true

            });


            expect(repository.revocarSesion)
                .not.toHaveBeenCalled();

        });


        test('cerrar una sesion previamente revocada es idempotente', async () => {

            sesion.revocado_en =
                new Date();


            await expect(

                sessionService.cerrarSesion(
                    REFRESH_TOKEN
                )

            ).resolves.toEqual({

                cerrada: true

            });


            expect(repository.revocarSesion)
                .not.toHaveBeenCalled();

        });


       test('revoca la sesion al cerrar con un Refresh Token utilizado pero no expirado', async () => {

    registroRefresh.utilizado_en =
        new Date();

    registroRefresh.expirado = false;

    registroRefresh.revocado_en = null;


    await expect(

        sessionService.cerrarSesion(
            REFRESH_TOKEN
        )

    ).resolves.toEqual({

        cerrada: true

    });


    expect(repository.revocarSesion)
        .toHaveBeenCalledTimes(1);


    expect(repository.revocarSesion)
        .toHaveBeenCalledWith(

            client,

            {

                idSesion:
                    ID_SESION,

                motivo:
                    'CIERRE_SESION'

            }

        );

});
test('un Refresh Token historico expirado no permite cerrar una sesion vigente', async () => {

    registroRefresh.utilizado_en =
        new Date();

    registroRefresh.expirado = true;

    registroRefresh.revocado_en = null;


    await expect(

        sessionService.cerrarSesion(
            REFRESH_TOKEN
        )

    ).resolves.toEqual({

        cerrada: true

    });


    expect(repository.revocarSesion)
        .not.toHaveBeenCalled();

});


        test('un token revocado no vuelve a cerrar la sesion', async () => {

            registroRefresh.revocado_en =
                new Date();


            await expect(

                sessionService.cerrarSesion(
                    REFRESH_TOKEN
                )

            ).resolves.toEqual({

                cerrada: true

            });


            expect(repository.revocarSesion)
                .not.toHaveBeenCalled();

        });


        test('cerrar con un token mal formado no modifica la base de datos', async () => {

            await expect(

                sessionService.cerrarSesion(
                    'invalido'
                )

            ).resolves.toEqual({

                cerrada: true

            });


            expect(

                repository.ejecutarTransaccion

            ).not.toHaveBeenCalled();

        });


        test('un error del repositorio no se informa como cierre exitoso', async () => {

            repository.revocarSesion
                .mockRejectedValue(

                    new Error(
                        'Error PostgreSQL'
                    )

                );


            await expect(

                sessionService.cerrarSesion(
                    REFRESH_TOKEN
                )

            ).rejects.toThrow(
                'Error PostgreSQL'
            );


            expect(eventosTransaccion)
                .toContain('ROLLBACK');

        });

    });


    // ==================================================
    // REVOCACION GLOBAL
    // ==================================================

    describe('Revocacion global', () => {

        test('revoca todas las sesiones del usuario', async () => {

            const cantidad =
                await sessionService
                    .revocarTodasLasSesiones(

                        ID_USUARIO,

                        'CAMBIO_PASSWORD'

                    );


            expect(cantidad)
                .toBe(3);


            expect(

                repository.revocarSesionesUsuario

            ).toHaveBeenCalledWith(

                client,

                {

                    idUsuario:
                        ID_USUARIO,

                    motivo:
                        'CAMBIO_PASSWORD'

                }

            );

        });


        test('rechaza un identificador de usuario invalido', async () => {

            await expect(

                sessionService.revocarTodasLasSesiones(

                    'invalido',

                    'CAMBIO_PASSWORD'

                )

            ).rejects.toThrow();

        });


        test('rechaza un motivo de revocacion invalido', async () => {

            await expect(

                sessionService.revocarTodasLasSesiones(

                    ID_USUARIO,

                    'MOTIVO_INVALIDO'

                )

            ).rejects.toThrow();

        });


        test('un usuario inexistente produce cero revocaciones', async () => {

            repository.bloquearUsuario
                .mockResolvedValue(null);


            await expect(

                sessionService.revocarTodasLasSesiones(

                    ID_USUARIO,

                    'CAMBIO_PASSWORD'

                )

            ).resolves.toBe(0);

        });

    });

});
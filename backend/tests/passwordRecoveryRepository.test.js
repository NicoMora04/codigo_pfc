jest.mock('../src/config/db', () => ({

    connect: jest.fn(),

    query: jest.fn(),

}));


const pool =
    require('../src/config/db');

const repository =
    require('../src/repositories/passwordRecoveryRepository');


// ======================================================
// PRUEBAS DEL REPOSITORIO DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ======================================================

describe('Repositorio de recuperación de contraseña', () => {

    let client;


    const ID_USUARIO =
        '11111111-1111-4111-8111-111111111111';

    const ID_TOKEN =
        '22222222-2222-4222-8222-222222222222';

    const HASH_TOKEN = 'a'.repeat(64);

    const IDENTIFICADOR_CORREO = 'b'.repeat(64);

    const IDENTIFICADOR_IP = 'c'.repeat(64);


    beforeEach(() => {

        jest.resetAllMocks();

        client = {

            query: jest.fn(),

            release: jest.fn(),

        };

        pool.connect.mockResolvedValue(client);

        client.query.mockResolvedValue({

            rows: [],

            rowCount: 0,

        });

    });


    // ==================================================
    // 1. TRANSACCIONES
    // ==================================================

    describe('ejecutarTransaccion', () => {

        test('ejecuta BEGIN, operación y COMMIT', async () => {

            const operacion = jest.fn()
                .mockResolvedValue('resultado');

            const resultado =
                await repository.ejecutarTransaccion(
                    operacion
                );

            expect(resultado).toBe('resultado');

            expect(client.query)
                .toHaveBeenNthCalledWith(1, 'BEGIN');

            expect(operacion)
                .toHaveBeenCalledWith(client);

            expect(client.query)
                .toHaveBeenLastCalledWith('COMMIT');

            expect(client.release)
                .toHaveBeenCalledTimes(1);

        });


        test('ejecuta ROLLBACK cuando falla la operación', async () => {

            const error = new Error('Error simulado');

            const operacion = jest.fn()
                .mockRejectedValue(error);

            await expect(

                repository.ejecutarTransaccion(
                    operacion
                )

            ).rejects.toThrow('Error simulado');

            expect(client.query)
                .toHaveBeenCalledWith('ROLLBACK');

            expect(client.query)
                .not.toHaveBeenCalledWith('COMMIT');

            expect(client.release)
                .toHaveBeenCalledTimes(1);

        });


        test('libera la conexión si falla COMMIT', async () => {

            client.query

                .mockResolvedValueOnce({})

                .mockRejectedValueOnce(
                    new Error('Error COMMIT')
                )

                .mockResolvedValueOnce({});


            await expect(

                repository.ejecutarTransaccion(
                    async () => true
                )

            ).rejects.toThrow('Error COMMIT');

            expect(client.query)
                .toHaveBeenCalledWith('ROLLBACK');

            expect(client.release)
                .toHaveBeenCalledTimes(1);

        });


        test('propaga errores de conexión', async () => {

            pool.connect.mockRejectedValue(

                new Error('Sin conexión')

            );

            await expect(

                repository.ejecutarTransaccion(
                    async () => true
                )

            ).rejects.toThrow('Sin conexión');

            expect(client.query)
                .not.toHaveBeenCalled();

        });

    });


    // ==================================================
    // 2. BLOQUEOS TRANSACCIONALES
    // ==================================================

    describe('bloquearIdentificadores', () => {

        test('obtiene claves de bloqueo ordenadas', async () => {

            client.query.mockResolvedValueOnce({

                rows: [

                    { clave: '-100' },

                    { clave: '200' },

                ],

            });


            await repository.bloquearIdentificadores(

                client,

                IDENTIFICADOR_CORREO,

                IDENTIFICADOR_IP

            );


            expect(client.query)
                .toHaveBeenNthCalledWith(

                    1,

                    expect.stringContaining('ORDER BY clave'),

                    [[
                        `password-recovery:correo:${IDENTIFICADOR_CORREO}`,

                        `password-recovery:ip:${IDENTIFICADOR_IP}`,
                    ]]

                );


            expect(client.query)
                .toHaveBeenNthCalledWith(

                    2,

                    expect.stringContaining(
                        'pg_advisory_xact_lock'
                    ),

                    ['-100']

                );


            expect(client.query)
                .toHaveBeenNthCalledWith(

                    3,

                    expect.stringContaining(
                        'pg_advisory_xact_lock'
                    ),

                    ['200']

                );

        });

    });


    // ==================================================
    // 3. LIMITACION POR CORREO
    // ==================================================

  describe('consultarSolicitudesCorreo', () => {

    test('devuelve cantidad y estado del intervalo mínimo', async () => {

        const fila = {

            cantidad: 2,

            ultima_solicitud: new Date(),

            dentro_del_intervalo: true,

        };


        client.query.mockResolvedValue({

            rows: [fila],

        });


        const resultado =
            await repository.consultarSolicitudesCorreo(

                client,

                IDENTIFICADOR_CORREO,

                15,

                60

            );


        expect(resultado).toEqual(fila);


        expect(client.query)

            .toHaveBeenCalledWith(

                expect.stringContaining(
                    'identificador_correo = $1'
                ),

                [

                    IDENTIFICADOR_CORREO,

                    15,

                    60,

                ]

            );

    });


    test('utiliza exclusivamente el reloj de PostgreSQL', async () => {

        client.query.mockResolvedValue({

            rows: [{

                cantidad: 0,

                dentro_del_intervalo: false,

            }],

        });


        await repository.consultarSolicitudesCorreo(

            client,

            IDENTIFICADOR_CORREO,

            15,

            60

        );


        const sql =
            client.query.mock.calls[0][0];


        expect(sql)
            .toContain('clock_timestamp()');

        expect(sql)
            .toContain("INTERVAL '1 minute'");

        expect(sql)
            .toContain("INTERVAL '1 second'");

    });


    test('contabiliza solamente solicitudes admitidas', async () => {

        client.query.mockResolvedValue({

            rows: [{

                cantidad: 1,

                dentro_del_intervalo: false,

            }],

        });


        await repository.consultarSolicitudesCorreo(

            client,

            IDENTIFICADOR_CORREO,

            15,

            60

        );


        expect(

            client.query.mock.calls[0][0]

        ).toContain(

            "resultado = 'ADMITIDA'"

        );

    });

});


    // ==================================================
    // 4. LIMITACION POR IP
    // ==================================================

    describe('consultarSolicitudesIp', () => {

        test('consulta solicitudes recientes por IP', async () => {

            client.query.mockResolvedValue({

                rows: [{ cantidad: 8 }],

            });


            const resultado =
                await repository.consultarSolicitudesIp(

                    client,

                    IDENTIFICADOR_IP,

                    15

                );


            expect(resultado).toEqual({

                cantidad: 8,

            });


            expect(client.query)
                .toHaveBeenCalledWith(

                    expect.stringContaining(
                        'identificador_ip = $1'
                    ),

                    [IDENTIFICADOR_IP, 15]

                );

        });

    });


    // ==================================================
    // 5. REGISTRO DE SOLICITUDES
    // ==================================================

    test.each([

    'ADMITIDA',

    'LIMITADA_INTERVALO',

    'LIMITADA_CORREO',

])('registra correctamente una solicitud %s', async resultado => {

    await repository.registrarSolicitud(

        client,

        IDENTIFICADOR_CORREO,

        IDENTIFICADOR_IP,

        resultado

    );


    expect(client.query)

        .toHaveBeenCalledWith(

            expect.stringContaining(
                'INSERT INTO public.solicitud_recuperacion_contrasena'
            ),

            [

                IDENTIFICADOR_CORREO,

                IDENTIFICADOR_IP,

                resultado,

            ]

        );

});


    // ==================================================
    // 6. LIMPIEZA DE SOLICITUDES
    // ==================================================

    test('elimina solicitudes anteriores al período de retención', async () => {

        pool.query.mockResolvedValue({

            rowCount: 7,

        });


        const resultado =
            await repository.limpiarSolicitudesAntiguas(
                24
            );


        expect(resultado).toBe(7);

        expect(pool.query)
            .toHaveBeenCalledWith(

                expect.stringContaining(
                    'DELETE FROM public.solicitud_recuperacion_contrasena'
                ),

                [24]

            );


        expect(pool.query.mock.calls[0][0])
            .toContain("INTERVAL '1 hour'");

    });


    // ==================================================
    // 7. BLOQUEO DEL USUARIO
    // ==================================================

    describe('Bloqueo de usuario', () => {

        test('busca y bloquea usuario por correo', async () => {

            const usuario = {

                id_usuario: ID_USUARIO,

                email: 'usuario@example.com',

                estado_cuenta: 'ACTIVA',

            };


            client.query.mockResolvedValue({

                rows: [usuario],

            });


            const resultado =
                await repository.bloquearUsuarioPorCorreo(

                    client,

                    usuario.email

                );


            expect(resultado).toEqual(usuario);

            expect(client.query)
                .toHaveBeenCalledWith(

                    expect.stringContaining('FOR UPDATE'),

                    [usuario.email]

                );

        });


        test('devuelve null si el correo no existe', async () => {

            const resultado =
                await repository.bloquearUsuarioPorCorreo(

                    client,

                    'inexistente@example.com'

                );


            expect(resultado).toBeNull();

        });


        test('bloquea usuario por identificador', async () => {

            client.query.mockResolvedValue({

                rows: [{

                    id_usuario: ID_USUARIO,

                    estado_cuenta: 'ACTIVA',

                }],

            });


            const resultado =
                await repository.bloquearUsuarioPorId(

                    client,

                    ID_USUARIO

                );


            expect(resultado.id_usuario)
                .toBe(ID_USUARIO);

            expect(client.query)
                .toHaveBeenCalledWith(

                    expect.stringContaining('FOR UPDATE'),

                    [ID_USUARIO]

                );

        });


        test('devuelve null si el identificador no existe', async () => {

            expect(

                await repository.bloquearUsuarioPorId(

                    client,

                    ID_USUARIO

                )

            ).toBeNull();

        });

    });


    // ==================================================
    // 8. INVALIDACION DE TOKENS
    // ==================================================

    describe('Invalidación de tokens', () => {

        test('invalida solamente tokens pendientes', async () => {

            client.query.mockResolvedValue({

                rowCount: 1,

            });


            const resultado =
                await repository.invalidarTokensPendientes(

                    client,

                    ID_USUARIO,

                    'NUEVA_SOLICITUD'

                );


            expect(resultado).toBe(1);

            expect(client.query)
                .toHaveBeenCalledWith(

                    expect.stringContaining(
                        'UPDATE public.token_recuperacion_contrasena'
                    ),

                    [ID_USUARIO, 'NUEVA_SOLICITUD']

                );


            const sql = client.query.mock.calls[0][0];

            expect(sql)
                .toContain('usado_en IS NULL');

            expect(sql)
                .toContain('invalidado_en IS NULL');

        });


        test('también contempla tokens pendientes expirados', async () => {

            await repository.invalidarTokensPendientes(

                client,

                ID_USUARIO,

                'NUEVA_SOLICITUD'

            );


            expect(client.query.mock.calls[0][0])
                .not.toMatch(/expira_en\s*>/);

        });


        test('invalida individualmente el token asociado a un error SMTP', async () => {

            client.query.mockResolvedValue({

                rowCount: 1,

            });


            const resultado =
                await repository.invalidarTokenIndividual(

                    client,

                    ID_TOKEN,

                    'ERROR_ENVIO'

                );


            expect(resultado).toBe(1);

            expect(client.query)
                .toHaveBeenCalledWith(

                    expect.stringContaining(
                        'WHERE id_token = $1'
                    ),

                    [ID_TOKEN, 'ERROR_ENVIO']

                );


            const sql = client.query.mock.calls[0][0];

            expect(sql)
                .toContain('usado_en IS NULL');

            expect(sql)
                .toContain('invalidado_en IS NULL');

        });

    });


    // ==================================================
    // 9. CREACION DEL TOKEN
    // ==================================================

    test('almacena el hash y calcula su vencimiento en PostgreSQL', async () => {

        const tokenCreado = {

            id_token: ID_TOKEN,

            creado_en: new Date(),

            expira_en: new Date(),

        };


        client.query.mockResolvedValue({

            rows: [tokenCreado],

        });


        const resultado =
            await repository.crearToken(

                client,

                ID_USUARIO,

                HASH_TOKEN,

                15

            );


        expect(resultado)
            .toEqual(tokenCreado);

        expect(client.query)
            .toHaveBeenCalledWith(

                expect.stringContaining('token_hash'),

                [

                    ID_USUARIO,

                    HASH_TOKEN,

                    15,

                ]

            );


        const sql = client.query.mock.calls[0][0];

        expect(sql)
            .toContain("INTERVAL '1 minute'");

        expect(sql)
            .toContain('clock_timestamp()');

    });


    // ==================================================
    // 10. CONSULTA DEL TOKEN
    // ==================================================

    test('identifica el usuario asociado al hash sin bloquear el token', async () => {

        client.query.mockResolvedValue({

            rows: [{

                id_usuario: ID_USUARIO,

            }],

        });


        const resultado =
            await repository.buscarUsuarioPorToken(

                client,

                HASH_TOKEN

            );


        expect(resultado.id_usuario)
            .toBe(ID_USUARIO);


        expect(client.query)
            .toHaveBeenCalledWith(

                expect.stringContaining(
                    'WHERE token_hash = $1'
                ),

                [HASH_TOKEN]

            );


        expect(client.query.mock.calls[0][0])
            .not.toContain('FOR UPDATE');

    });


    test('devuelve null cuando el hash no existe', async () => {

        expect(

            await repository.buscarUsuarioPorToken(

                client,

                HASH_TOKEN

            )

        ).toBeNull();

    });


    // ==================================================
    // 11. TOKEN VIGENTE
    // ==================================================

    test('bloquea únicamente tokens vigentes y pendientes', async () => {

        const token = {

            id_token: ID_TOKEN,

            id_usuario: ID_USUARIO,

        };


        client.query.mockResolvedValue({

            rows: [token],

        });


        const resultado =
            await repository.bloquearTokenVigente(

                client,

                HASH_TOKEN,

                ID_USUARIO

            );


        expect(resultado).toEqual(token);

        expect(client.query)
            .toHaveBeenCalledWith(

                expect.stringContaining('FOR UPDATE'),

                [HASH_TOKEN, ID_USUARIO]

            );


        const sql = client.query.mock.calls[0][0];

        expect(sql)
            .toContain('usado_en IS NULL');

        expect(sql)
            .toContain('invalidado_en IS NULL');

        expect(sql)
            .toContain(
                'expira_en > clock_timestamp()'
            );

    });


    test('devuelve null si no existe un token vigente', async () => {

        expect(

            await repository.bloquearTokenVigente(

                client,

                HASH_TOKEN,

                ID_USUARIO

            )

        ).toBeNull();

    });


    // ==================================================
    // 12. ACTUALIZACION DE CONTRASENA
    // ==================================================

    test('actualiza exclusivamente el hash de la contraseña', async () => {

        const passwordHash = 'hash-bcrypt-simulado';

        client.query.mockResolvedValue({

            rowCount: 1,

        });


        const resultado =
            await repository.actualizarPassword(

                client,

                ID_USUARIO,

                passwordHash

            );


        expect(resultado).toBe(1);

        expect(client.query)
            .toHaveBeenCalledWith(

                expect.stringContaining(
                    'password_hash = $2'
                ),

                [ID_USUARIO, passwordHash]

            );

    });


    // ==================================================
    // 13. CONSUMO DEL TOKEN
    // ==================================================

    test('marca como utilizado solamente un token todavía válido', async () => {

        client.query.mockResolvedValue({

            rowCount: 1,

        });


        const resultado =
            await repository.marcarTokenUtilizado(

                client,

                ID_TOKEN

            );


        expect(resultado).toBe(1);

        expect(client.query)
            .toHaveBeenCalledWith(

                expect.stringContaining(
                    'SET usado_en = clock_timestamp()'
                ),

                [ID_TOKEN]

            );


        const sql = client.query.mock.calls[0][0];

        expect(sql)
            .toContain('usado_en IS NULL');

        expect(sql)
            .toContain('invalidado_en IS NULL');

        expect(sql)
            .toContain(
                'expira_en > clock_timestamp()'
            );

    });


    test('devuelve cero si no puede consumir el token', async () => {

        expect(

            await repository.marcarTokenUtilizado(

                client,

                ID_TOKEN

            )

        ).toBe(0);

    });
    // ======================================================
// 14. VALIDACION ANTICIPADA DEL TOKEN
// ======================================================

describe('Consultar validez del enlace', () => {

    test.each([true, false])(

        'devuelve correctamente el resultado booleano %s',

        async valido => {

            pool.query.mockResolvedValue({

                rows: [{ valido }],

            });


            await expect(

                repository.consultarTokenVigente(

                    HASH_TOKEN

                )

            ).resolves.toBe(valido);

        }

    );


    test('utiliza una consulta parametrizada mediante hash', async () => {

        pool.query.mockResolvedValue({

            rows: [{ valido: true }],

        });


        await repository.consultarTokenVigente(

            HASH_TOKEN

        );


        expect(pool.query).toHaveBeenCalledWith(

            expect.stringContaining('t.token_hash = $1'),

            [HASH_TOKEN]

        );

    });


    test('comprueba todas las condiciones de validez', async () => {

        pool.query.mockResolvedValue({

            rows: [{ valido: false }],

        });


        await repository.consultarTokenVigente(

            HASH_TOKEN

        );


        const sql = pool.query.mock.calls[0][0];


        expect(sql).toContain(

            't.usado_en IS NULL'

        );

        expect(sql).toContain(

            't.invalidado_en IS NULL'

        );

        expect(sql).toContain(

            't.expira_en > clock_timestamp()'

        );

        expect(sql).toContain(

            "u.estado_cuenta = 'ACTIVA'"

        );

    });


    test('no adquiere bloqueos ni modifica registros', async () => {

        pool.query.mockResolvedValue({

            rows: [{ valido: true }],

        });


        await repository.consultarTokenVigente(

            HASH_TOKEN

        );


        const sql = pool.query.mock.calls[0][0];


        expect(sql).not.toContain('FOR UPDATE');

        expect(sql).not.toMatch(

            /\b(INSERT|UPDATE|DELETE)\b/i

        );


        expect(pool.connect).not.toHaveBeenCalled();

    });


    test('devuelve false cuando no hay resultado', async () => {

        pool.query.mockResolvedValue({

            rows: [],

        });


        await expect(

            repository.consultarTokenVigente(

                HASH_TOKEN

            )

        ).resolves.toBe(false);

    });


    test('propaga errores de PostgreSQL', async () => {

        pool.query.mockRejectedValue(

            new Error('Error de conexión')

        );


        await expect(

            repository.consultarTokenVigente(

                HASH_TOKEN

            )

        ).rejects.toThrow('Error de conexión');

    });

});

});
const crypto = require('node:crypto');

const bcrypt = require('bcrypt');

const pool = require('../src/config/db');

const sessionService =
    require('../src/services/sessionService');

const tokenDispositivoService =
    require('../src/services/tokenDispositivoService');

const tokenDispositivoRepository =
    require('../src/repositories/tokenDispositivoRepository');


// ======================================================
// PROTECCION DEL ENTORNO
// ======================================================

const ejecutarPruebasReales =

    process.env.NODE_ENV === 'test' &&

    process.env.DB_NAME === 'codigo_pfc_test';


const describeReal = ejecutarPruebasReales

    ? describe

    : describe.skip;


// ======================================================
// AUTH-M09 - AISLAMIENTO PUSH POR SESION
// ======================================================

describeReal(
    'AUTH-M09 - Aislamiento push con PostgreSQL real',
    () => {

        jest.setTimeout(30000);

        let passwordHash;

        let secretoOriginal;

        let entornoVerificado = false;

        let idUsuarioA;

        let idUsuarioB;

        let sesionA;

        let sesionA2;

        let sesionB;

        let tokenA;

        let tokenA2;


        // ==============================================
        // FUNCIONES AUXILIARES
        // ==============================================

        async function crearUsuario() {

            const email =
                `auth-push-${crypto.randomUUID()}@example.test`;

            const resultado = await pool.query(

                `
                INSERT INTO public.usuario (

                    email,

                    password_hash,

                    rol,

                    estado_cuenta

                )

                VALUES (
                    $1,
                    $2,
                    'VOLUNTARIO',
                    'ACTIVA'
                )

                RETURNING id_usuario
                `,

                [email, passwordHash]

            );

            return resultado.rows[0].id_usuario;

        }


        async function crearSesion(idUsuario) {

            return sessionService.crearSesionAutenticada({

                idUsuario,

                passwordHashAutenticado: passwordHash,

                dispositivo: 'Jest AUTH-M09'

            });

        }


        function generarTokenDispositivo() {

            return `ExponentPushToken[TEST-${crypto.randomUUID()}]`;

        }


        async function registrarDispositivo(
            idUsuario,
            sesion,
            token
        ) {

            return tokenDispositivoService.registrarToken({

                idUsuario,

                idSesion: sesion?.sesion?.id,

                token,

                plataforma: 'ANDROID'

            });

        }


        async function consultarDispositivo(token) {

            const { rows } = await pool.query(

                `
                SELECT

                    id_token_dispositivo,

                    id_usuario,

                    id_sesion,

                    activo

                FROM public.token_dispositivo

                WHERE token = $1
                `,

                [token]

            );

            return rows[0] || null;

        }


        // ==============================================
        // PREPARACION GENERAL
        // ==============================================

        beforeAll(async () => {

            const resultado = await pool.query(
                'SELECT current_database() AS base'
            );

            if (
                resultado.rows[0].base !==
                    'codigo_pfc_test'
            ) {

                throw new Error(
                    'Estas pruebas solo pueden ejecutarse en codigo_pfc_test'
                );

            }

            entornoVerificado = true;

            secretoOriginal =
                process.env.JWT_SECRET;

            process.env.JWT_SECRET =
                crypto.randomBytes(64).toString('hex');

            passwordHash = await bcrypt.hash(
                'PasswordPruebaPush2026',
                10
            );

        });


        // ==============================================
        // PREPARACION INDEPENDIENTE DE CADA CASO
        // ==============================================

        beforeEach(async () => {

            if (!entornoVerificado) {

                throw new Error(
                    'Entorno de pruebas no verificado'
                );

            }

            idUsuarioA = await crearUsuario();

            idUsuarioB = await crearUsuario();

            sesionA = await crearSesion(idUsuarioA);

            sesionA2 = await crearSesion(idUsuarioA);

            sesionB = await crearSesion(idUsuarioB);

            tokenA = generarTokenDispositivo();

            tokenA2 = generarTokenDispositivo();

        });


        // ==============================================
        // LIMPIEZA DE DATOS DE PRUEBA
        // ==============================================

        afterEach(async () => {

            if (!entornoVerificado) return;

            const ids = [
                idUsuarioA,
                idUsuarioB
            ].filter(Boolean);

            if (ids.length > 0) {

                await pool.query(

                    `
                    DELETE FROM public.usuario

                    WHERE id_usuario = ANY($1::uuid[])
                    `,

                    [ids]

                );

            }

            idUsuarioA = null;

            idUsuarioB = null;

        });


        afterAll(async () => {

            try {

                if (entornoVerificado) {

                    if (secretoOriginal === undefined) {

                        delete process.env.JWT_SECRET;

                    } else {

                        process.env.JWT_SECRET =
                            secretoOriginal;

                    }

                }

            } finally {

                await pool.end();

            }

        });


        // ==============================================
        // AP-09 - REGISTRO CON SESION VIGENTE
        // ==============================================

        test(
            'AP-09 registra un dispositivo asociado a una sesion vigente',
            async () => {

                const dispositivo =
                    await registrarDispositivo(
                        idUsuarioA,
                        sesionA,
                        tokenA
                    );

                expect(dispositivo.id_usuario)
                    .toBe(idUsuarioA);

                expect(dispositivo.id_sesion)
                    .toBe(sesionA.sesion.id);

                expect(dispositivo.activo)
                    .toBe(true);


                const almacenado =
                    await consultarDispositivo(tokenA);

                expect(almacenado.id_sesion)
                    .toBe(sesionA.sesion.id);

                expect(almacenado.activo)
                    .toBe(true);

            }
        );


        // ==============================================
        // AP-10 - IDEMPOTENCIA DEL REGISTRO
        // ==============================================

        test(
            'AP-10 registra nuevamente el dispositivo sin duplicarlo',
            async () => {

                const primero =
                    await registrarDispositivo(
                        idUsuarioA,
                        sesionA,
                        tokenA
                    );

                const segundo =
                    await registrarDispositivo(
                        idUsuarioA,
                        sesionA,
                        tokenA
                    );

                expect(segundo.id_token_dispositivo)
                    .toBe(primero.id_token_dispositivo);

                const { rows } = await pool.query(

                    `
                    SELECT COUNT(*)::integer AS cantidad

                    FROM public.token_dispositivo

                    WHERE token = $1
                    `,

                    [tokenA]

                );

                expect(rows[0].cantidad).toBe(1);

            }
        );


        // ==============================================
        // AP-11 - REGISTRO SIN SESION
        // ==============================================

        test(
            'AP-11 rechaza el registro sin identificador de sesion',
            async () => {

                await expect(

                    registrarDispositivo(
                        idUsuarioA,
                        null,
                        tokenA
                    )

                ).rejects.toMatchObject({

                    status: 403,

                    codigo: 'SESION_DISPOSITIVO_REQUERIDA'

                });

                expect(
                    await consultarDispositivo(tokenA)
                ).toBeNull();

            }
        );


        // ==============================================
        // AP-12 - SESION DE OTRO USUARIO
        // ==============================================

        test(
            'AP-12 impide asociar un dispositivo a una sesion ajena',
            async () => {

                await expect(

                    registrarDispositivo(
                        idUsuarioA,
                        sesionB,
                        tokenA
                    )

                ).rejects.toMatchObject({

                    status: 409

                });

                expect(
                    await consultarDispositivo(tokenA)
                ).toBeNull();

            }
        );


        // ==============================================
        // AP-13 - SESION REVOCADA
        // ==============================================

        test(
            'AP-13 rechaza el registro desde una sesion revocada',
            async () => {

                await sessionService.cerrarSesion(
                    sesionA.refreshToken
                );

                await expect(

                    registrarDispositivo(
                        idUsuarioA,
                        sesionA,
                        tokenA
                    )

                ).rejects.toMatchObject({

                    status: 409

                });

                expect(
                    await consultarDispositivo(tokenA)
                ).toBeNull();

            }
        );


        // ==============================================
        // AP-14 - PROTECCION ENTRE CUENTAS
        // ==============================================

        test(
            'AP-14 impide apropiarse de un dispositivo de otra cuenta activa',
            async () => {

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA,
                    tokenA
                );

                await expect(

                    registrarDispositivo(
                        idUsuarioB,
                        sesionB,
                        tokenA
                    )

                ).rejects.toMatchObject({

                    status: 409

                });

                const dispositivo =
                    await consultarDispositivo(tokenA);

                expect(dispositivo.id_usuario)
                    .toBe(idUsuarioA);

                expect(dispositivo.id_sesion)
                    .toBe(sesionA.sesion.id);

                expect(dispositivo.activo)
                    .toBe(true);

            }
        );


        // ==============================================
        // AP-15 - REVOCACION SELECTIVA
        // ==============================================

        test(
            'AP-15 cerrar una sesion no desactiva otros dispositivos del usuario',
            async () => {

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA,
                    tokenA
                );

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA2,
                    tokenA2
                );

                await sessionService.cerrarSesion(
                    sesionA.refreshToken
                );

                const primero =
                    await consultarDispositivo(tokenA);

                const segundo =
                    await consultarDispositivo(tokenA2);

                expect(primero.activo).toBe(false);

                expect(segundo.activo).toBe(true);

                const activos =
                    await tokenDispositivoRepository
                        .obtenerActivosPorUsuario(
                            idUsuarioA
                        );

                expect(
                    activos.map(dispositivo => dispositivo.token)
                ).toEqual([tokenA2]);

            }
        );


        // ==============================================
        // AP-16 - REASIGNACION CONTROLADA
        // ==============================================

        test(
            'AP-16 permite reasignar el dispositivo despues del cierre de sesion',
            async () => {

                const original =
                    await registrarDispositivo(
                        idUsuarioA,
                        sesionA,
                        tokenA
                    );

                await sessionService.cerrarSesion(
                    sesionA.refreshToken
                );

                const reasignado =
                    await registrarDispositivo(
                        idUsuarioB,
                        sesionB,
                        tokenA
                    );

                expect(reasignado.id_token_dispositivo)
                    .toBe(original.id_token_dispositivo);

                expect(reasignado.id_usuario)
                    .toBe(idUsuarioB);

                expect(reasignado.id_sesion)
                    .toBe(sesionB.sesion.id);

                expect(reasignado.activo)
                    .toBe(true);

            }
        );


        // ==============================================
        // AP-17 - RESPUESTA TARDIA
        // ==============================================

        test(
            'AP-17 una desactivacion de la sesion anterior no afecta la nueva asociacion',
            async () => {

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA,
                    tokenA
                );

                await sessionService.cerrarSesion(
                    sesionA.refreshToken
                );

                await registrarDispositivo(
                    idUsuarioB,
                    sesionB,
                    tokenA
                );

                const resultado =
                    await tokenDispositivoRepository
                        .desactivar(

                            idUsuarioA,

                            tokenA,

                            sesionA.sesion.id

                        );

                expect(resultado).toBe(false);

                const dispositivo =
                    await consultarDispositivo(tokenA);

                expect(dispositivo.id_usuario)
                    .toBe(idUsuarioB);

                expect(dispositivo.id_sesion)
                    .toBe(sesionB.sesion.id);

                expect(dispositivo.activo)
                    .toBe(true);

            }
        );


        // ==============================================
        // AP-18 - REVOCACION GENERAL
        // ==============================================

        test(
            'AP-18 revoca todos los dispositivos del usuario sin afectar otras cuentas',
            async () => {

                const tokenB =
                    generarTokenDispositivo();

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA,
                    tokenA
                );

                await registrarDispositivo(
                    idUsuarioA,
                    sesionA2,
                    tokenA2
                );

                await registrarDispositivo(
                    idUsuarioB,
                    sesionB,
                    tokenB
                );

                await sessionService.revocarTodasLasSesiones(

                    idUsuarioA,

                    'RECUPERACION_PASSWORD'

                );

                expect(
                    (await consultarDispositivo(tokenA)).activo
                ).toBe(false);

                expect(
                    (await consultarDispositivo(tokenA2)).activo
                ).toBe(false);

                expect(
                    (await consultarDispositivo(tokenB)).activo
                ).toBe(true);

                const activos =
                    await tokenDispositivoRepository
                        .obtenerActivosPorUsuario(
                            idUsuarioA
                        );

                expect(activos).toHaveLength(0);

            }
        );

    }
);
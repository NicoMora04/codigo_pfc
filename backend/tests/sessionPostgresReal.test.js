const crypto = require('node:crypto');

const bcrypt = require('bcrypt');

const pool = require('../src/config/db');

const sessionService =
    require('../src/services/sessionService');

const sessionRepository =
    require('../src/repositories/sessionRepository');

const {

    calcularHashRefreshToken,

    verificarAccessToken

} = require('../src/utils/sessionTokens');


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
// PRUEBAS REALES DE POSTGRESQL
// ======================================================

describeReal('Sistema de sesiones - PostgreSQL real', () => {

    jest.setTimeout(30000);


    let idUsuario;

    let passwordHash;

    let secretoOriginal;


    // ==================================================
    // PREPARAR ENTORNO
    // ==================================================

    beforeAll(async () => {

        const resultado = await pool.query(

            'SELECT current_database() AS base'

        );


        if (

            resultado.rows[0].base !==
                'codigo_pfc_test'

        ) {

            throw new Error(

                'Las pruebas solamente pueden ejecutarse en codigo_pfc_test'

            );

        }


        secretoOriginal =
            process.env.JWT_SECRET;


        process.env.JWT_SECRET =
            crypto.randomBytes(64).toString('hex');


        passwordHash = await bcrypt.hash(

            'PasswordPruebaSesiones2026',

            10

        );


        const email =

            `sesiones-${crypto.randomUUID()}@example.test`;


        const usuario = await pool.query(

            `
            INSERT INTO public.usuario (

                email,

                password_hash,

                rol,

                estado_cuenta

            )

            VALUES ($1, $2, 'VOLUNTARIO', 'ACTIVA')

            RETURNING id_usuario
            `,

            [

                email,

                passwordHash

            ]

        );


        idUsuario =
            usuario.rows[0].id_usuario;

    });


    // ==================================================
    // LIMPIAR EXCLUSIVAMENTE USUARIO DE PRUEBA
    // ==================================================

    afterAll(async () => {

        try {

            if (idUsuario) {

                await pool.query(

                    `
                    DELETE FROM public.usuario

                    WHERE id_usuario = $1
                    `,

                    [idUsuario]

                );

            }

        }

        finally {

            if (secretoOriginal === undefined) {

                delete process.env.JWT_SECRET;

            }

            else {

                process.env.JWT_SECRET =
                    secretoOriginal;

            }


            await pool.end();

        }

    });


    // ==================================================
    // FUNCIONES AUXILIARES
    // ==================================================

    async function crearSesionPrueba() {

        return sessionService.crearSesionAutenticada({

            idUsuario,

            passwordHashAutenticado:
                passwordHash,

            dispositivo:
                'Jest - PostgreSQL real'

        });

    }


    async function consultarSesion(idSesion) {

        const resultado = await pool.query(

            `
            SELECT *

            FROM public.sesion_usuario

            WHERE id_sesion = $1
            `,

            [idSesion]

        );


        return resultado.rows[0] || null;

    }


    async function consultarTokens(idSesion) {

        const resultado = await pool.query(

            `
            SELECT *

            FROM public.refresh_token

            WHERE id_sesion = $1

            ORDER BY creado_en ASC
            `,

            [idSesion]

        );


        return resultado.rows;

    }


    // ==================================================
    // SR-01 - CREACION Y PERSISTENCIA
    // ==================================================

    test('crea y almacena una sesion con su Refresh Token', async () => {

        const resultado =
            await crearSesionPrueba();


        const sesion =
            await consultarSesion(
                resultado.sesion.id
            );


        const tokens =
            await consultarTokens(
                resultado.sesion.id
            );


        expect(sesion.id_usuario)
            .toBe(idUsuario);


        expect(sesion.revocado_en)
            .toBeNull();


        expect(tokens)
            .toHaveLength(1);


        expect(tokens[0].token_hash)

            .toBe(

                calcularHashRefreshToken(
                    resultado.refreshToken
                )

            );


        expect(tokens[0].token_hash)

            .not.toBe(
                resultado.refreshToken
            );


        expect(tokens[0].utilizado_en)
            .toBeNull();


        expect(tokens[0].revocado_en)
            .toBeNull();

    });


    // ==================================================
    // SR-02 - ASOCIACION DEL JWT CON LA SESION
    // ==================================================

    test('el JWT identifica la sesion almacenada', async () => {

        const resultado =
            await crearSesionPrueba();


        const decoded =
            verificarAccessToken(
                resultado.token
            );


        const estado =
            await sessionRepository
                .consultarEstadoAutenticacion(

                    decoded.id,

                    decoded.sid

                );


        expect(decoded.id)
            .toBe(idUsuario);


        expect(decoded.sid)
            .toBe(resultado.sesion.id);


        expect(estado.sesion_vigente)
            .toBe(true);

    });


    // ==================================================
    // SR-03 - ROTACION
    // ==================================================

    test('rota el Refresh Token y conserva el historial', async () => {

        const inicial =
            await crearSesionPrueba();


        const renovada =
            await sessionService.renovarSesion(

                inicial.refreshToken

            );


        const tokens =
            await consultarTokens(
                inicial.sesion.id
            );


        const anterior = tokens.find(

            token =>

                token.token_hash ===

                calcularHashRefreshToken(
                    inicial.refreshToken
                )

        );


        const nuevo = tokens.find(

            token =>

                token.token_hash ===

                calcularHashRefreshToken(
                    renovada.refreshToken
                )

        );


        expect(renovada.sesion.id)
            .toBe(inicial.sesion.id);


        expect(renovada.refreshToken)
            .not.toBe(inicial.refreshToken);


        expect(tokens)
            .toHaveLength(2);


        expect(anterior.utilizado_en)
            .not.toBeNull();


        expect(anterior.reemplazado_por)
            .toBe(nuevo.id_refresh_token);


        expect(nuevo.utilizado_en)
            .toBeNull();


        expect(nuevo.revocado_en)
            .toBeNull();

    });


    // ==================================================
    // SR-04 - EXPIRACION ABSOLUTA
    // ==================================================

    test('la renovacion respeta el limite absoluto', async () => {

        const inicial =
            await crearSesionPrueba();


        await pool.query(

            `
            UPDATE public.sesion_usuario

            SET

                expira_en =
                    NOW() + INTERVAL '1 hour',

                expira_absoluta_en =
                    NOW() + INTERVAL '1 hour'

            WHERE id_sesion = $1
            `,

            [inicial.sesion.id]

        );


        const renovada =
            await sessionService.renovarSesion(

                inicial.refreshToken

            );


        const sesion =
            await consultarSesion(
                inicial.sesion.id
            );


        expect(

            sesion.expira_en.getTime()

        ).toBe(

            sesion.expira_absoluta_en.getTime()

        );


        expect(

            new Date(
                renovada.sesion.expiraEn
            ).getTime()

        ).toBe(

            sesion.expira_en.getTime()

        );

    });


    // ==================================================
    // SR-05 - CIERRE VOLUNTARIO
    // ==================================================

    test('el cierre revoca la sesion y sus tokens', async () => {

        const inicial =
            await crearSesionPrueba();


        await sessionService.cerrarSesion(

            inicial.refreshToken

        );


        const sesion =
            await consultarSesion(
                inicial.sesion.id
            );


        const tokens =
            await consultarTokens(
                inicial.sesion.id
            );


        expect(sesion.revocado_en)
            .not.toBeNull();


        expect(sesion.motivo_revocacion)
            .toBe('CIERRE_SESION');


        expect(

            tokens.every(

                token =>
                    token.revocado_en !== null

            )

        ).toBe(true);


        await expect(

            sessionService.renovarSesion(
                inicial.refreshToken
            )

        ).rejects.toMatchObject({

            codigo: 'SESION_REVOCADA'

        });


        const estado =
            await sessionRepository
                .consultarEstadoAutenticacion(

                    idUsuario,

                    inicial.sesion.id

                );


        expect(estado.sesion_vigente)
            .toBe(false);

    });


    // ==================================================
    // SR-06 - DETECCION DE REUTILIZACION
    // ==================================================

    test('revoca y persiste la revocacion por reutilizacion', async () => {

        const inicial =
            await crearSesionPrueba();


        const renovada =
            await sessionService.renovarSesion(

                inicial.refreshToken

            );


        await expect(

            sessionService.renovarSesion(

                inicial.refreshToken

            )

        ).rejects.toMatchObject({

            codigo:
                'REFRESH_TOKEN_REUTILIZADO'

        });


        const sesion =
            await consultarSesion(
                inicial.sesion.id
            );


        const tokens =
            await consultarTokens(
                inicial.sesion.id
            );


        expect(sesion.motivo_revocacion)
            .toBe('REUTILIZACION_TOKEN');


        expect(

            tokens.every(

                token =>
                    token.revocado_en !== null

            )

        ).toBe(true);


        await expect(

            sessionService.renovarSesion(

                renovada.refreshToken

            )

        ).rejects.toMatchObject({

            codigo: 'SESION_REVOCADA'

        });

    });


    // ==================================================
    // SR-07 - INDEPENDENCIA DE SESIONES
    // ==================================================

    test('revocar una sesion no afecta otra del mismo usuario', async () => {

        const primera =
            await crearSesionPrueba();


        const segunda =
            await crearSesionPrueba();


        await sessionService.cerrarSesion(

            primera.refreshToken

        );


        const sesionPrimera =
            await consultarSesion(
                primera.sesion.id
            );


        const sesionSegunda =
            await consultarSesion(
                segunda.sesion.id
            );


        expect(sesionPrimera.revocado_en)
            .not.toBeNull();


        expect(sesionSegunda.revocado_en)
            .toBeNull();


        await expect(

            sessionService.renovarSesion(

                segunda.refreshToken

            )

        ).resolves.toMatchObject({

            sesion: {

                id: segunda.sesion.id

            }

        });

    });


    // ==================================================
    // SR-08 - RENOVACIONES CONCURRENTES
    // ==================================================

    test('dos renovaciones simultaneas no crean dos tokens vigentes', async () => {

        const inicial =
            await crearSesionPrueba();


        const resultados =
            await Promise.allSettled([

                sessionService.renovarSesion(

                    inicial.refreshToken

                ),

                sessionService.renovarSesion(

                    inicial.refreshToken

                )

            ]);


        const exitosas = resultados.filter(

            resultado =>
                resultado.status === 'fulfilled'

        );


        const rechazadas = resultados.filter(

            resultado =>
                resultado.status === 'rejected'

        );


        expect(exitosas)
            .toHaveLength(1);


        expect(rechazadas)
            .toHaveLength(1);


        expect(rechazadas[0].reason.codigo)
            .toBe('REFRESH_TOKEN_REUTILIZADO');


        const tokens =
            await consultarTokens(
                inicial.sesion.id
            );


        expect(tokens)
            .toHaveLength(2);


        const vigentes = tokens.filter(

            token =>

                token.utilizado_en === null &&

                token.revocado_en === null

        );


        expect(vigentes)
            .toHaveLength(0);


        const sesion =
            await consultarSesion(
                inicial.sesion.id
            );


        expect(sesion.motivo_revocacion)
            .toBe('REUTILIZACION_TOKEN');

    });


    // ==================================================
    // SR-09 - ROLLBACK
    // ==================================================

    test('un error revierte el consumo del Refresh Token', async () => {

        const inicial =
            await crearSesionPrueba();


        const tokensAntes =
            await consultarTokens(
                inicial.sesion.id
            );


        await expect(

            sessionRepository.ejecutarTransaccion(

                async client => {

                    await sessionRepository
                        .bloquearUsuario(

                            client,

                            idUsuario

                        );


                    await sessionRepository
                        .bloquearSesion(

                            client,

                            inicial.sesion.id,

                            idUsuario

                        );


                    const registro =
                        await sessionRepository
                            .bloquearRefreshToken(

                                client,

                                calcularHashRefreshToken(

                                    inicial.refreshToken

                                ),

                                inicial.sesion.id

                            );


                    await sessionRepository
                        .marcarRefreshTokenUtilizado(

                            client,

                            registro.id_refresh_token,

                            inicial.sesion.id

                        );


                    throw new Error(

                        'Error simulado de rotacion'

                    );

                }

            )

        ).rejects.toThrow(

            'Error simulado de rotacion'

        );


        const tokensDespues =
            await consultarTokens(
                inicial.sesion.id
            );


        expect(tokensDespues)
            .toHaveLength(
                tokensAntes.length
            );


        expect(tokensDespues[0].utilizado_en)
            .toBeNull();


        await expect(

            sessionService.renovarSesion(

                inicial.refreshToken

            )

        ).resolves.toBeDefined();

    });


    // ==================================================
    // SR-10 - REVOCACION GLOBAL
    // ==================================================

    test('revoca todas las sesiones del usuario', async () => {

        const primera =
            await crearSesionPrueba();


        const segunda =
            await crearSesionPrueba();


        const cantidad =
            await sessionService.revocarTodasLasSesiones(

                idUsuario,

                'CAMBIO_PASSWORD'

            );


        expect(cantidad)
            .toBeGreaterThanOrEqual(2);


        for (const resultado of [primera, segunda]) {

            const sesion =
                await consultarSesion(
                    resultado.sesion.id
                );


            expect(sesion.revocado_en)
                .not.toBeNull();


            expect(sesion.motivo_revocacion)
                .toBe('CAMBIO_PASSWORD');


            await expect(

                sessionService.renovarSesion(

                    resultado.refreshToken

                )

            ).rejects.toMatchObject({

                codigo: 'SESION_REVOCADA'

            });

        }

    });
    // ======================================================
// SR-11 - CIERRE CON TOKEN PREVIAMENTE UTILIZADO
// ======================================================

test('permite cerrar la sesion con un Refresh Token utilizado no expirado', async () => {

    const inicial = await crearSesionPrueba();

    const renovada = await sessionService.renovarSesion(
        inicial.refreshToken
    );

    await sessionService.cerrarSesion(
        inicial.refreshToken
    );

    const sesion = await consultarSesion(
        inicial.sesion.id
    );

    const tokens = await consultarTokens(
        inicial.sesion.id
    );

    expect(sesion.revocado_en).not.toBeNull();

    expect(sesion.motivo_revocacion)
        .toBe('CIERRE_SESION');

    expect(tokens).toHaveLength(2);

    expect(
        tokens.every(
            token => token.revocado_en !== null
        )
    ).toBe(true);

    await expect(
        sessionService.renovarSesion(
            renovada.refreshToken
        )
    ).rejects.toMatchObject({
        codigo: 'SESION_REVOCADA'
    });

});


// ======================================================
// SR-12 - CIERRE Y RENOVACION CONCURRENTES
// ======================================================

test('la concurrencia entre renovacion y cierre no deja una sesion activa', async () => {

    const inicial = await crearSesionPrueba();

    const resultados = await Promise.allSettled([

        sessionService.renovarSesion(
            inicial.refreshToken
        ),

        sessionService.cerrarSesion(
            inicial.refreshToken
        )

    ]);

    expect(resultados[1].status)
        .toBe('fulfilled');

    expect(resultados[1].value.cerrada)
        .toBe(true);

    if (resultados[0].status === 'rejected') {

        expect(resultados[0].reason.codigo)
            .toBe('SESION_REVOCADA');

    }

    const sesion = await consultarSesion(
        inicial.sesion.id
    );

    const tokens = await consultarTokens(
        inicial.sesion.id
    );

    expect(sesion.revocado_en)
        .not.toBeNull();

    expect(sesion.motivo_revocacion)
        .toBe('CIERRE_SESION');

    expect(
        tokens.every(
            token => token.revocado_en !== null
        )
    ).toBe(true);

    if (resultados[0].status === 'fulfilled') {

        const renovada = resultados[0].value;

        await expect(
            sessionService.renovarSesion(
                renovada.refreshToken
            )
        ).rejects.toMatchObject({
            codigo: 'SESION_REVOCADA'
        });

    }

});


// ======================================================
// SR-13 - TOKEN HISTORICO EXPIRADO
// ======================================================

test('un Refresh Token historico expirado no revoca una sesion vigente', async () => {

    const inicial = await crearSesionPrueba();

    const renovada = await sessionService.renovarSesion(
        inicial.refreshToken
    );

    // Modificar exclusivamente el registro temporal
    // correspondiente al token utilizado.

    await pool.query(
        `
        UPDATE public.refresh_token

        SET
            creado_en = NOW() - INTERVAL '2 days',
            expira_en = NOW() - INTERVAL '1 day'

        WHERE id_sesion = $1
        AND token_hash = $2
        `,
        [
            inicial.sesion.id,
            calcularHashRefreshToken(
                inicial.refreshToken
            )
        ]
    );

    await sessionService.cerrarSesion(
        inicial.refreshToken
    );

    const sesion = await consultarSesion(
        inicial.sesion.id
    );

    expect(sesion.revocado_en).toBeNull();

    await expect(
        sessionService.renovarSesion(
            renovada.refreshToken
        )
    ).resolves.toMatchObject({
        sesion: {
            id: inicial.sesion.id
        }
    });

});


// ======================================================
// SR-14 - CIERRE REPETIDO
// ======================================================

test('cerrar dos veces la misma sesion conserva la revocacion original', async () => {

    const inicial = await crearSesionPrueba();

    await sessionService.cerrarSesion(
        inicial.refreshToken
    );

    const primera = await consultarSesion(
        inicial.sesion.id
    );

    const resultado = await sessionService.cerrarSesion(
        inicial.refreshToken
    );

    const segunda = await consultarSesion(
        inicial.sesion.id
    );

    expect(resultado.cerrada).toBe(true);

    expect(segunda.motivo_revocacion)
        .toBe('CIERRE_SESION');

    expect(
        segunda.revocado_en.getTime()
    ).toBe(
        primera.revocado_en.getTime()
    );

});

});
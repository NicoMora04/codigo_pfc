// ======================================================
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// PRUEBAS DE INTEGRACION CON POSTGRESQL REAL
// ======================================================


// ======================================================
// CONFIGURACION EXCLUSIVA DE TESTING
// ======================================================

process.env.NODE_ENV = 'test';

process.env.DB_NAME = 'codigo_pfc_test';

process.env.PASSWORD_RECOVERY_HMAC_SECRET =
    'ab'.repeat(32);

process.env.PASSWORD_RECOVERY_TOKEN_MINUTES = '15';

process.env.PASSWORD_RECOVERY_COOLDOWN_SECONDS = '60';

process.env.PASSWORD_RECOVERY_WINDOW_MINUTES = '15';

process.env.PASSWORD_RECOVERY_MAX_EMAIL_REQUESTS = '3';

process.env.PASSWORD_RECOVERY_MAX_IP_REQUESTS = '10';

process.env.PASSWORD_RECOVERY_RETENTION_HOURS = '24';


// ======================================================
// DEPENDENCIAS
// ======================================================

const {
    randomUUID,
    randomBytes,
} = require('node:crypto');

const bcrypt = require('bcrypt');

const pool =
    require('../src/config/db');

const repository =
    require('../src/repositories/passwordRecoveryRepository');

const service =
    require('../src/services/passwordRecoveryService');

const config =
    require('../src/config/passwordRecovery');

const {

    identificarCorreo,

    identificarIp,

    generarToken,

    hashearToken,

} = require('../src/utils/passwordRecovery');


jest.setTimeout(30000);


// ======================================================
// VARIABLES DE CONTROL
// ======================================================

const usuariosTemporales = new Set();

const correosTemporales = new Set();

const ipsTemporales = new Set();

const PASSWORD_ORIGINAL = 'PasswordOriginal123';

const PASSWORD_NUEVA = 'PasswordNueva456';

const PASSWORD_ALTERNATIVA = 'PasswordAlternativa789';

let baseVerificada = false;


// ======================================================
// 1. VERIFICAR BASE DE DATOS Y MIGRACION
// ======================================================

async function verificarBD() {

    const resultado = await pool.query(
        'SELECT current_database() AS nombre'
    );


    if (
        resultado.rows[0].nombre !== 'codigo_pfc_test'
    ) {

        throw new Error(

            'Pruebas bloqueadas: la base de datos no es codigo_pfc_test'

        );

    }


    const estructura = await pool.query(

        `
        SELECT

            to_regclass(
                'public.solicitud_recuperacion_contrasena'
            ) IS NOT NULL AS tabla_solicitudes,

            to_regclass(
                'public.uq_recuperacion_token_pendiente'
            ) IS NOT NULL AS indice_unico,

            (
                SELECT COUNT(*) = 2

                FROM information_schema.columns

                WHERE table_schema = 'public'

                  AND table_name =
                      'token_recuperacion_contrasena'

                  AND column_name IN (

                      'invalidado_en',

                      'motivo_invalidacion'

                  )

            ) AS columnas_invalidacion
        `

    );


    const estado = estructura.rows[0];


    if (

        !estado.tabla_solicitudes ||

        !estado.indice_unico ||

        !estado.columnas_invalidacion

    ) {

        throw new Error(

            'La migracion 022 no esta disponible en codigo_pfc_test'

        );

    }


    baseVerificada = true;

}


// ======================================================
// 2. GENERAR CORREO TEMPORAL
// ======================================================

function crearCorreoTemporal() {

    const correo =
        `recuperacion-${randomUUID()}@pfc.test`;


    correosTemporales.add(
        identificarCorreo(correo)
    );


    return correo;

}


// ======================================================
// 3. GENERAR IP TEMPORAL
// ======================================================
function crearIpTemporal() {

    const prefijo =
        randomBytes(4).toString('hex');


    const ip =

        `2001:db8:${prefijo.slice(0, 4)}:` +

        `${prefijo.slice(4, 8)}::1`;


    ipsTemporales.add(
        identificarIp(ip)
    );


    return ip;

}

// ======================================================
// 4. CREAR USUARIO TEMPORAL
// ======================================================

async function crearUsuario(
    estado = 'ACTIVA'
) {

    const email =
        crearCorreoTemporal();


    const passwordHash =
        await bcrypt.hash(

            PASSWORD_ORIGINAL,

            10

        );


    const resultado = await pool.query(

        `
        INSERT INTO public.usuario
        (
            email,

            password_hash,

            rol,

            estado_cuenta
        )

        VALUES (
            $1,

            $2,

            'VOLUNTARIO',

            $3
        )

        RETURNING

            id_usuario,

            email,

            estado_cuenta
        `,

        [
            email,

            passwordHash,

            estado,
        ]

    );


    const usuario =
        resultado.rows[0];


    usuariosTemporales.add(
        usuario.id_usuario
    );


    return usuario;

}


// ======================================================
// 5. CONSULTAR TOKENS DE UN USUARIO
// ======================================================

async function consultarTokens(
    idUsuario
) {

    const resultado = await pool.query(

        `
        SELECT

            id_token,

            id_usuario,

            token_hash,

            creado_en,

            expira_en,

            usado_en,

            invalidado_en,

            motivo_invalidacion

        FROM public.token_recuperacion_contrasena

        WHERE id_usuario = $1

        ORDER BY creado_en, id_token
        `,

        [idUsuario]

    );


    return resultado.rows;

}


// ======================================================
// 6. CONSULTAR TOKENS PENDIENTES
// ======================================================

async function consultarTokensPendientes(
    idUsuario
) {

    const tokens =
        await consultarTokens(idUsuario);


    return tokens.filter(

        token =>

            token.usado_en === null &&

            token.invalidado_en === null

    );

}


// ======================================================
// 7. CONSULTAR SOLICITUDES POR CORREO
// ======================================================

async function consultarSolicitudesCorreo(
    correo
) {

    const resultado = await pool.query(

        `
        SELECT *

        FROM public.solicitud_recuperacion_contrasena

        WHERE identificador_correo = $1

        ORDER BY creado_en
        `,

        [identificarCorreo(correo)]

    );


    return resultado.rows;

}


// ======================================================
// 8. CONSULTAR SOLICITUDES POR IP
// ======================================================

async function consultarSolicitudesIp(
    ip
) {

    const resultado = await pool.query(

        `
        SELECT *

        FROM public.solicitud_recuperacion_contrasena

        WHERE identificador_ip = $1

        ORDER BY creado_en
        `,

        [identificarIp(ip)]

    );


    return resultado.rows;

}


// ======================================================
// 9. SIMULAR PASO DEL TIEMPO
//
// Solamente modifica las solicitudes del correo temporal.
// No es necesario esperar 60 segundos realmente.
// ======================================================

async function desplazarSolicitudes(
    correo,
    segundos = 65
) {

    if (
        !correosTemporales.has(
            identificarCorreo(correo)
        )
    ) {

        throw new Error(
            'Correo no autorizado para modificacion de fechas'
        );

    }


    await pool.query(

        `
        UPDATE public.solicitud_recuperacion_contrasena

        SET creado_en =

            creado_en -

            ($2::integer * INTERVAL '1 second')

        WHERE identificador_correo = $1
        `,

        [
            identificarCorreo(correo),

            segundos,
        ]

    );

}


// ======================================================
// 10. SIMULAR TOKEN EXPIRADO
// ======================================================

async function expirarToken(
    idToken,
    idUsuario
) {

    if (
        !usuariosTemporales.has(idUsuario)
    ) {

        throw new Error(
            'Usuario no autorizado para modificar tokens'
        );

    }


    await pool.query(

        `
        UPDATE public.token_recuperacion_contrasena

        SET

            creado_en =
                clock_timestamp() - INTERVAL '20 minutes',

            expira_en =
                clock_timestamp() - INTERVAL '5 minutes'

        WHERE id_token = $1

          AND id_usuario = $2

          AND usado_en IS NULL

          AND invalidado_en IS NULL
        `,

        [
            idToken,

            idUsuario,
        ]

    );

}


// ======================================================
// 11. LEER HASH ACTUAL DE CONTRASENA
// ======================================================

async function consultarPasswordHash(
    idUsuario
) {

    const resultado = await pool.query(

        `
        SELECT password_hash

        FROM public.usuario

        WHERE id_usuario = $1
        `,

        [idUsuario]

    );


    return resultado.rows[0].password_hash;

}


// ======================================================
// PREPARACION
// ======================================================

beforeAll(async () => {

    await verificarBD();

});


// ======================================================
// LIMPIEZA DE REGISTROS TEMPORALES
// ======================================================

afterAll(async () => {

    try {

        if (baseVerificada) {

            if (
                correosTemporales.size > 0 ||
                ipsTemporales.size > 0
            ) {

                await pool.query(

                    `
                    DELETE FROM
                        public.solicitud_recuperacion_contrasena

                    WHERE identificador_correo =
                        ANY($1::text[])

                    OR identificador_ip =
                        ANY($2::text[])
                    `,

                    [
                        [...correosTemporales],

                        [...ipsTemporales],
                    ]

                );

            }


            if (usuariosTemporales.size > 0) {

                // Los tokens asociados se eliminan
                // mediante ON DELETE CASCADE.

                await pool.query(

                    `
                    DELETE FROM public.usuario

                    WHERE id_usuario =
                        ANY($1::uuid[])
                    `,

                    [[...usuariosTemporales]]

                );

            }

        }

    }

    finally {

        await pool.end();

    }

});


// ======================================================
// CASOS DE PRUEBA
// ======================================================

describe(
    'Recuperación de contraseña - PostgreSQL real',
    () => {

        // ==============================================
        // PR-01 - SOLICITUD VALIDA
        // ==============================================

        test(
            'PR-01: genera un token para una cuenta activa',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip = crearIpTemporal();


                const resultado =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                expect(resultado.estado)
                    .toBe('PROCESADA');

                expect(resultado.envio)
                    .not.toBeNull();

                expect(resultado.envio.idUsuario)
                    .toBe(usuario.id_usuario);

                expect(resultado.envio.token)
                    .toMatch(/^[0-9a-f]{64}$/);


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(tokens)
                    .toHaveLength(1);

                expect(tokens[0].usado_en)
                    .toBeNull();

                expect(tokens[0].invalidado_en)
                    .toBeNull();

            }
        );


        // ==============================================
        // PR-02 - ALMACENAMIENTO SEGURO
        // ==============================================

        test(
            'PR-02: almacena solamente el hash del token',
            async () => {

                const usuario =
                    await crearUsuario();


                const resultado =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(tokens[0].token_hash)

                    .toBe(
                        hashearToken(
                            resultado.envio.token
                        )
                    );


                expect(tokens[0].token_hash)

                    .not.toBe(
                        resultado.envio.token
                    );

            }
        );


        // ==============================================
        // PR-03 - VENCIMIENTO
        // ==============================================

        test(
            'PR-03: el vencimiento coincide con la configuración',
            async () => {

                const usuario =
                    await crearUsuario();


                await service.prepararSolicitud(

                    usuario.email,

                    crearIpTemporal()

                );


                const [token] =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                const diferencia =

                    new Date(
                        token.expira_en
                    ).getTime()

                    -

                    new Date(
                        token.creado_en
                    ).getTime();


                expect(diferencia)
                    .toBe(
                        config.tokenMinutes * 60 * 1000
                    );

            }
        );


        // ==============================================
        // PR-04 - CORREO INEXISTENTE
        // ==============================================

        test(
            'PR-04: registra solicitudes de correos inexistentes sin generar token',
            async () => {

                const correo =
                    crearCorreoTemporal();

                const ip =
                    crearIpTemporal();


                const resultado =
                    await service.prepararSolicitud(

                        correo,

                        ip

                    );


                expect(resultado).toEqual({

                    estado: 'PROCESADA',

                    envio: null,

                });


                const solicitudes =
                    await consultarSolicitudesCorreo(
                        correo
                    );


                expect(solicitudes)
                    .toHaveLength(1);

                expect(
                    solicitudes[0].identificador_correo
                ).toBe(
                    identificarCorreo(correo)
                );

                expect(
                    solicitudes[0].identificador_ip
                ).toBe(
                    identificarIp(ip)
                );

            }
        );


        // ==============================================
        // PR-05 - CUENTA BLOQUEADA
        // ==============================================

        test(
            'PR-05: no genera tokens para cuentas bloqueadas',
            async () => {

                const usuario =
                    await crearUsuario('BLOQUEADA');


                const resultado =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                expect(resultado).toEqual({

                    estado: 'PROCESADA',

                    envio: null,

                });


                expect(

                    await consultarTokens(
                        usuario.id_usuario
                    )

                ).toHaveLength(0);

            }
        );


        // ==============================================
        // PR-06 - INTERVALO MINIMO
        // ==============================================

        test(
            'PR-06: no genera otro enlace antes del intervalo mínimo',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primero =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                const segundo =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                expect(primero.envio)
                    .not.toBeNull();

                expect(segundo.estado)
                    .toBe('LIMITADA');

                expect(segundo.envio)
                    .toBeNull();


                const pendientes =
                    await consultarTokensPendientes(
                        usuario.id_usuario
                    );


                expect(pendientes)
                    .toHaveLength(1);

                expect(pendientes[0].id_token)
                    .toBe(primero.envio.idToken);

            }
        );


        // ==============================================
        // PR-07 - NUEVA SOLICITUD ADMITIDA
        // ==============================================

        test(
            'PR-07: permite otro enlace después del intervalo mínimo',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primero =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(

                    usuario.email,

                    config.cooldownSeconds + 5

                );


                const segundo =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                expect(segundo.estado)
                    .toBe('PROCESADA');

                expect(segundo.envio)
                    .not.toBeNull();

                expect(segundo.envio.idToken)

                    .not.toBe(
                        primero.envio.idToken
                    );

            }
        );


        // ==============================================
        // PR-08 - INVALIDACION DEL TOKEN ANTERIOR
        // ==============================================

        test(
            'PR-08: invalida el enlace anterior al generar uno nuevo',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primero =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(
                    usuario.email
                );


                const segundo =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(tokens)
                    .toHaveLength(2);


                const anterior =
                    tokens.find(

                        token =>

                            token.id_token ===
                            primero.envio.idToken

                    );


                const nuevo =
                    tokens.find(

                        token =>

                            token.id_token ===
                            segundo.envio.idToken

                    );


                expect(anterior.invalidado_en)
                    .not.toBeNull();

                expect(anterior.motivo_invalidacion)
                    .toBe('NUEVA_SOLICITUD');

                expect(anterior.usado_en)
                    .toBeNull();

                expect(nuevo.invalidado_en)
                    .toBeNull();


                expect(

                    await consultarTokensPendientes(
                        usuario.id_usuario
                    )

                ).toHaveLength(1);

            }
        );


        // ==============================================
        // PR-09 - LIMITE POR CORREO
        // ==============================================

        test(
            'PR-09: respeta el máximo de emisiones por correo',
            async () => {

                const usuario =
                    await crearUsuario();


                for (
                    let n = 0;

                    n < config.maxEmailRequests;

                    n++
                ) {

                    const resultado =
                        await service.prepararSolicitud(

                            usuario.email,

                            crearIpTemporal()

                        );


                    expect(resultado.envio)
                        .not.toBeNull();


                    await desplazarSolicitudes(
                        usuario.email
                    );

                }


                const bloqueada =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                expect(bloqueada.estado)
                    .toBe('LIMITADA');

                expect(bloqueada.envio)
                    .toBeNull();


                expect(

                    await consultarTokens(
                        usuario.id_usuario
                    )

                ).toHaveLength(
                    config.maxEmailRequests
                );

            }
        );


        // ==============================================
        // PR-10 - LIMITE POR IP
        // ==============================================

        test(
            'PR-10: bloquea solicitudes adicionales desde una misma IP',
            async () => {

                const ip =
                    crearIpTemporal();


                for (
                    let n = 0;

                    n < config.maxIpRequests;

                    n++
                ) {

                    const resultado =
                        await service.prepararSolicitud(

                            crearCorreoTemporal(),

                            ip

                        );


                    expect(resultado.estado)
                        .toBe('PROCESADA');

                }


                const bloqueada =
                    await service.prepararSolicitud(

                        crearCorreoTemporal(),

                        ip

                    );


                expect(bloqueada.estado)
                    .toBe('LIMITE_IP');


                expect(

                    await consultarSolicitudesIp(ip)

                ).toHaveLength(
                    config.maxIpRequests
                );

            }
        );


        // ==============================================
        // PR-11 - CONCURRENCIA POR CORREO
        // ==============================================

        test(
            'PR-11: solicitudes simultáneas generan un solo token pendiente',
            async () => {

                const usuario =
                    await crearUsuario();


                const resultados =
                    await Promise.all(

                        Array.from(

                            { length: 5 },

                            () =>

                                service.prepararSolicitud(

                                    usuario.email,

                                    crearIpTemporal()

                                )

                        )

                    );


                expect(

                    resultados.filter(
                        resultado => resultado.envio
                    )

                ).toHaveLength(1);


                expect(

                    await consultarTokensPendientes(
                        usuario.id_usuario
                    )

                ).toHaveLength(1);


                expect(

                    await consultarTokens(
                        usuario.id_usuario
                    )

                ).toHaveLength(1);

            }
        );


        // ==============================================
        // PR-12 - CONCURRENCIA POR IP
        // ==============================================

        test(
            'PR-12: respeta el límite por IP ante solicitudes concurrentes',
            async () => {

                const ip =
                    crearIpTemporal();


                const total =
                    config.maxIpRequests + 5;


                const resultados =
                    await Promise.all(

                        Array.from(

                            { length: total },

                            () =>

                                service.prepararSolicitud(

                                    crearCorreoTemporal(),

                                    ip

                                )

                        )

                    );


                expect(

                    resultados.filter(

                        resultado =>

                            resultado.estado ===
                            'PROCESADA'

                    )

                ).toHaveLength(
                    config.maxIpRequests
                );


                expect(

                    resultados.filter(

                        resultado =>

                            resultado.estado ===
                            'LIMITE_IP'

                    )

                ).toHaveLength(5);


                expect(

                    await consultarSolicitudesIp(ip)

                ).toHaveLength(
                    config.maxIpRequests
                );

            }
        );


        // ==============================================
        // PR-13 - RESTRICCION DE UNICIDAD
        // ==============================================

        test(
            'PR-13: PostgreSQL impide insertar dos tokens pendientes',
            async () => {

                const usuario =
                    await crearUsuario();


                await service.prepararSolicitud(

                    usuario.email,

                    crearIpTemporal()

                );


                await expect(

                    pool.query(

                        `
                        INSERT INTO
                            public.token_recuperacion_contrasena
                        (
                            id_usuario,

                            token_hash,

                            expira_en
                        )

                        VALUES (

                            $1,

                            $2,

                            clock_timestamp()
                                + INTERVAL '15 minutes'

                        )
                        `,

                        [
                            usuario.id_usuario,

                            hashearToken(
                                generarToken()
                            ),
                        ]

                    )

                ).rejects.toMatchObject({

                    code: '23505',

                    constraint:
                        'uq_recuperacion_token_pendiente',

                });


                expect(

                    await consultarTokensPendientes(
                        usuario.id_usuario
                    )

                ).toHaveLength(1);

            }
        );


        // ==============================================
        // PR-14 - RESTABLECIMIENTO CORRECTO
        // ==============================================

        test(
            'PR-14: actualiza realmente la contraseña mediante bcrypt',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                const resultado =
                    await service.restablecerPassword(

                        solicitud.envio.token,

                        PASSWORD_NUEVA

                    );


                expect(resultado.message)

                    .toBe(
                        'Contraseña actualizada correctamente'
                    );


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                expect(

                    await bcrypt.compare(
                        PASSWORD_NUEVA,
                        hash
                    )

                ).toBe(true);


                expect(

                    await bcrypt.compare(
                        PASSWORD_ORIGINAL,
                        hash
                    )

                ).toBe(false);


                const [token] =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(token.usado_en)
                    .not.toBeNull();

                expect(token.invalidado_en)
                    .toBeNull();

            }
        );


        // ==============================================
        // PR-15 - REUTILIZACION
        // ==============================================

        test(
            'PR-15: impide reutilizar un token consumido',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                await service.restablecerPassword(

                    solicitud.envio.token,

                    PASSWORD_NUEVA

                );


                await expect(

                    service.restablecerPassword(

                        solicitud.envio.token,

                        PASSWORD_ALTERNATIVA

                    )

                ).rejects.toMatchObject({

                    status: 400,

                });


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                expect(

                    await bcrypt.compare(
                        PASSWORD_NUEVA,
                        hash
                    )

                ).toBe(true);

            }
        );


        // ==============================================
        // PR-16 - TOKEN EXPIRADO
        // ==============================================

        test(
            'PR-16: rechaza un token expirado',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                await expirarToken(

                    solicitud.envio.idToken,

                    usuario.id_usuario

                );


                await expect(

                    service.restablecerPassword(

                        solicitud.envio.token,

                        PASSWORD_NUEVA

                    )

                ).rejects.toMatchObject({

                    status: 400,

                });


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                expect(

                    await bcrypt.compare(
                        PASSWORD_ORIGINAL,
                        hash
                    )

                ).toBe(true);

            }
        );


        // ==============================================
        // PR-17 - TOKEN INVALIDADO
        // ==============================================

        test(
            'PR-17: rechaza un enlace reemplazado por otro',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primero =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(
                    usuario.email
                );


                const segundo =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await expect(

                    service.restablecerPassword(

                        primero.envio.token,

                        PASSWORD_NUEVA

                    )

                ).rejects.toMatchObject({

                    status: 400,

                });


                await expect(

                    service.restablecerPassword(

                        segundo.envio.token,

                        PASSWORD_NUEVA

                    )

                ).resolves.toMatchObject({

                    message:
                        'Contraseña actualizada correctamente',

                });

            }
        );


        // ==============================================
        // PR-18 - TOKEN INEXISTENTE
        // ==============================================

        test(
            'PR-18: rechaza un token inexistente',
            async () => {

                await expect(

                    service.restablecerPassword(

                        generarToken(),

                        PASSWORD_NUEVA

                    )

                ).rejects.toMatchObject({

                    status: 400,

                });

            }
        );


        // ==============================================
        // PR-19 - RESTABLECIMIENTO CONCURRENTE
        // ==============================================

        test(
            'PR-19: solamente un restablecimiento simultáneo resulta exitoso',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                const resultados =
                    await Promise.allSettled([

                        service.restablecerPassword(

                            solicitud.envio.token,

                            PASSWORD_NUEVA

                        ),

                        service.restablecerPassword(

                            solicitud.envio.token,

                            PASSWORD_ALTERNATIVA

                        ),

                    ]);


                expect(

                    resultados.filter(

                        resultado =>

                            resultado.status === 'fulfilled'

                    )

                ).toHaveLength(1);


                const rechazados =
                    resultados.filter(

                        resultado =>

                            resultado.status === 'rejected'

                    );


                expect(rechazados)
                    .toHaveLength(1);

                expect(rechazados[0].reason.status)
                    .toBe(400);


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                const passwordGanadora =

                    resultados[0].status === 'fulfilled'

                        ? PASSWORD_NUEVA

                        : PASSWORD_ALTERNATIVA;


                expect(

                    await bcrypt.compare(

                        passwordGanadora,

                        hash

                    )

                ).toBe(true);


                expect(

                    await consultarTokensPendientes(
                        usuario.id_usuario
                    )

                ).toHaveLength(0);

            }
        );


        // ==============================================
        // PR-20 - EMISION Y CONSUMO CONCURRENTES
        // ==============================================

        test(
            'PR-20: mantiene consistencia al emitir y consumir tokens simultáneamente',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primera =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(
                    usuario.email
                );


                const resultados =
                    await Promise.allSettled([

                        service.prepararSolicitud(

                            usuario.email,

                            ip

                        ),

                        service.restablecerPassword(

                            primera.envio.token,

                            PASSWORD_NUEVA

                        ),

                    ]);


                expect(resultados[0].status)
                    .toBe('fulfilled');


                expect(resultados[0].value.envio)
                    .not.toBeNull();


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(tokens)
                    .toHaveLength(2);


                const pendientes =
                    await consultarTokensPendientes(
                        usuario.id_usuario
                    );


                expect(pendientes)
                    .toHaveLength(1);


                const tokenAnterior =
                    tokens.find(

                        token =>

                            token.id_token ===
                            primera.envio.idToken

                    );


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                if (
                    resultados[1].status === 'fulfilled'
                ) {

                    expect(tokenAnterior.usado_en)
                        .not.toBeNull();

                    expect(tokenAnterior.invalidado_en)
                        .toBeNull();

                    expect(

                        await bcrypt.compare(
                            PASSWORD_NUEVA,
                            hash
                        )

                    ).toBe(true);

                }

                else {

                    expect(resultados[1].reason.status)
                        .toBe(400);

                    expect(tokenAnterior.invalidado_en)
                        .not.toBeNull();

                    expect(tokenAnterior.usado_en)
                        .toBeNull();

                    expect(

                        await bcrypt.compare(
                            PASSWORD_ORIGINAL,
                            hash
                        )

                    ).toBe(true);

                }

            }
        );


        // ==============================================
        // PR-21 - ROLLBACK DE NUEVA EMISION
        // ==============================================

        test(
            'PR-21: un fallo de persistencia conserva el token anterior',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const anterior =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(
                    usuario.email
                );


                const solicitudesAntes =
                    await consultarSolicitudesCorreo(
                        usuario.email
                    );


                const spy = jest.spyOn(

                    repository,

                    'crearToken'

                ).mockRejectedValueOnce(

                    new Error(
                        'Fallo de persistencia simulado'
                    )

                );


                try {

                    await expect(

                        service.prepararSolicitud(

                            usuario.email,

                            ip

                        )

                    ).rejects.toThrow(

                        'Fallo de persistencia simulado'

                    );

                }

                finally {

                    spy.mockRestore();

                }


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(tokens)
                    .toHaveLength(1);

                expect(tokens[0].id_token)
                    .toBe(anterior.envio.idToken);

                expect(tokens[0].invalidado_en)
                    .toBeNull();


                const solicitudesDespues =
                    await consultarSolicitudesCorreo(
                        usuario.email
                    );


                expect(solicitudesDespues)
                    .toHaveLength(
                        solicitudesAntes.length
                    );

            }
        );


        // ==============================================
        // PR-22 - ROLLBACK DE RESTABLECIMIENTO
        // ==============================================

        test(
            'PR-22: un fallo al actualizar la contraseña revierte el consumo del token',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                const spy = jest.spyOn(

                    repository,

                    'actualizarPassword'

                ).mockRejectedValueOnce(

                    new Error(
                        'Fallo de actualización simulado'
                    )

                );


                try {

                    await expect(

                        service.restablecerPassword(

                            solicitud.envio.token,

                            PASSWORD_NUEVA

                        )

                    ).rejects.toThrow(

                        'Fallo de actualización simulado'

                    );

                }

                finally {

                    spy.mockRestore();

                }


                const [token] =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                expect(token.usado_en)
                    .toBeNull();

                expect(token.invalidado_en)
                    .toBeNull();


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                expect(

                    await bcrypt.compare(
                        PASSWORD_ORIGINAL,
                        hash
                    )

                ).toBe(true);


                // El token debe continuar siendo utilizable.

                await expect(

                    service.restablecerPassword(

                        solicitud.envio.token,

                        PASSWORD_NUEVA

                    )

                ).resolves.toMatchObject({

                    message:
                        'Contraseña actualizada correctamente',

                });

            }
        );


        // ==============================================
        // PR-23 - INVALIDACION POR ERROR SMTP
        // ==============================================

        test(
            'PR-23: invalida únicamente el token asociado al envío fallido',
            async () => {

                const usuario =
                    await crearUsuario();

                const ip =
                    crearIpTemporal();


                const primera =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                await desplazarSolicitudes(
                    usuario.email
                );


                const segunda =
                    await service.prepararSolicitud(

                        usuario.email,

                        ip

                    );


                // Simular un fallo tardío del primer envío.
                // No debe invalidar el token más reciente.

                await service.invalidarPorErrorEnvio(
                    primera.envio
                );


                const pendientes =
                    await consultarTokensPendientes(
                        usuario.id_usuario
                    );


                expect(pendientes)
                    .toHaveLength(1);

                expect(pendientes[0].id_token)
                    .toBe(segunda.envio.idToken);


                // Simular el fallo del envío actual.

                await service.invalidarPorErrorEnvio(
                    segunda.envio
                );


                const tokens =
                    await consultarTokens(
                        usuario.id_usuario
                    );


                const primero =
                    tokens.find(

                        token =>

                            token.id_token ===
                            primera.envio.idToken

                    );


                const segundo =
                    tokens.find(

                        token =>

                            token.id_token ===
                            segunda.envio.idToken

                    );


                expect(primero.motivo_invalidacion)
                    .toBe('NUEVA_SOLICITUD');

                expect(segundo.motivo_invalidacion)
                    .toBe('ERROR_ENVIO');

                expect(segundo.invalidado_en)
                    .not.toBeNull();


                expect(

                    await consultarTokensPendientes(
                        usuario.id_usuario
                    )

                ).toHaveLength(0);

            }
        );


        // ==============================================
        // PR-24 - LIMPIEZA Y RETENCION
        // ==============================================

        test(
            'PR-24: elimina solicitudes antiguas y conserva las recientes',
            async () => {

                const correoAntiguo =
                    crearCorreoTemporal();

                const correoReciente =
                    crearCorreoTemporal();

                const ip =
                    crearIpTemporal();


                // Ejecutar la limpieza real dentro
                // de una transacción que se revierte.

                const client =
                    await pool.connect();


                try {

                    await client.query('BEGIN');


                    await client.query(

                        `
                        INSERT INTO
                            public.solicitud_recuperacion_contrasena
                        (
                            identificador_correo,

                            identificador_ip,

                            creado_en
                        )

                        VALUES

                        (

                            $1,

                            $3,

                            clock_timestamp()
                                - INTERVAL '25 hours'

                        ),

                        (

                            $2,

                            $3,

                            clock_timestamp()

                        )
                        `,

                        [

                            identificarCorreo(
                                correoAntiguo
                            ),

                            identificarCorreo(
                                correoReciente
                            ),

                            identificarIp(ip),

                        ]

                    );


                    // Redirigir exclusivamente esta consulta
                    // al cliente transaccional para no
                    // eliminar registros ajenos definitivamente.

                    const spy = jest.spyOn(

                        pool,

                        'query'

                    ).mockImplementationOnce(

                        (...args) =>
                            client.query(...args)

                    );


                    try {

                        const eliminadas =
                            await service
                                .limpiarSolicitudesAntiguas();


                        expect(eliminadas)
                            .toBeGreaterThanOrEqual(1);

                    }

                    finally {

                        spy.mockRestore();

                    }


                    const resultado =
                        await client.query(

                            `
                            SELECT identificador_correo

                            FROM
                                public.solicitud_recuperacion_contrasena

                            WHERE identificador_correo
                                = ANY($1::text[])
                            `,

                            [[

                                identificarCorreo(
                                    correoAntiguo
                                ),

                                identificarCorreo(
                                    correoReciente
                                ),

                            ]]

                        );


                    expect(resultado.rows)
                        .toHaveLength(1);


                    expect(
                        resultado.rows[0]
                            .identificador_correo
                    ).toBe(

                        identificarCorreo(
                            correoReciente
                        )

                    );

                }

                finally {

                    // Revierte también cualquier eliminación
                    // de registros antiguos preexistentes.

                    try {

                        await client.query('ROLLBACK');

                    }

                    finally {

                        client.release();

                    }

                }

            }
        );


        // ==============================================
        // PR-25 - CUENTA BLOQUEADA DESPUES DE LA EMISION
        // ==============================================

        test(
            'PR-25: rechaza el restablecimiento si la cuenta fue bloqueada posteriormente',
            async () => {

                const usuario =
                    await crearUsuario();


                const solicitud =
                    await service.prepararSolicitud(

                        usuario.email,

                        crearIpTemporal()

                    );


                await pool.query(

                    `
                    UPDATE public.usuario

                    SET estado_cuenta = 'BLOQUEADA'

                    WHERE id_usuario = $1
                    `,

                    [usuario.id_usuario]

                );


                await expect(

                    service.restablecerPassword(

                        solicitud.envio.token,

                        PASSWORD_NUEVA

                    )

                ).rejects.toMatchObject({

                    status: 400,

                });


                const hash =
                    await consultarPasswordHash(
                        usuario.id_usuario
                    );


                expect(

                    await bcrypt.compare(

                        PASSWORD_ORIGINAL,

                        hash

                    )

                ).toBe(true);

            }
        );
        test(
    'PR-26: los intentos rechazados no consumen la cuota por correo',
    async () => {

        const usuario =
            await crearUsuario();

        const ip =
            crearIpTemporal();


        const primera =
            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        expect(primera.envio)
            .not.toBeNull();


        for (let n = 0; n < 4; n++) {

            const resultado =
                await service.prepararSolicitud(

                    usuario.email,

                    ip

                );


            expect(resultado.estado)
                .toBe('LIMITADA');

        }


        const solicitudes =
            await consultarSolicitudesCorreo(
                usuario.email
            );


        expect(solicitudes)
            .toHaveLength(5);


        expect(

            solicitudes.filter(

                solicitud =>
                    solicitud.resultado === 'ADMITIDA'

            )

        ).toHaveLength(1);


        expect(

            solicitudes.filter(

                solicitud =>

                    solicitud.resultado ===
                    'LIMITADA_INTERVALO'

            )

        ).toHaveLength(4);


        await desplazarSolicitudes(

            usuario.email,

            config.cooldownSeconds + 5

        );


        const siguiente =
            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        expect(siguiente.envio)
            .not.toBeNull();

    }
);
test(
    'PR-27: los intentos rechazados no reinician el intervalo mínimo',
    async () => {

        const usuario =
            await crearUsuario();

        const ip =
            crearIpTemporal();


        await service.prepararSolicitud(

            usuario.email,

            ip

        );


        const limitada =
            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        expect(limitada.estado)
            .toBe('LIMITADA');


        // Simular que transcurrió el intervalo
        // únicamente para la solicitud admitida.

        await pool.query(

            `
            UPDATE public.solicitud_recuperacion_contrasena

            SET creado_en =

                clock_timestamp()

                - ($2::integer * INTERVAL '1 second')

            WHERE identificador_correo = $1

              AND resultado = 'ADMITIDA'
            `,

            [

                identificarCorreo(usuario.email),

                config.cooldownSeconds + 5,

            ]

        );


        const nueva =
            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        expect(nueva.estado)
            .toBe('PROCESADA');


        expect(nueva.envio)
            .not.toBeNull();

    }
);
test(
    'PR-28: las direcciones IPv6 del mismo prefijo comparten el límite',
    async () => {

        const ipBase =
            crearIpTemporal();


        const prefijo =
            ipBase.slice(0, -1);


        for (

            let n = 1;

            n <= config.maxIpRequests;

            n++

        ) {

            const ip =

                `${prefijo}${n.toString(16)}`;


            const resultado =
                await service.prepararSolicitud(

                    crearCorreoTemporal(),

                    ip

                );


            expect(resultado.estado)
                .toBe('PROCESADA');

        }


        const resultado =
            await service.prepararSolicitud(

                crearCorreoTemporal(),

                `${prefijo}ff`

            );


        expect(resultado.estado)
            .toBe('LIMITE_IP');


        const solicitudes =
            await consultarSolicitudesIp(
                ipBase
            );


        expect(solicitudes)

            .toHaveLength(
                config.maxIpRequests
            );

    }
);

test(

    'PR-29: validar un enlace vigente no consume ni modifica el token',

    async () => {

        const usuario = await crearUsuario();

        const ip = crearIpTemporal();


        const solicitud =

            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        const tokensAntes =

            await consultarTokens(

                usuario.id_usuario

            );


        const solicitudesAntes =

            await consultarSolicitudesCorreo(

                usuario.email

            );


        const passwordAntes =

            await consultarPasswordHash(

                usuario.id_usuario

            );


        for (let n = 0; n < 3; n++) {

            await expect(

                service.validarEnlaceRecuperacion(

                    solicitud.envio.token

                )

            ).resolves.toBe(true);

        }


        expect(

            await consultarTokens(usuario.id_usuario)

        ).toEqual(tokensAntes);


        expect(

            await consultarSolicitudesCorreo(usuario.email)

        ).toEqual(solicitudesAntes);


        expect(

            await consultarPasswordHash(usuario.id_usuario)

        ).toBe(passwordAntes);

    }

);
test(

    'PR-30: rechaza la validación de un token inexistente',

    async () => {

        await expect(

            service.validarEnlaceRecuperacion(

                generarToken()

            )

        ).resolves.toBe(false);

    }

);
test(

    'PR-31: reconoce que un enlace ha expirado',

    async () => {

        const usuario = await crearUsuario();


        const solicitud =

            await service.prepararSolicitud(

                usuario.email,

                crearIpTemporal()

            );


        await expect(

            service.validarEnlaceRecuperacion(

                solicitud.envio.token

            )

        ).resolves.toBe(true);


        await expirarToken(

            solicitud.envio.idToken,

            usuario.id_usuario

        );


        await expect(

            service.validarEnlaceRecuperacion(

                solicitud.envio.token

            )

        ).resolves.toBe(false);

    }

);
test(
    'PR-32: permite restablecer después de validar e impide validar nuevamente un token utilizado',
    async () => {

        const usuario = await crearUsuario();

        const solicitud = await service.prepararSolicitud(
            usuario.email,
            crearIpTemporal()
        );

        const token = solicitud.envio.token;

        await expect(
            service.validarEnlaceRecuperacion(token)
        ).resolves.toBe(true);

        await service.restablecerPassword(
            token,
            PASSWORD_NUEVA
        );

        await expect(
            service.validarEnlaceRecuperacion(token)
        ).resolves.toBe(false);

        const hash = await consultarPasswordHash(
            usuario.id_usuario
        );

        expect(
            await bcrypt.compare(PASSWORD_NUEVA, hash)
        ).toBe(true);

    }
);

test(

    'PR-33: rechaza un enlace reemplazado después de haber sido validado',

    async () => {

        const usuario = await crearUsuario();

        const ip = crearIpTemporal();


        const anterior =

            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        await expect(

            service.validarEnlaceRecuperacion(

                anterior.envio.token

            )

        ).resolves.toBe(true);


        await desplazarSolicitudes(

            usuario.email,

            config.cooldownSeconds + 5

        );


        const nuevo =

            await service.prepararSolicitud(

                usuario.email,

                ip

            );


        await expect(

            service.validarEnlaceRecuperacion(

                anterior.envio.token

            )

        ).resolves.toBe(false);


        await expect(

            service.validarEnlaceRecuperacion(

                nuevo.envio.token

            )

        ).resolves.toBe(true);


        await expect(

            service.restablecerPassword(

                anterior.envio.token,

                PASSWORD_NUEVA

            )

        ).rejects.toMatchObject({

            status: 400,

        });

    }

);
test(

    'PR-34: rechaza enlaces invalidados por errores de envío',

    async () => {

        const usuario = await crearUsuario();


        const solicitud =

            await service.prepararSolicitud(

                usuario.email,

                crearIpTemporal()

            );


        await service.invalidarPorErrorEnvio(

            solicitud.envio

        );


        await expect(

            service.validarEnlaceRecuperacion(

                solicitud.envio.token

            )

        ).resolves.toBe(false);

    }

);
test(

    'PR-35: rechaza enlaces asociados a cuentas bloqueadas posteriormente',

    async () => {

        const usuario = await crearUsuario();


        const solicitud =

            await service.prepararSolicitud(

                usuario.email,

                crearIpTemporal()

            );


        await expect(

            service.validarEnlaceRecuperacion(

                solicitud.envio.token

            )

        ).resolves.toBe(true);


        await pool.query(

            `
            UPDATE public.usuario

            SET estado_cuenta = 'BLOQUEADA'

            WHERE id_usuario = $1
            `,

            [usuario.id_usuario]

        );


        await expect(

            service.validarEnlaceRecuperacion(

                solicitud.envio.token

            )

        ).resolves.toBe(false);

    }

);
test(

    'PR-36: permite validaciones concurrentes sin consumir el enlace',

    async () => {

        const usuario = await crearUsuario();


        const solicitud =

            await service.prepararSolicitud(

                usuario.email,

                crearIpTemporal()

            );


        const tokensAntes =

            await consultarTokens(

                usuario.id_usuario

            );


        const resultados = await Promise.all(

            Array.from(

                { length: 5 },

                () => service.validarEnlaceRecuperacion(

                    solicitud.envio.token

                )

            )

        );


        expect(resultados).toEqual([

            true,

            true,

            true,

            true,

            true,

        ]);


        expect(

            await consultarTokens(usuario.id_usuario)

        ).toEqual(tokensAntes);

    }

);
    }

);
const crypto = require('node:crypto');
const bcrypt = require('bcrypt');

const pool = require('../src/config/db');

const sessionService =
    require('../src/services/sessionService');

const sessionRepository =
    require('../src/repositories/sessionRepository');

const recoveryService =
    require('../src/services/passwordRecoveryService');

const recoveryRepository =
    require('../src/repositories/passwordRecoveryRepository');

const adminService =
    require('../src/services/adminService');

const {
    generarToken,
    hashearToken
} = require('../src/utils/passwordRecovery');

const {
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
// CONSTANTES
// ======================================================

const PASSWORD_ORIGINAL = 'PasswordOriginal123';
const PASSWORD_NUEVA = 'PasswordNueva456';


// ======================================================
// PRUEBAS REALES DE SEGURIDAD
// ======================================================

describeReal('Seguridad de sesiones - PostgreSQL real', () => {

    jest.setTimeout(30000);

    let idUsuario;
    let passwordHash;
    let secretoOriginal;
    let baseVerificada = false;


    // ==================================================
    // PREPARAR ENTORNO
    // ==================================================

    beforeAll(async () => {

        const resultado = await pool.query(
            'SELECT current_database() AS base'
        );

        if (resultado.rows[0].base !== 'codigo_pfc_test') {
            throw new Error(
                'Las pruebas solamente pueden ejecutarse en codigo_pfc_test'
            );
        }

        baseVerificada = true;

        secretoOriginal = process.env.JWT_SECRET;

        process.env.JWT_SECRET =
            crypto.randomBytes(64).toString('hex');

        passwordHash = await bcrypt.hash(
            PASSWORD_ORIGINAL,
            10
        );

    });


    // ==================================================
    // CREAR UN USUARIO INDEPENDIENTE POR PRUEBA
    // ==================================================

    beforeEach(async () => {

        if (!baseVerificada) {
            throw new Error('Base de pruebas no verificada');
        }

        const email =
            `seguridad-sesiones-${crypto.randomUUID()}@example.test`;

        const resultado = await pool.query(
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

        idUsuario = resultado.rows[0].id_usuario;

    });


    // ==================================================
    // LIMPIEZA DE DATOS TEMPORALES
    // ==================================================

    afterEach(async () => {

        jest.restoreAllMocks();

        if (!baseVerificada || !idUsuario) {
            return;
        }

        await sessionRepository.ejecutarTransaccion(
            async client => {

                await client.query(
                    `
                    DELETE FROM public.token_recuperacion_contrasena
                    WHERE id_usuario = $1
                    `,
                    [idUsuario]
                );

                await client.query(
                    `
                    DELETE FROM public.usuario
                    WHERE id_usuario = $1
                    `,
                    [idUsuario]
                );

            }
        );

        idUsuario = null;

    });


    afterAll(async () => {

        if (baseVerificada) {

            if (secretoOriginal === undefined) {
                delete process.env.JWT_SECRET;
            } else {
                process.env.JWT_SECRET = secretoOriginal;
            }

        }

        await pool.end();

    });


    // ==================================================
    // FUNCIONES AUXILIARES
    // ==================================================

    async function crearSesion(
        dispositivo = 'Jest - Seguridad',
        hash = passwordHash
    ) {

        return sessionService.crearSesionAutenticada({

            idUsuario,

            passwordHashAutenticado: hash,

            dispositivo

        });

    }


    async function crearDosSesiones() {

        const primera = await crearSesion('Android - Jest');

        const segunda = await crearSesion('Web - Jest');

        return [primera, segunda];

    }


    async function obtenerUsuario() {

        const resultado = await pool.query(
            `
            SELECT *
            FROM public.usuario
            WHERE id_usuario = $1
            `,
            [idUsuario]
        );

        return resultado.rows[0];

    }


    async function obtenerSesiones() {

        const resultado = await pool.query(
            `
            SELECT *
            FROM public.sesion_usuario
            WHERE id_usuario = $1
            ORDER BY creado_en
            `,
            [idUsuario]
        );

        return resultado.rows;

    }


    async function obtenerRefreshTokens() {

        const resultado = await pool.query(
            `
            SELECT rt.*
            FROM public.refresh_token rt

            INNER JOIN public.sesion_usuario s
                ON s.id_sesion = rt.id_sesion

            WHERE s.id_usuario = $1
            `,
            [idUsuario]
        );

        return resultado.rows;

    }


    async function crearTokenRecuperacion() {

        const token = generarToken();

        await recoveryRepository.ejecutarTransaccion(
            async client => {

                await recoveryRepository.bloquearUsuarioPorId(
                    client,
                    idUsuario
                );

                await recoveryRepository.crearToken(
                    client,
                    idUsuario,
                    hashearToken(token),
                    15
                );

            }
        );

        return token;

    }


    async function comprobarRevocacion(motivo, cantidadMinima = 2) {

        const sesiones = await obtenerSesiones();

        const tokens = await obtenerRefreshTokens();

        expect(sesiones.length)
            .toBeGreaterThanOrEqual(cantidadMinima);

        expect(tokens.length)
            .toBeGreaterThanOrEqual(cantidadMinima);

        expect(
            sesiones.every(
                sesion =>
                    sesion.revocado_en !== null &&
                    sesion.motivo_revocacion === motivo
            )
        ).toBe(true);

        expect(
            tokens.every(
                token => token.revocado_en !== null
            )
        ).toBe(true);

    }


    async function comprobarAccessTokenRevocado(token) {

        // El JWT puede seguir siendo criptograficamente valido,
        // pero su sesion ya no debe permitir autenticacion.

        const decoded = verificarAccessToken(token);

        const estado =
            await sessionRepository.consultarEstadoAutenticacion(
                decoded.id,
                decoded.sid
            );

        expect(estado.sesion_vigente).toBe(false);

    }


    // ==================================================
    // SEG-SES-01
    // ==================================================

    test('bloquea una cuenta con multiples sesiones activas', async () => {

        await crearDosSesiones();

        const resultado = await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        expect(resultado.estado_cuenta).toBe('BLOQUEADA');

        const usuario = await obtenerUsuario();

        expect(usuario.estado_cuenta).toBe('BLOQUEADA');

        expect(usuario.motivo_bloqueo)
            .toBe('Bloqueo de prueba');

        await comprobarRevocacion('CUENTA_BLOQUEADA');

    });


    // ==================================================
    // SEG-SES-02
    // ==================================================

    test('revoca todos los Refresh Tokens incluidos los utilizados', async () => {

        const [primera] = await crearDosSesiones();

        await sessionService.renovarSesion(
            primera.refreshToken
        );

        await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        const tokens = await obtenerRefreshTokens();

        expect(tokens).toHaveLength(3);

        expect(
            tokens.some(
                token => token.utilizado_en !== null
            )
        ).toBe(true);

        expect(
            tokens.every(
                token => token.revocado_en !== null
            )
        ).toBe(true);

    });


    // ==================================================
    // SEG-SES-03
    // ==================================================

    test('invalida las sesiones asociadas a los Access Tokens anteriores', async () => {

        const sesiones = await crearDosSesiones();

        await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        for (const sesion of sesiones) {

            await comprobarAccessTokenRevocado(
                sesion.token
            );

        }

    });


    // ==================================================
    // SEG-SES-04
    // ==================================================

    test('impide renovar las sesiones de una cuenta bloqueada', async () => {

        const sesiones = await crearDosSesiones();

        await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        for (const sesion of sesiones) {

            await expect(
                sessionService.renovarSesion(
                    sesion.refreshToken
                )
            ).rejects.toMatchObject({
                codigo: 'CUENTA_BLOQUEADA',
                statusCode: 403
            });

        }

    });


    // ==================================================
    // SEG-SES-05
    // ==================================================

    test('rehabilitar la cuenta no recupera las sesiones anteriores', async () => {

        const sesiones = await crearDosSesiones();

        await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        await adminService.rehabilitarUsuario(
            idUsuario
        );

        const usuario = await obtenerUsuario();

        expect(usuario.estado_cuenta).toBe('ACTIVA');

        expect(usuario.motivo_bloqueo).toBeNull();

        await comprobarRevocacion('CUENTA_BLOQUEADA');

        for (const sesion of sesiones) {

            await comprobarAccessTokenRevocado(
                sesion.token
            );

            await expect(
                sessionService.renovarSesion(
                    sesion.refreshToken
                )
            ).rejects.toMatchObject({
                codigo: 'SESION_REVOCADA'
            });

        }

    });


    // ==================================================
    // SEG-SES-06
    // ==================================================

    test('permite una nueva sesion despues de rehabilitar al usuario', async () => {

        const inicial = await crearSesion();

        await adminService.bloquearUsuario(
            idUsuario,
            'Bloqueo de prueba'
        );

        await adminService.rehabilitarUsuario(
            idUsuario
        );

        const nueva = await crearSesion();

        expect(nueva.sesion.id)
            .not.toBe(inicial.sesion.id);

        const estado =
            await sessionRepository.consultarEstadoAutenticacion(
                idUsuario,
                nueva.sesion.id
            );

        expect(estado.sesion_vigente).toBe(true);

        await comprobarAccessTokenRevocado(
            inicial.token
        );

    });


    // ==================================================
    // SEG-SES-07
    // ==================================================

    test('restablecer la contraseña revoca todas las sesiones', async () => {

        await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        const resultado =
            await recoveryService.restablecerPassword(
                token,
                PASSWORD_NUEVA
            );

        expect(resultado.message)
            .toBe('Contraseña actualizada correctamente');

        const usuario = await obtenerUsuario();

        expect(
            await bcrypt.compare(
                PASSWORD_NUEVA,
                usuario.password_hash
            )
        ).toBe(true);

        expect(
            await bcrypt.compare(
                PASSWORD_ORIGINAL,
                usuario.password_hash
            )
        ).toBe(false);

        await comprobarRevocacion(
            'RECUPERACION_PASSWORD'
        );

    });


    // ==================================================
    // SEG-SES-08
    // ==================================================

    test('restablecer la contraseña revoca todos los Refresh Tokens', async () => {

        const [primera] = await crearDosSesiones();

        await sessionService.renovarSesion(
            primera.refreshToken
        );

        const token = await crearTokenRecuperacion();

        await recoveryService.restablecerPassword(
            token,
            PASSWORD_NUEVA
        );

        const tokens = await obtenerRefreshTokens();

        expect(tokens).toHaveLength(3);

        expect(
            tokens.every(
                token => token.revocado_en !== null
            )
        ).toBe(true);

    });


    // ==================================================
    // SEG-SES-09
    // ==================================================

    test('los Access Tokens anteriores pierden acceso despues de recuperar la contraseña', async () => {

        const sesiones = await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        await recoveryService.restablecerPassword(
            token,
            PASSWORD_NUEVA
        );

        for (const sesion of sesiones) {

            await comprobarAccessTokenRevocado(
                sesion.token
            );

        }

    });


    // ==================================================
    // SEG-SES-10
    // ==================================================

    test('impide renovar sesiones anteriores al cambio de contraseña', async () => {

        const sesiones = await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        await recoveryService.restablecerPassword(
            token,
            PASSWORD_NUEVA
        );

        for (const sesion of sesiones) {

            await expect(
                sessionService.renovarSesion(
                    sesion.refreshToken
                )
            ).rejects.toMatchObject({
                codigo: 'SESION_REVOCADA'
            });

        }

    });


    // ==================================================
    // SEG-SES-11
    // ==================================================

    test('consultar un enlace de recuperacion no revoca sesiones', async () => {

        const sesiones = await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        const valido =
            await recoveryService.validarEnlaceRecuperacion(
                token
            );

        expect(valido).toBe(true);

        const registros = await obtenerSesiones();

        expect(registros).toHaveLength(2);

        expect(
            registros.every(
                sesion => sesion.revocado_en === null
            )
        ).toBe(true);

        for (const sesion of sesiones) {

            const estado =
                await sessionRepository.consultarEstadoAutenticacion(
                    idUsuario,
                    sesion.sesion.id
                );

            expect(estado.sesion_vigente).toBe(true);

        }

    });


    // ==================================================
    // SEG-SES-12
    // ==================================================

    test('un fallo posterior a la revocacion revierte contraseña sesiones y token de recuperacion', async () => {

        const sesiones = await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        // Forzar un fallo despues de actualizar la contraseña
        // y revocar las sesiones dentro de la transaccion real.

        jest.spyOn(
            recoveryRepository,
            'invalidarTokensPendientes'
        ).mockRejectedValueOnce(
            new Error('Fallo simulado posterior a la revocacion')
        );

        await expect(
            recoveryService.restablecerPassword(
                token,
                PASSWORD_NUEVA
            )
        ).rejects.toThrow(
            'Fallo simulado posterior a la revocacion'
        );

        const usuario = await obtenerUsuario();

        expect(usuario.password_hash).toBe(passwordHash);

        const registros = await obtenerSesiones();

        expect(
            registros.every(
                sesion => sesion.revocado_en === null
            )
        ).toBe(true);

        const tokens = await obtenerRefreshTokens();

        expect(
            tokens.every(
                token => token.revocado_en === null
            )
        ).toBe(true);

        const enlaceValido =
            await recoveryService.validarEnlaceRecuperacion(
                token
            );

        expect(enlaceValido).toBe(true);

        for (const sesion of sesiones) {

            const estado =
                await sessionRepository.consultarEstadoAutenticacion(
                    idUsuario,
                    sesion.sesion.id
                );

            expect(estado.sesion_vigente).toBe(true);

        }

    });


    // ==================================================
    // SEG-SES-13
    // ==================================================

    test('la concurrencia entre bloqueo y renovacion no deja sesiones activas', async () => {

        const [primera] = await crearDosSesiones();

        const resultados = await Promise.allSettled([

            sessionService.renovarSesion(
                primera.refreshToken
            ),

            adminService.bloquearUsuario(
                idUsuario,
                'Bloqueo concurrente'
            )

        ]);

        expect(resultados[1].status)
            .toBe('fulfilled');

        if (resultados[0].status === 'rejected') {

            expect(resultados[0].reason.codigo)
                .toBe('CUENTA_BLOQUEADA');

        }

        const usuario = await obtenerUsuario();

        expect(usuario.estado_cuenta)
            .toBe('BLOQUEADA');

        await comprobarRevocacion(
            'CUENTA_BLOQUEADA'
        );

        if (resultados[0].status === 'fulfilled') {

            await comprobarAccessTokenRevocado(
                resultados[0].value.token
            );

        }

    });


    // ==================================================
    // SEG-SES-14
    // ==================================================

    test('la concurrencia entre recuperacion y renovacion no deja sesiones activas', async () => {

        const [primera] = await crearDosSesiones();

        const token = await crearTokenRecuperacion();

        const resultados = await Promise.allSettled([

            sessionService.renovarSesion(
                primera.refreshToken
            ),

            recoveryService.restablecerPassword(
                token,
                PASSWORD_NUEVA
            )

        ]);

        expect(resultados[1].status)
            .toBe('fulfilled');

        if (resultados[0].status === 'rejected') {

            expect(resultados[0].reason.codigo)
                .toBe('SESION_REVOCADA');

        }

        await comprobarRevocacion(
            'RECUPERACION_PASSWORD'
        );

        const usuario = await obtenerUsuario();

        expect(
            await bcrypt.compare(
                PASSWORD_NUEVA,
                usuario.password_hash
            )
        ).toBe(true);

        if (resultados[0].status === 'fulfilled') {

            await comprobarAccessTokenRevocado(
                resultados[0].value.token
            );

        }

    });

});
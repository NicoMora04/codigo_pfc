const bcrypt = require('bcrypt');

const config =
    require('../config/passwordRecovery');

const repository =
    require('../repositories/passwordRecoveryRepository');

const {

    PASSWORD_POLICY_ERROR,

    validarPasswordNueva,

} = require('../utils/passwordPolicy');

const {

    normalizarCorreo,

    normalizarIp,

    identificarCorreo,

    identificarIp,

    generarToken,

    hashearToken,

    validarToken,

} = require('../utils/passwordRecovery');


// ======================================================
// SERVICIO DE RECUPERACION DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================


const GENERIC_MESSAGE =

    'Si existe una cuenta asociada al correo, recibirás las instrucciones para recuperar el acceso.';


// ======================================================
// ERROR CONTROLADO DEL SERVICIO
// ======================================================

function crearError(
    status,
    mensaje
) {

    const error = new Error(mensaje);

    error.status = status;

    return error;

}


// ======================================================
// 1. PREPARAR SOLICITUD DE RECUPERACION
// ======================================================

async function prepararSolicitud(
    email,
    ip
) {

    const correoNormalizado =
        normalizarCorreo(email);


    if (!correoNormalizado) {

        throw crearError(

            400,

            'Ingresá un correo electrónico válido.'

        );

    }


    const ipNormalizada =
        normalizarIp(ip);


    if (!ipNormalizada) {

        throw crearError(

            503,

            'No se pudo procesar la solicitud.'

        );

    }


    const identificadorCorreo =
        identificarCorreo(correoNormalizado);

    const identificadorIp =
        identificarIp(ipNormalizada);


    // ==================================================
    // CONTROL TRANSACCIONAL DE LIMITES Y TOKEN
    // ==================================================

    return repository.ejecutarTransaccion(

        async client => {

            await repository.bloquearIdentificadores(

                client,

                identificadorCorreo,

                identificadorIp

            );


            // ==========================================
            // LIMITE POR IP
            // ==========================================

            const solicitudesIp =
                await repository.consultarSolicitudesIp(

                    client,

                    identificadorIp,

                    config.windowMinutes

                );


            if (
                solicitudesIp.cantidad >=
                config.maxIpRequests
            ) {

                return {

                    estado: 'LIMITE_IP',

                    envio: null,

                };

            }


           // ==========================================
// LIMITE POR CORREO
// ==========================================

const solicitudesCorreo =
    await repository.consultarSolicitudesCorreo(

        client,

        identificadorCorreo,

        config.windowMinutes,

        config.cooldownSeconds

    );


const limiteCorreoAlcanzado =

    solicitudesCorreo.cantidad >=
    config.maxEmailRequests;


const dentroDelIntervalo =

    solicitudesCorreo.dentro_del_intervalo === true;


// ==========================================
// DETERMINAR RESULTADO DE LA SOLICITUD
// ==========================================

let resultadoSolicitud = 'ADMITIDA';


if (limiteCorreoAlcanzado) {

    resultadoSolicitud =
        'LIMITADA_CORREO';

}

else if (dentroDelIntervalo) {

    resultadoSolicitud =
        'LIMITADA_INTERVALO';

}


// ==========================================
// REGISTRAR INTENTO
//
// Todos los intentos admitidos por IP
// cuentan para su limite general.
//
// Solamente las solicitudes ADMITIDAS
// cuentan para el limite por correo.
// ==========================================

await repository.registrarSolicitud(

    client,

    identificadorCorreo,

    identificadorIp,

    resultadoSolicitud

);


// ==========================================
// SOLICITUD LIMITADA
// ==========================================

if (resultadoSolicitud !== 'ADMITIDA') {

    return {

        estado: 'LIMITADA',

        envio: null,

    };

}


            // ==========================================
            // BUSCAR USUARIO
            // ==========================================

            const usuario =
                await repository.bloquearUsuarioPorCorreo(

                    client,

                    correoNormalizado

                );


            if (
                !usuario ||
                usuario.estado_cuenta !== 'ACTIVA'
            ) {

                return {

                    estado: 'PROCESADA',

                    envio: null,

                };

            }


            // ==========================================
            // GENERAR NUEVO TOKEN
            // ==========================================

            const token = generarToken();

            const tokenHash =
                hashearToken(token);


            // ==========================================
            // INVALIDAR TOKENS ANTERIORES
            // ==========================================

            await repository.invalidarTokensPendientes(

                client,

                usuario.id_usuario,

                'NUEVA_SOLICITUD'

            );


            // ==========================================
            // PERSISTIR NUEVO TOKEN
            // ==========================================

            const tokenCreado =
                await repository.crearToken(

                    client,

                    usuario.id_usuario,

                    tokenHash,

                    config.tokenMinutes

                );


            return {

                estado: 'PROCESADA',

                envio: {

                    idToken: tokenCreado.id_token,

                    idUsuario: usuario.id_usuario,

                    email: usuario.email,

                    token,

                    expiraEn: tokenCreado.expira_en,

                },

            };

        }

    );

}


// ======================================================
// 2. INVALIDAR TOKEN POR ERROR DE ENVIO
// ======================================================

async function invalidarPorErrorEnvio(
    envio
) {

    if (
        !envio?.idUsuario ||
        !envio?.idToken
    ) {

        return;

    }


    await repository.ejecutarTransaccion(

        async client => {

            const usuario =
                await repository.bloquearUsuarioPorId(

                    client,

                    envio.idUsuario

                );


            if (!usuario) {

                return;

            }


            await repository.invalidarTokenIndividual(

                client,

                envio.idToken,

                'ERROR_ENVIO'

            );

        }

    );

}


// ======================================================
// 3. LIMPIEZA DE SOLICITUDES
// ======================================================

async function limpiarSolicitudesAntiguas() {

    return repository.limpiarSolicitudesAntiguas(

        config.retentionHours

    );

}


// ======================================================
// 4. RESTABLECER CONTRASENA
// ======================================================

async function restablecerPassword(
    token,
    nuevaPassword
) {

    if (!validarToken(token)) {

        throw crearError(

            400,

            'El enlace de recuperación es inválido o ha expirado.'

        );

    }


  if (!validarPasswordNueva(nuevaPassword)) {

    throw crearError(

        400,

        PASSWORD_POLICY_ERROR

    );

}

    const tokenHash =
        hashearToken(token);


    return repository.ejecutarTransaccion(

        async client => {

            // ==========================================
            // IDENTIFICAR USUARIO
            // ==========================================

            const referencia =
                await repository.buscarUsuarioPorToken(

                    client,

                    tokenHash

                );


            if (!referencia) {

                throw crearError(

                    400,

                    'El enlace de recuperación es inválido o ha expirado.'

                );

            }


            // ==========================================
            // BLOQUEAR PRIMERO EL USUARIO
            // ==========================================

            const usuario =
                await repository.bloquearUsuarioPorId(

                    client,

                    referencia.id_usuario

                );


            if (
                !usuario ||
                usuario.estado_cuenta !== 'ACTIVA'
            ) {

                throw crearError(

                    400,

                    'El enlace de recuperación es inválido o ha expirado.'

                );

            }


            // ==========================================
            // VALIDAR Y BLOQUEAR TOKEN
            // ==========================================

            const tokenVigente =
                await repository.bloquearTokenVigente(

                    client,

                    tokenHash,

                    usuario.id_usuario

                );


            if (!tokenVigente) {

                throw crearError(

                    400,

                    'El enlace de recuperación es inválido o ha expirado.'

                );

            }


            // ==========================================
            // GENERAR HASH DE NUEVA CONTRASENA
            // ==========================================

            const passwordHash =
                await bcrypt.hash(

                    nuevaPassword,

                    10

                );


            // ==========================================
            // MARCAR TOKEN COMO UTILIZADO
            // ==========================================

            const tokensActualizados =
                await repository.marcarTokenUtilizado(

                    client,

                    tokenVigente.id_token

                );


            if (tokensActualizados !== 1) {

                throw crearError(

                    400,

                    'El enlace de recuperación es inválido o ha expirado.'

                );

            }


            // ==========================================
            // ACTUALIZAR CONTRASENA
            // ==========================================

            const usuariosActualizados =
                await repository.actualizarPassword(

                    client,

                    usuario.id_usuario,

                    passwordHash

                );


            if (usuariosActualizados !== 1) {

                throw new Error(
                    'No se pudo actualizar la contraseña'
                );

            }


            // ==========================================
            // INVALIDAR OTROS TOKENS PENDIENTES
            // ==========================================

            await repository.invalidarTokensPendientes(

                client,

                usuario.id_usuario,

                'CONTRASENA_ACTUALIZADA'

            );


            return {

                message:
                    'Contraseña actualizada correctamente',

            };

        }

    );

}

// ======================================================
// 5. VALIDAR ENLACE DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

async function validarEnlaceRecuperacion(token) {

    // Rechazar tokens con formato incorrecto
    // sin realizar consultas a PostgreSQL.

    if (!validarToken(token)) {

        return false;

    }


    // Nunca consultar la base de datos
    // utilizando el token original.

    const tokenHash = hashearToken(token);


    // Consultar vigencia y estado de la cuenta.

    return repository.consultarTokenVigente(

        tokenHash

    );

}


module.exports = {

    GENERIC_MESSAGE,

    prepararSolicitud,

    invalidarPorErrorEnvio,

    limpiarSolicitudesAntiguas,

    restablecerPassword,

    validarEnlaceRecuperacion,

};
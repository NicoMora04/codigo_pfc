const sessionRepository =
    require('../repositories/sessionRepository');

const {

    obtenerConfiguracionSesiones,

    obtenerSecretoJwt

} = require('../config/session');

const {

    esUuidValido,

    esRefreshTokenValido,

    calcularHashRefreshToken,

    crearRefreshToken,

    generarAccessToken

} = require('../utils/sessionTokens');

const {

    SessionError,

    SESSION_ERROR_CODES

} = require('../utils/sessionError');


// ======================================================
// SERVICIO DEL SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. MOTIVOS DE REVOCACION
// ======================================================

const MOTIVOS_REVOCACION = Object.freeze({

    CIERRE_SESION:
        'CIERRE_SESION',

    REUTILIZACION_TOKEN:
        'REUTILIZACION_TOKEN',

    SESION_EXPIRADA:
        'SESION_EXPIRADA',

    REFRESH_TOKEN_EXPIRADO:
        'REFRESH_TOKEN_EXPIRADO',

    RECUPERACION_PASSWORD:
        'RECUPERACION_PASSWORD',

    CAMBIO_PASSWORD:
        'CAMBIO_PASSWORD',

    CUENTA_BLOQUEADA:
        'CUENTA_BLOQUEADA',

    CUENTA_NO_ACTIVA:
        'CUENTA_NO_ACTIVA',

    REVOCACION_ADMINISTRATIVA:
        'REVOCACION_ADMINISTRATIVA'

});


// ======================================================
// 2. NORMALIZAR DESCRIPCION DEL DISPOSITIVO
// ======================================================

function normalizarDispositivo(dispositivo) {

    if (typeof dispositivo !== 'string') {

        return null;

    }

    const normalizado = dispositivo

        .replace(/[\u0000-\u001F\u007F]/g, '')

        .trim()

        .slice(0, 255);

    return normalizado || null;

}


// ======================================================
// 3. VALIDAR ESTADO DEL USUARIO
// ======================================================

function validarEstadoUsuario(usuario) {

    if (!usuario) {

        throw new SessionError(

            SESSION_ERROR_CODES.USUARIO_NO_ENCONTRADO,

            'Usuario no encontrado',

            401

        );

    }


    if (usuario.estado_cuenta === 'BLOQUEADA') {

        throw new SessionError(

            SESSION_ERROR_CODES.CUENTA_BLOQUEADA,

            'Tu cuenta fue bloqueada por la administración de la plataforma.',

            403,

            {

                motivo_bloqueo:

                    usuario.motivo_bloqueo?.trim() ||

                    null

            }

        );

    }


    if (usuario.estado_cuenta !== 'ACTIVA') {

        throw new SessionError(

            SESSION_ERROR_CODES.CUENTA_NO_ACTIVA,

            'La cuenta no se encuentra activa',

            403

        );

    }

}


// ======================================================
// 4. CONSTRUIR RESPUESTA DE SESION
// ======================================================

function construirRespuestaSesion({

    usuario,

    sesion,

    refreshToken

}) {

    const config =
        obtenerConfiguracionSesiones();


    const token = generarAccessToken({

        idUsuario:
            usuario.id_usuario,

        rol:
            usuario.rol,

        idSesion:
            sesion.id_sesion

    });


    return {

        token,

        refreshToken,

        tokenType:
            'Bearer',

        expiresIn:
            config.accessTokenSeconds,

        sesion: {

            id:
                sesion.id_sesion,

            expiraEn:
                sesion.expira_en,

            expiraAbsolutaEn:
                sesion.expira_absoluta_en

        },

        user: {

            id:
                usuario.id_usuario,

            email:
                usuario.email,

            rol:
                usuario.rol

        }

    };

}


// ======================================================
// 5. CREAR SESION AUTENTICADA
//
// La contraseña debe haber sido validada previamente
// por el controlador de Login.
//
// Se vuelve a verificar el hash bajo bloqueo para
// evitar carreras con cambios de contraseña.
// ======================================================

async function crearSesionAutenticada({

    idUsuario,

    passwordHashAutenticado,

    dispositivo = null

}) {

    if (

        !esUuidValido(idUsuario) ||

        typeof passwordHashAutenticado !== 'string' ||

        passwordHashAutenticado.length === 0

    ) {

        throw new SessionError(

            SESSION_ERROR_CODES.CREDENCIALES_INVALIDAS,

            'Credenciales inválidas',

            401

        );

    }


    const config =
        obtenerConfiguracionSesiones();

    // Verificar la configuracion criptografica antes
    // de comenzar operaciones en PostgreSQL.

    obtenerSecretoJwt();


    return sessionRepository.ejecutarTransaccion(

        async client => {

            // 1. Bloquear usuario.

            const usuario =
                await sessionRepository.bloquearUsuario(

                    client,

                    idUsuario

                );


            // 2. Validar que las credenciales no
            // hayan cambiado.

            if (

                !usuario ||

                usuario.password_hash !==
                    passwordHashAutenticado

            ) {

                throw new SessionError(

                    SESSION_ERROR_CODES.CREDENCIALES_INVALIDAS,

                    'Credenciales inválidas',

                    401

                );

            }


            // 3. Verificar estado actual.

            validarEstadoUsuario(usuario);


            // 4. Crear sesion.

            const sesion =
                await sessionRepository.crearSesion(

                    client,

                    {

                        idUsuario,

                        dispositivo:

                            normalizarDispositivo(
                                dispositivo
                            ),

                        idleMilliseconds:
                            config.idleMilliseconds,

                        absoluteMilliseconds:
                            config.absoluteMilliseconds

                    }

                );


            if (!sesion) {

                throw new Error(
                    'No fue posible crear la sesion'
                );

            }


            // 5. Generar Refresh Token aleatorio.

            const nuevoRefresh =
                crearRefreshToken();


            // 6. Almacenar solamente su hash.

            const registroRefresh =
                await sessionRepository.crearRefreshToken(

                    client,

                    {

                        idSesion:
                            sesion.id_sesion,

                        tokenHash:
                            nuevoRefresh.tokenHash,

                        expiraEn:
                            sesion.expira_en

                    }

                );


            if (!registroRefresh) {

                throw new Error(
                    'No fue posible registrar el Refresh Token'
                );

            }


            // 7. Construir los tokens y los datos
            // de respuesta antes del COMMIT.

            return construirRespuestaSesion({

                usuario,

                sesion,

                refreshToken:
                    nuevoRefresh.token

            });

        }

    );

}


// ======================================================
// 6. CONSTRUIR RESULTADO DE RENOVACION RECHAZADA
//
// Se devuelve un resultado en lugar de lanzar
// una excepcion dentro de la transaccion cuando
// necesitamos confirmar una revocacion.
// ======================================================

function resultadoRechazado(

    codigo,

    mensaje,

    statusCode = 401,

    detalles = null

) {

    return {

        ok: false,

        error: new SessionError(

            codigo,

            mensaje,

            statusCode,

            detalles

        )

    };

}


// ======================================================
// 7. RENOVAR SESION
// ======================================================

async function renovarSesion(refreshToken) {

    // 1. Validacion de formato.

    if (!esRefreshTokenValido(refreshToken)) {


        throw new SessionError(

            SESSION_ERROR_CODES.REFRESH_TOKEN_INVALIDO,

            'Token de renovación inválido',

            401

        );

    }


    const config =
        obtenerConfiguracionSesiones();

    obtenerSecretoJwt();


    // 2. Calcular hash del token recibido.

    const tokenHash =
        calcularHashRefreshToken(refreshToken);


    const resultado =
        await sessionRepository.ejecutarTransaccion(

            async client => {

                // ======================================
                // 3. IDENTIFICAR PROPIETARIO
                // ======================================

                const propietario =
                    await sessionRepository
                        .buscarPropietarioPorHash(

                            client,

                            tokenHash

                        );


                if (!propietario) {

  
                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_INVALIDO,

                        'Token de renovación inválido'

                    );

                }
       

                // ======================================
                // 4. BLOQUEAR USUARIO
                // ======================================

                const usuario =
                    await sessionRepository
                        .bloquearUsuario(

                            client,

                            propietario.id_usuario

                        );


                if (!usuario) {

                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .USUARIO_NO_ENCONTRADO,

                        'Usuario no encontrado'

                    );

                }


                // ======================================
                // 5. BLOQUEAR SESION
                // ======================================

                const sesion =
                    await sessionRepository
                        .bloquearSesion(

                            client,

                            propietario.id_sesion,

                            usuario.id_usuario

                        );


                if (!sesion) {

                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .SESION_NO_ENCONTRADA,

                        'Sesión no encontrada'

                    );

                }


                // ======================================
                // 6. VERIFICAR ESTADO DEL USUARIO
                // ======================================

                if (usuario.estado_cuenta !== 'ACTIVA') {

                    const bloqueada =
                        usuario.estado_cuenta ===
                            'BLOQUEADA';


                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:

                                    bloqueada

                                    ? MOTIVOS_REVOCACION
                                        .CUENTA_BLOQUEADA

                                    : MOTIVOS_REVOCACION
                                        .CUENTA_NO_ACTIVA

                            }

                        );


                    return resultadoRechazado(

                        bloqueada

                            ? SESSION_ERROR_CODES
                                .CUENTA_BLOQUEADA

                            : SESSION_ERROR_CODES
                                .CUENTA_NO_ACTIVA,

                        bloqueada

                            ? 'Tu cuenta fue bloqueada por la administración de la plataforma.'

                            : 'La cuenta no se encuentra activa',

                        403,

                        bloqueada

                            ? {

                                motivo_bloqueo:

                                    usuario.motivo_bloqueo
                                        ?.trim() || null

                            }

                            : null

                    );

                }


                // ======================================
                // 7. VERIFICAR REVOCACION
                // ======================================

                if (sesion.revocado_en) {

                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .SESION_REVOCADA,

                        'La sesión fue finalizada'

                    );

                }


                // ======================================
                // 8. VERIFICAR EXPIRACION
                // ======================================

                if (sesion.expirada) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .SESION_EXPIRADA

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .SESION_EXPIRADA,

                        'La sesión ha expirado'

                    );

                }


                // ======================================
                // 9. BLOQUEAR REFRESH TOKEN
                // ======================================

                const registroRefresh =
                    await sessionRepository
                        .bloquearRefreshToken(

                            client,

                            tokenHash,

                            sesion.id_sesion

                        );


                if (!registroRefresh) {

              return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_INVALIDO,

                        'Token de renovación inválido'

                    );

                }
        

                // ======================================
                // 10. DETECTAR REUTILIZACION
                // ======================================

                if (registroRefresh.utilizado_en) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .REUTILIZACION_TOKEN

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_REUTILIZADO,

                        'La sesión fue finalizada por seguridad'

                    );

                }


                // ======================================
                // 11. VERIFICAR REVOCACION DEL TOKEN
                // ======================================

                if (registroRefresh.revocado_en) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .REVOCACION_ADMINISTRATIVA

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_REVOCADO,

                        'Token de renovación revocado'

                    );

                }


                // ======================================
                // 12. VERIFICAR EXPIRACION DEL TOKEN
                // ======================================

                if (registroRefresh.expirado) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .REFRESH_TOKEN_EXPIRADO

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_EXPIRADO,

                        'Token de renovación expirado'

                    );

                }


                // ======================================
                // 13. MARCAR TOKEN ANTERIOR UTILIZADO
                // ======================================

                const tokenUtilizado =
                    await sessionRepository
                        .marcarRefreshTokenUtilizado(

                            client,

                            registroRefresh.id_refresh_token,

                            sesion.id_sesion

                        );


                if (!tokenUtilizado) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .REFRESH_TOKEN_EXPIRADO

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .REFRESH_TOKEN_EXPIRADO,

                        'Token de renovación no disponible'

                    );

                }


                // ======================================
                // 14. ACTUALIZAR VIGENCIA
                // ======================================

                const sesionActualizada =
                    await sessionRepository
                        .actualizarVigenciaSesion(

                            client,

                            sesion.id_sesion,

                            config.idleMilliseconds

                        );


                if (!sesionActualizada) {

                    await sessionRepository
                        .revocarSesion(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                motivo:
                                    MOTIVOS_REVOCACION
                                        .SESION_EXPIRADA

                            }

                        );


                    return resultadoRechazado(

                        SESSION_ERROR_CODES
                            .SESION_EXPIRADA,

                        'La sesión ha expirado'

                    );

                }


                // ======================================
                // 15. GENERAR NUEVO REFRESH TOKEN
                // ======================================

                const nuevoRefresh =
                    crearRefreshToken();


                const nuevoRegistro =
                    await sessionRepository
                        .crearRefreshToken(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                tokenHash:
                                    nuevoRefresh.tokenHash,

                                expiraEn:
                                    sesionActualizada.expira_en

                            }

                        );


                if (!nuevoRegistro) {

                    throw new Error(

                        'No fue posible crear el Refresh Token de reemplazo'

                    );

                }


                // ======================================
                // 16. ASOCIAR HISTORIAL DE ROTACION
                // ======================================

                const reemplazo =
                    await sessionRepository
                        .asociarRefreshTokenReemplazo(

                            client,

                            {

                                idSesion:
                                    sesion.id_sesion,

                                idRefreshTokenAnterior:
                                    registroRefresh.id_refresh_token,

                                idRefreshTokenNuevo:
                                    nuevoRegistro.id_refresh_token

                            }

                        );


                if (!reemplazo) {

                    throw new Error(

                        'No fue posible registrar el reemplazo del Refresh Token'

                    );

                }


                // ======================================
                // 17. EMITIR NUEVOS TOKENS
                // ======================================

                return {

                    ok: true,

                    data: construirRespuestaSesion({

                        usuario,

                        sesion:
                            sesionActualizada,

                        refreshToken:
                            nuevoRefresh.token

                    })

                };

            }

        );


    // ==============================================
    // 18. DEVOLVER ERROR DESPUES DEL COMMIT
    // ==============================================

    if (!resultado.ok) {

        throw resultado.error;

    }


    return resultado.data;

}


// ======================================================
// 8. CERRAR SESION MEDIANTE REFRESH TOKEN
//
// No requiere que el Access Token siga vigente.
//
// Una sesion inexistente o previamente revocada
// se considera finalizada.
// ======================================================

async function cerrarSesion(refreshToken) {

    if (!esRefreshTokenValido(refreshToken)) {

        return {

            cerrada: true

        };

    }


    const tokenHash =
        calcularHashRefreshToken(refreshToken);


    return sessionRepository.ejecutarTransaccion(

        async client => {

            const propietario =
                await sessionRepository
                    .buscarPropietarioPorHash(

                        client,

                        tokenHash

                    );


            if (!propietario) {

                return {

                    cerrada: true

                };

            }


            const usuario =
                await sessionRepository
                    .bloquearUsuario(

                        client,

                        propietario.id_usuario

                    );


            if (!usuario) {

                return {

                    cerrada: true

                };

            }


            const sesion =
                await sessionRepository
                    .bloquearSesion(

                        client,

                        propietario.id_sesion,

                        propietario.id_usuario

                    );


            if (!sesion) {

                return {

                    cerrada: true

                };

            }


            const registroRefresh =
                await sessionRepository
                    .bloquearRefreshToken(

                        client,

                        tokenHash,

                        sesion.id_sesion

                    );


          if (

    registroRefresh &&

    !registroRefresh.expirado &&

    !registroRefresh.revocado_en &&

    !sesion.revocado_en

) {

                await sessionRepository
                    .revocarSesion(

                        client,

                        {

                            idSesion:
                                sesion.id_sesion,

                            motivo:
                                MOTIVOS_REVOCACION
                                    .CIERRE_SESION

                        }

                    );

            }


            return {

                cerrada: true

            };

        }

    );

}


// ======================================================
// 9. REVOCAR TODAS LAS SESIONES DEL USUARIO
//
// Para operaciones independientes.
//
// Cuando se modifica una contraseña o estado
// de cuenta, debera utilizarse el repositorio
// dentro de la transaccion original.
// ======================================================

async function revocarTodasLasSesiones(

    idUsuario,

    motivo

) {

    if (!esUuidValido(idUsuario)) {

        throw new Error(
            'Identificador de usuario invalido'
        );

    }


    if (

        !Object.values(
            MOTIVOS_REVOCACION
        ).includes(motivo)

    ) {

        throw new Error(
            'Motivo de revocacion invalido'
        );

    }


    return sessionRepository.ejecutarTransaccion(

        async client => {

            const usuario =
                await sessionRepository
                    .bloquearUsuario(

                        client,

                        idUsuario

                    );


            if (!usuario) {

                return 0;

            }


            return sessionRepository
                .revocarSesionesUsuario(

                    client,

                    {

                        idUsuario,

                        motivo

                    }

                );

        }

    );

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    MOTIVOS_REVOCACION,

    normalizarDispositivo,

    crearSesionAutenticada,

    renovarSesion,

    cerrarSesion,

    revocarTodasLasSesiones

};
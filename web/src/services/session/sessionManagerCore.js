import {

    SessionError,

    esErrorSesionDefinitivo,

    esErrorSesionIncierto,

} from './sessionErrors.js'


// ======================================================
// ESTADOS DEL GESTOR
// AUTH-W04.3
// ======================================================

export const ESTADOS_SESION = Object.freeze({

    SIN_SESION: 'SIN_SESION',

    RESTAURANDO: 'RESTAURANDO',

    AUTENTICANDO: 'AUTENTICANDO',

    AUTENTICADA: 'AUTENTICADA',

    RENOVANDO: 'RENOVANDO',

    CERRANDO: 'CERRANDO',

    RENOVACION_INCIERTA: 'RENOVACION_INCIERTA',

    ERROR_TEMPORAL: 'ERROR_TEMPORAL',

    ERROR_ALMACENAMIENTO: 'ERROR_ALMACENAMIENTO',

})


const MARGEN_RENOVACION_MS = 30000

const ESTADOS_COMPARTIDOS_PENDIENTES = new Set([

    'LOGIN_PENDIENTE',

    'RENOVACION_PENDIENTE',

    'CIERRE_PENDIENTE',

    'INCIERTA',

])


// ======================================================
// CREAR GESTOR DE SESIONES
// ======================================================

export function crearGestorSesiones({

    transporte,

    coordinador,

    almacenamiento,

    ahora = () => Date.now(),

    generarId = () => crypto.randomUUID(),

}) {

    // ==================================================
    // 1. ESTADO PRIVADO
    // ==================================================

    let credenciales = null

    let versionSesion = 0

    let restauracionInicializada = false

    let operacionEnCurso = null

    let renovacionEnCurso = null

    let renovarDespuesDe = 0

    const listeners = new Set()


    let estado = Object.freeze({

        estado: ESTADOS_SESION.SIN_SESION,

        autenticada: false,

        usuario: null,

        idSesion: null,

        ultimoError: null,

        inicializada: false,

        version: versionSesion,

    })


    // ==================================================
    // 2. PUBLICAR ESTADO
    // ==================================================

    function actualizarEstado(cambios = {}) {

        estado = Object.freeze({

            estado: estado.estado,

            autenticada: Boolean(credenciales),

            usuario: credenciales?.usuario || null,

            idSesion: credenciales?.idSesion || null,

            ultimoError: estado.ultimoError,

            inicializada: restauracionInicializada,

            version: versionSesion,

            ...cambios,

        })

        for (const listener of listeners) {

            try {

                listener()

            } catch (error) {

                console.error(
                    'Error en una suscripcion de sesion:',
                    error?.name || 'Error'
                )

            }

        }

    }


    // ==================================================
    // 3. CONSULTAR Y SUSCRIBIRSE AL ESTADO
    // ==================================================

    function obtenerEstado() {

        return estado

    }


    function suscribir(listener) {

        listeners.add(listener)

        return () => {

            listeners.delete(listener)

        }

    }


    // ==================================================
    // 4. ADMINISTRAR CREDENCIALES EN MEMORIA
    // ==================================================

    function limpiarCredenciales() {

        credenciales = null

        versionSesion += 1

    }


    function establecerCredenciales(resultado) {

        const cambioSesion =

            credenciales?.idSesion !==
                resultado.sesion.id

        if (cambioSesion) {

            versionSesion += 1

        }

        credenciales = {

            token: resultado.token,

            idSesion: resultado.sesion.id,

            usuario: Object.freeze({

                id: resultado.user.id,

                email: resultado.user.email,

                rol: resultado.user.rol,

            }),

            expiraAccessTokenEn:

                ahora() +
                resultado.expiresIn * 1000,

            expiraSesionEn:

                Date.parse(
                    resultado.sesion.expiraEn
                ),

            expiraAbsolutaEn:

                Date.parse(
                    resultado.sesion.expiraAbsolutaEn
                ),

        }

        renovarDespuesDe = 0

        restauracionInicializada = true

        actualizarEstado({

            estado: ESTADOS_SESION.AUTENTICADA,

            ultimoError: null,

        })

    }


    // ==================================================
    // 5. COMUNICACION ENTRE PESTANAS
    // ==================================================

    function publicarEvento(tipo, idSesion = null) {

        try {

            coordinador.publicar({

                tipo,

                idSesion,

            })

        } catch {

            // Los metadatos compartidos siguen siendo
            // la fuente principal de coordinacion.

        }

    }


    function escribirEstado(estadoCompartido) {

        return almacenamiento.escribir(
            estadoCompartido
        )

    }


    function establecerSinSesion(
        codigo = null
    ) {

        limpiarCredenciales()

        restauracionInicializada = true

        renovarDespuesDe = 0

        actualizarEstado({

            estado: ESTADOS_SESION.SIN_SESION,

            ultimoError: codigo,

        })

    }


    // ==================================================
    // 6. TRATAMIENTO DE RESULTADOS INCIERTOS
    // ==================================================

    function marcarSesionIncierta(
        error,
        idSesion = null
    ) {

        limpiarCredenciales()

        restauracionInicializada = true

        try {

            escribirEstado({

                estado: 'INCIERTA',

                idSesion,

            })

        } catch {

            actualizarEstado({

                estado:
                    ESTADOS_SESION.ERROR_ALMACENAMIENTO,

                ultimoError:
                    'ERROR_ALMACENAMIENTO',

            })

            publicarEvento(
                'SESION_INCIERTA',
                idSesion
            )

            return

        }

        actualizarEstado({

            estado:
                ESTADOS_SESION.RENOVACION_INCIERTA,

            ultimoError:
                error?.code || 'SESION_INCIERTA',

        })

        publicarEvento(
            'SESION_INCIERTA',
            idSesion
        )

    }


    // ==================================================
    // 7. ERROR TEMPORAL
    // ==================================================

    function registrarErrorTemporal(error) {

        restauracionInicializada = true

        if (error?.code === 'RATE_LIMIT') {

            const segundos =

                error.retryAfter ?? 30

            renovarDespuesDe =

                ahora() + segundos * 1000

        }

        actualizarEstado({

            estado:
                ESTADOS_SESION.ERROR_TEMPORAL,

            ultimoError:
                error?.code || 'ERROR_TEMPORAL',

        })

    }


    // ==================================================
    // 8. EJECUTAR OPERACION EXCLUSIVA
    // ==================================================

    function ejecutarExclusivamente(operacion) {

        const anterior = operacionEnCurso

        const promesa = Promise.resolve(anterior)

            .catch(() => {})

            .then(() => {

                return coordinador.ejecutar(
                    operacion
                )

            })

        operacionEnCurso = promesa

        function finalizar() {

    if (operacionEnCurso === promesa) {

        operacionEnCurso = null

        sincronizarEstadoCompartido()

    }

}

        promesa.then(
            finalizar,
            finalizar
        )

        return promesa

    }


    // ==================================================
    // 9. COMPROBAR ESTADO COMPARTIDO
    // ==================================================

    function comprobarEstadoCompartido() {

        const compartido =
            almacenamiento.leer()

        if (

            compartido &&

            ESTADOS_COMPARTIDOS_PENDIENTES.has(
                compartido.estado
            )

        ) {

            throw new SessionError(

                'No se pudo confirmar el estado de la sesión anterior. Iniciá sesión nuevamente.',

                {

                    code: 'SESION_INCIERTA',

                    incierto: true,

                }

            )

        }

        return compartido

    }


    // ==================================================
    // 10. INICIAR SESION
    // ==================================================

    function iniciarSesion(email, password) {

        return ejecutarExclusivamente(
            async () => {

                const anterior =
                    almacenamiento.leer()

                const idSesionAnterior =

                    anterior?.idSesion || null

                const idOperacion =
                    generarId()

                escribirEstado({

                    estado: 'LOGIN_PENDIENTE',

                    idSesion: idSesionAnterior,

                    idOperacion,

                })

                limpiarCredenciales()

                actualizarEstado({

                    estado:
                        ESTADOS_SESION.AUTENTICANDO,

                    ultimoError: null,

                })

                try {

                    const resultado =
                        await transporte.login(
                            email,
                            password
                        )

                    escribirEstado({

                        estado: 'ACTIVA',

                        idSesion:
                            resultado.sesion.id,

                    })

                    establecerCredenciales(
                        resultado
                    )

                    publicarEvento(

                        'SESION_INICIADA',

                        resultado.sesion.id

                    )

                    return resultado.user

                } catch (error) {

                    if (

                        esErrorSesionIncierto(error) ||

                        error?.code ===
                            'ERROR_ALMACENAMIENTO'

                    ) {

                        marcarSesionIncierta(
                            error,
                            idSesionAnterior
                        )

                    } else {

                        try {

                            if (anterior) {

                                escribirEstado({

                                    estado: anterior.estado,

                                    idSesion: anterior.idSesion,

                                    idOperacion: anterior.idOperacion,

                                })

                            } else {

                                escribirEstado({

                                    estado: 'SIN_SESION',

                                })

                            }

                            establecerSinSesion(
                                error?.code
                            )

                        } catch (errorStorage) {

                            marcarSesionIncierta(
                                errorStorage,
                                idSesionAnterior
                            )

                        }

                    }

                    throw error

                }

            }
        )

    }


    // ==================================================
    // 11. RENOVAR SESION
    // ==================================================

    function renovarSesion({

        restauracion = false,

    } = {}) {

        if (renovacionEnCurso) {

            return renovacionEnCurso

        }

        const idSesionEsperada =

            credenciales?.idSesion || null


        const promesa =
            ejecutarExclusivamente(
                async () => {

                    if (ahora() < renovarDespuesDe) {

                        throw new SessionError(

                            'Esperá antes de volver a solicitar una renovación.',

                            {

                                code: 'RATE_LIMIT',

                                retryAfter: Math.ceil(

                                    (
                                        renovarDespuesDe -
                                        ahora()
                                    ) / 1000

                                ),

                            }

                        )

                    }

                    let compartido

                    try {

                        compartido =
                            comprobarEstadoCompartido()

                    } catch (error) {

                        marcarSesionIncierta(
                            error,
                            idSesionEsperada
                        )

                        throw error

                    }


                    // Evitar restauraciones automaticas
                    // cuando existe un cierre confirmado.

                    if (

                        compartido?.estado ===
                            'SIN_SESION'

                    ) {

                        establecerSinSesion()

                        return null

                    }


                    // Una solicitud antigua no puede
                    // renovar la sesion de otra cuenta.

                    if (

                        idSesionEsperada &&

                        compartido?.idSesion !==
                            idSesionEsperada

                    ) {

                        establecerSinSesion(
                            'SESION_CAMBIADA'
                        )

                        throw new SessionError(

                            'La sesión cambió en otra pestaña.',

                            {

                                code: 'SESION_CAMBIADA',

                            }

                        )

                    }


                    const idSesion =

                        compartido?.idSesion ||

                        idSesionEsperada ||

                        null


                    escribirEstado({

                        estado: 'RENOVACION_PENDIENTE',

                        idSesion,

                        idOperacion: generarId(),

                    })

                    actualizarEstado({

                        estado: restauracion

                            ? ESTADOS_SESION.RESTAURANDO

                            : ESTADOS_SESION.RENOVANDO,

                        ultimoError: null,

                    })


                    try {

                        const resultado =
                            await transporte.refresh()


                        if (

                            idSesion &&

                            resultado.sesion.id !==
                                idSesion

                        ) {

                            throw new SessionError(

                                'No coincide la identidad de la sesión renovada.',

                                {

                                    code:
                                        'IDENTIDAD_SESION_INCIERTA',

                                    incierto: true,

                                }

                            )

                        }


                        escribirEstado({

                            estado: 'ACTIVA',

                            idSesion:
                                resultado.sesion.id,

                        })

                        establecerCredenciales(
                            resultado
                        )

                        return credenciales.token

                    } catch (error) {

                        if (
                            esErrorSesionDefinitivo(error)
                        ) {

                            try {

                                escribirEstado({

                                    estado: 'SIN_SESION',

                                })

                                establecerSinSesion(
                                    error.code
                                )

                                publicarEvento(

                                    'SESION_INVALIDADA',

                                    idSesion

                                )

                            } catch (errorStorage) {

                                marcarSesionIncierta(
                                    errorStorage,
                                    idSesion
                                )

                            }

                        } else if (

                            error?.code === 'RATE_LIMIT'

                        ) {

                            try {

                                if (compartido) {

                                    escribirEstado({

                                        estado:
                                            compartido.estado,

                                        idSesion:
                                            compartido.idSesion,

                                        idOperacion:
                                            compartido.idOperacion,

                                    })

                                } else {

                                    escribirEstado({

                                        estado: 'ACTIVA',

                                        idSesion,

                                    })

                                }

                                registrarErrorTemporal(
                                    error
                                )

                            } catch (errorStorage) {

                                marcarSesionIncierta(
                                    errorStorage,
                                    idSesion
                                )

                            }

                        } else {

                            // No repetir automaticamente
                            // una rotacion de resultado
                            // desconocido.

                            marcarSesionIncierta(
                                error,
                                idSesion
                            )

                        }

                        throw error

                    }

                }
            )

        renovacionEnCurso = promesa

        function finalizar() {

            if (renovacionEnCurso === promesa) {

                renovacionEnCurso = null

            }

        }

        promesa.then(
            finalizar,
            finalizar
        )

        return promesa

    }


    // ==================================================
    // 12. RESTAURACION INICIAL
    // ==================================================

    async function restaurarSesion() {

        if (restauracionInicializada) {

            return obtenerEstado()

        }

        try {

            await renovarSesion({

                restauracion: true,

            })

        } catch (error) {

            restauracionInicializada = true

            if (

                estado.estado ===
                    ESTADOS_SESION.SIN_SESION ||

                estado.estado ===
                    ESTADOS_SESION.RESTAURANDO

            ) {

                actualizarEstado({

                    estado:

                        error?.code ===
                            'ERROR_ALMACENAMIENTO'

                            ? ESTADOS_SESION.ERROR_ALMACENAMIENTO

                            : error?.code ===
                                'COORDINACION_NO_DISPONIBLE'

                                ? ESTADOS_SESION.ERROR_TEMPORAL

                                : ESTADOS_SESION.SIN_SESION,

                    ultimoError:
                        error?.code || null,

                })

            }

        }

        return obtenerEstado()

    }


    // ==================================================
    // 13. OBTENER ACCESS TOKEN VIGENTE
    // ==================================================

    async function obtenerAccessToken({

    forzarRenovacion = false,

    tokenAnterior = null,

} = {}) {

    const identidadInicial =
        obtenerIdentidadSesion()

    if (!identidadInicial) {

        throw new SessionError(

            'No existe una sesión autenticada.',

            {
                code: 'SESION_NO_ENCONTRADA',
                status: 401,
            }

        )

    }


    // Esperar operaciones iniciadas en esta pestaña.

    if (operacionEnCurso) {

        await operacionEnCurso

    }


    // Esperar operaciones de otras pestañas.

    await coordinador.ejecutar(async () => {

        if (
            !esIdentidadSesionVigente(
                identidadInicial
            )
        ) {

            throw new SessionError(

                'La sesión cambió durante la operación.',

                {
                    code: 'SESION_CAMBIADA',
                }

            )

        }

    })


    if (
        !esIdentidadSesionVigente(
            identidadInicial
        )
    ) {

        throw new SessionError(

            'La sesión ya no está disponible.',

            {
                code: 'SESION_CAMBIADA',
            }

        )

    }


    const expiracionCercana =

        credenciales.expiraAccessTokenEn <=

        ahora() + MARGEN_RENOVACION_MS


    // Otra solicitud pudo haber renovado el token
    // mientras esta esperaba.

    const tokenYaRenovado =

        forzarRenovacion &&

        tokenAnterior &&

        credenciales.token !== tokenAnterior &&

        !expiracionCercana


    if (tokenYaRenovado) {

        return credenciales.token

    }


    if (

        forzarRenovacion ||

        expiracionCercana

    ) {

        const token =
            await renovarSesion()

        if (

            !token ||

            !esIdentidadSesionVigente(
                identidadInicial
            )

        ) {

            throw new SessionError(

                'La sesión cambió durante la renovación.',

                {
                    code: 'SESION_CAMBIADA',
                }

            )

        }

        return token

    }


    return credenciales.token

}

    // ==================================================
    // 14. CERRAR SESION
    // ==================================================

    function cerrarSesion() {

        const idSesionEsperada =

            credenciales?.idSesion ||

            null

        return ejecutarExclusivamente(
            async () => {

                const compartido =
                    almacenamiento.leer()

                const idSesion =

                    compartido?.idSesion ||

                    idSesionEsperada ||

                    null


                // Evitar cerrar la sesion de una cuenta
                // diferente abierta en otra pestana.

                if (

                    idSesionEsperada &&

                    idSesion &&

                    idSesion !== idSesionEsperada

                ) {

                    establecerSinSesion(
                        'SESION_CAMBIADA'
                    )

                    return {

                        cerrada: false,

                        sesionCambiada: true,

                    }

                }


               try {

    escribirEstado({

        estado: 'CIERRE_PENDIENTE',

        idSesion,

        idOperacion: generarId(),

    })

} catch (error) {

    limpiarCredenciales()

    restauracionInicializada = true

    actualizarEstado({

        estado:
            ESTADOS_SESION.ERROR_ALMACENAMIENTO,

        ultimoError:
            'ERROR_ALMACENAMIENTO',

    })

    publicarEvento(

        'SESION_INCIERTA',

        idSesion

    )

    throw error

}

                limpiarCredenciales()

                actualizarEstado({

                    estado:
                        ESTADOS_SESION.CERRANDO,

                    ultimoError: null,

                })

                try {

                    await transporte.logout()

                    escribirEstado({

                        estado: 'SIN_SESION',

                    })

                    establecerSinSesion()

                    publicarEvento(

                        'SESION_CERRADA',

                        idSesion

                    )

                    return {

                        cerrada: true,

                    }

                } catch (error) {

                    marcarSesionIncierta(
                        error,
                        idSesion
                    )

                    throw error

                }

            }
        )

    }


    // ==================================================
    // 15. INVALIDACION DE SESION
    // ==================================================

    function invalidarSesion(
        codigo,
        idSesionEsperada
    ) {

        return ejecutarExclusivamente(
            async () => {

                if (

                    !credenciales ||

                    credenciales.idSesion !==
                        idSesionEsperada

                ) {

                    return false

                }

                const compartido =
                    almacenamiento.leer()

                if (

                    compartido?.idSesion !==
                        idSesionEsperada

                ) {

                    establecerSinSesion(
                        'SESION_CAMBIADA'
                    )

                    return false

                }


                escribirEstado({

                    estado: 'SIN_SESION',

                })

                establecerSinSesion(codigo)

                publicarEvento(

                    'SESION_INVALIDADA',

                    idSesionEsperada

                )

                return true

            }
        )

    }


    // ==================================================
    // 16. SINCRONIZACION ENTRE PESTANAS
    // ==================================================

    function sincronizarEstadoCompartido() {

        if (operacionEnCurso) {

            return

        }

        try {

            const compartido =
                almacenamiento.leer()

            if (!compartido) {

                if (credenciales) {

                    establecerSinSesion(
                        'SESION_CAMBIADA'
                    )

                }

                return

            }


            if (
                compartido.estado === 'SIN_SESION'
            ) {

                establecerSinSesion()

                return

            }


            if (
    compartido.estado === 'INCIERTA'
) {

    if (

        !credenciales &&

        (
            estado.estado ===
                ESTADOS_SESION.RENOVACION_INCIERTA ||

            estado.estado ===
                ESTADOS_SESION.ERROR_ALMACENAMIENTO
        )

    ) {

        return

    }

    limpiarCredenciales()

    restauracionInicializada = true

    actualizarEstado({

        estado:
            ESTADOS_SESION.RENOVACION_INCIERTA,

        ultimoError:
            'SESION_INCIERTA',

    })

    return

}


            if (

                compartido.estado === 'ACTIVA' &&

                credenciales &&

                compartido.idSesion !==
                    credenciales.idSesion

            ) {

                establecerSinSesion(
                    'SESION_CAMBIADA'
                )

            }

        } catch (error) {

            limpiarCredenciales()

            restauracionInicializada = true

            actualizarEstado({

                estado:
                    ESTADOS_SESION.ERROR_ALMACENAMIENTO,

                ultimoError:
                    error?.code ||
                    'ERROR_ALMACENAMIENTO',

            })

        }

    }


    // ==================================================
    // 17. IDENTIDAD DE SESION
    // ==================================================

    function obtenerIdentidadSesion() {

        if (!credenciales) {

            return null

        }

        return {

            idSesion: credenciales.idSesion,

            version: versionSesion,

        }

    }


    function esIdentidadSesionVigente(identidad) {

    if (

        !identidad ||

        !credenciales ||

        identidad.idSesion !==
            credenciales.idSesion ||

        identidad.version !== versionSesion

    ) {

        return false

    }

    try {

        const compartido =
            almacenamiento.leer()

        const estadoCompatible =

            compartido?.estado === 'ACTIVA' ||

            compartido?.estado ===
                'RENOVACION_PENDIENTE'

        return (

            estadoCompatible &&

            compartido?.idSesion ===
                identidad.idSesion

        )

    } catch {

        return false

    }

}


    // ==================================================
    // INTERFAZ PUBLICA
    // ==================================================

    return {

        obtenerEstado,

        suscribir,

        iniciarSesion,

        restaurarSesion,

        renovarSesion,

        obtenerAccessToken,

        cerrarSesion,

        invalidarSesion,

        sincronizarEstadoCompartido,

        obtenerIdentidadSesion,

        esIdentidadSesionVigente,

    }

}
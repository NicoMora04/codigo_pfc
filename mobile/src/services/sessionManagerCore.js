import {

    construirSesionDesdeRespuesta,

    requiereRenovacion,

    esSesionExpirada,

    esMismaSesion,
    calcularEsperaRetryAfter

} from '../utils/sessionUtils.js';


import {

    SESSION_STATES,

    MobileSessionError,

    obtenerCodigoErrorSesion,

    esErrorDefinitivoSesion,

    esErrorLimiteSolicitudes

} from '../utils/sessionErrors.js';


// ======================================================
// GESTOR CENTRAL DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

export function crearGestorSesiones({

    storage,

    transport,

    ahora = () => Date.now()

}) {

    // ==================================================
    // 1. ESTADO INTERNO
    // ==================================================

    let sesion = null;

    let estado = SESSION_STATES.SIN_SESION;

    let ultimoError = null;

    let renovacionEnCurso = null;
    let renovacionPermitidaDesde = 0;

    let cierreEnCurso = null;

    let cierreSolicitado = false;

    let colaOperaciones = Promise.resolve();

    const suscriptores = new Set();
    // Access Tokens emitidos durante la sesión actual.
// Permite reconocer solicitudes iniciadas antes de una renovación.

const tokensSesionActual = new Set();
// Referencia estable para los componentes existentes.
// No representa una credencial válida del backend.

let referenciaSesion = null;

    // ==================================================
    // 2. INFORMACION PUBLICA
    // ==================================================

    function obtenerEstado() {

        return {

            estado,

           autenticada:
    Boolean(sesion) &&

    !cierreSolicitado &&

    [

        SESSION_STATES.AUTENTICADA,

        SESSION_STATES.RENOVANDO

    ].includes(estado),

            idSesion:
                sesion?.sesion?.id || null,

            user:
                sesion ? { ...sesion.user } : null,

            ultimoError

        };

    }


  // ======================================================
// OBTENER IDENTIDAD DE UNA SESION DISPONIBLE
// ======================================================

function obtenerIdentidadSesion() {

    if (

        !sesion ||

        cierreSolicitado ||

        ![

            SESSION_STATES.AUTENTICADA,

            SESSION_STATES.RENOVANDO

        ].includes(estado)

    ) {

        return null;

    }

    return {

        idSesion:
            sesion.sesion.id,

        idUsuario:
            sesion.user.id

    };

}
// ======================================================
// REFERENCIA ESTABLE DE AUTENTICACION
// ======================================================

function obtenerReferenciaSesion() {

    if (

        !sesion ||

        cierreSolicitado ||

        ![

            SESSION_STATES.AUTENTICADA,

            SESSION_STATES.RENOVANDO

        ].includes(estado)

    ) {

        return null;

    }

    return referenciaSesion;

}
    // ======================================================
// COMPROBAR PROPIEDAD DE UN ACCESS TOKEN
// ======================================================
function perteneceTokenSesionActual(token) {

    return (

        typeof token === 'string' &&

        Boolean(sesion) &&

        (

            token === referenciaSesion ||

            tokensSesionActual.has(token)

        )

    );

}


    // ==================================================
    // 3. NOTIFICACION DE CAMBIOS
    // ==================================================

    function notificar() {

        const informacion = obtenerEstado();


        for (const callback of suscriptores) {

            try {

                callback(informacion);

            }

            catch {

                // Un suscriptor no debe interrumpir
                // una operacion de autenticacion.

            }

        }

    }


    function cambiarEstado(nuevoEstado, error = null) {

        estado = nuevoEstado;

        ultimoError = error;

        notificar();

    }


    function suscribir(callback) {

        if (typeof callback !== 'function') {

            throw new TypeError(
                'El suscriptor debe ser una funcion'
            );

        }


        suscriptores.add(callback);


        return () => {

            suscriptores.delete(callback);

        };

    }


    // ==================================================
    // 4. SERIALIZAR OPERACIONES
    // ==================================================

    function ejecutarEnCola(operacion) {

        const resultado =
            colaOperaciones.then(operacion);


        colaOperaciones = resultado.catch(() => {});


        return resultado;

    }


    // ==================================================
    // 5. ERRORES DE ALMACENAMIENTO
    // ==================================================

    function errorAlmacenamiento(causa) {

        cambiarEstado(

            SESSION_STATES.ERROR_ALMACENAMIENTO,

            'ERROR_ALMACENAMIENTO'

        );


        return new MobileSessionError(

            'ERROR_ALMACENAMIENTO',

            'No se pudo completar la operacion de almacenamiento seguro',

            causa

        );

    }


    // ==================================================
    // 6. ELIMINAR CREDENCIALES LOCALES
    // ==================================================
async function limpiarCredencialesLocales() {

    const idSesionAnterior =
        sesion?.sesion?.id || null;


    sesion = null;

    tokensSesionActual.clear();

    referenciaSesion = null;

    renovacionPermitidaDesde = 0;


    // Intentar registrar la marca preventiva.
    // Si falla, igualmente intentar eliminar
    // las credenciales almacenadas.

    if (idSesionAnterior) {

        try {

            await storage.marcarRenovacionPendiente(
                idSesionAnterior
            );

        }

        catch {

            // La eliminación de las credenciales
            // sigue siendo necesaria.

        }

    }


    try {

        await storage.eliminarSesion();

        await storage.eliminarCredencialesLegacy();

        await storage.eliminarRenovacionPendiente();

    }

    catch (error) {

        throw errorAlmacenamiento(error);

    }

}

    // ==================================================
    // 7. PERSISTIR CREDENCIALES
    // ==================================================
async function persistirSesion(registro) {

    try {

        const esSesionNueva =

            !sesion ||

            !esMismaSesion(sesion, registro);


        // Proteger también la persistencia inicial
        // de las credenciales de una nueva sesión.

        if (esSesionNueva) {

            await storage.marcarRenovacionPendiente(
                registro.sesion.id
            );

        }


        await storage.guardarSesion(registro);

        await storage.eliminarCredencialesLegacy();

        await storage.eliminarRenovacionPendiente();


        if (esSesionNueva) {

            tokensSesionActual.clear();

            referenciaSesion =
                `session-ref:${registro.sesion.id}`;

        }


        sesion = registro;

        tokensSesionActual.add(
            registro.accessToken
        );

    }

    catch (error) {

        throw errorAlmacenamiento(error);

    }

}


    // ==================================================
    // 8. INICIAR SESION
    // ==================================================

    function iniciarSesion(credenciales) {

        return ejecutarEnCola(async () => {

            if (sesion) {

                throw new MobileSessionError(

                    'SESION_YA_EXISTENTE',

                    'Debe finalizarse la sesion anterior'

                );

            }


            cambiarEstado(
                SESSION_STATES.AUTENTICANDO
            );


            let registro;


            try {

                const inicioSolicitud = ahora();


                const respuesta =
                    await transport.iniciarSesion(
                        credenciales
                    );


                registro =
                    construirSesionDesdeRespuesta(

                        respuesta,

                        inicioSolicitud

                    );

            }

            catch (error) {

                cambiarEstado(

                    SESSION_STATES.SIN_SESION,

                    obtenerCodigoErrorSesion(error)

                );


                throw error;

            }


            try {

                await persistirSesion(registro);

            }

            catch (error) {

                // La sesion existe en el servidor,
                // pero no pudo persistirse localmente.

                try {

                    await transport.cerrarSesion(
                        registro.refreshToken
                    );

                }

                catch {

                    // No repetir automaticamente el cierre.

                }


                throw error;

            }


            cambiarEstado(
                SESSION_STATES.AUTENTICADA
            );


            return obtenerEstado();

        });

    }


    // ==================================================
    // 9. RESTAURAR SESION
    // ==================================================

    function restaurarSesion() {

        return ejecutarEnCola(async () => {

            if (sesion) {

                return obtenerEstado();

            }


            cambiarEstado(
                SESSION_STATES.RESTAURANDO
            );


            let registro;

            let renovacionPendiente;


            try {

                registro =
                    await storage.obtenerSesion();


                renovacionPendiente =
                    await storage.obtenerRenovacionPendiente();

            }

            catch (error) {

                throw errorAlmacenamiento(error);

            }


            // No hay una sesion persistida.

            if (!registro) {

                await limpiarCredencialesLocales();


                cambiarEstado(
                    SESSION_STATES.SIN_SESION
                );


                return obtenerEstado();

            }


sesion = registro;

referenciaSesion =
    `session-ref:${registro.sesion.id}`;

tokensSesionActual.clear();

tokensSesionActual.add(
    registro.accessToken
);

            // La aplicacion pudo haberse interrumpido
            // durante una rotacion de credenciales.

            if (renovacionPendiente) {

                cambiarEstado(

                    SESSION_STATES.RENOVACION_INCIERTA,

                    'RENOVACION_INTERRUMPIDA'

                );


                return obtenerEstado();

            }


            // El registro ya supero su vigencia local.

            if (
                esSesionExpirada(
                    sesion,
                    ahora()
                )
            ) {

                await limpiarCredencialesLocales();


                cambiarEstado(

                    SESSION_STATES.SIN_SESION,

                    'SESION_EXPIRADA'

                );


                return obtenerEstado();

            }


            cambiarEstado(
                SESSION_STATES.AUTENTICADA
            );


            return obtenerEstado();

        });

    }


    // ==================================================
    // 10. COMPROBAR DISPONIBILIDAD
    // ==================================================

    function verificarSesionDisponible() {

        if (cierreSolicitado) {

            throw new MobileSessionError(

                'CIERRE_EN_CURSO',

                'La sesion se esta cerrando'

            );

        }


        if (

            estado ===
                SESSION_STATES.RENOVACION_INCIERTA

        ) {

            throw new MobileSessionError(

                'RENOVACION_INCIERTA',

                'No puede reutilizarse el Refresh Token de manera segura'

            );

        }


        if (

            estado ===
                SESSION_STATES.ERROR_ALMACENAMIENTO

        ) {

            throw new MobileSessionError(

                'ERROR_ALMACENAMIENTO',

                'La sesion no esta disponible'

            );

        }


        if (!sesion) {

            throw new MobileSessionError(

                'SIN_SESION',

                'No existe una sesion activa'

            );

        }

    }


    // ==================================================
    // 11. RENOVACION INTERNA
    // ==================================================

    async function ejecutarRenovacion() {

        verificarSesionDisponible();
        if (ahora() < renovacionPermitidaDesde) {

    const error = new MobileSessionError(

        'RENOVACION_LIMITADA',

        'La renovacion se encuentra temporalmente limitada'

    );

    error.reintentarEnMs =

        renovacionPermitidaDesde - ahora();

    throw error;

}


        if (
            esSesionExpirada(
                sesion,
                ahora()
            )
        ) {

            await limpiarCredencialesLocales();


            cambiarEstado(

                SESSION_STATES.SIN_SESION,

                'SESION_EXPIRADA'

            );


            throw new MobileSessionError(

                'SESION_EXPIRADA',

                'La sesion ha expirado'

            );

        }


        const anterior = sesion;


        // Persistir la marca ANTES de consumir
        // el Refresh Token.

        try {

            await storage.marcarRenovacionPendiente(

                anterior.sesion.id

            );

        }

        catch (error) {

            throw errorAlmacenamiento(error);

        }


        cambiarEstado(
            SESSION_STATES.RENOVANDO
        );


        let registro;


        try {

            const inicioSolicitud = ahora();


            const respuesta =
                await transport.renovarSesion(

                    anterior.refreshToken

                );


            registro =
                construirSesionDesdeRespuesta(

                    respuesta,

                    inicioSolicitud

                );


            if (

                !esMismaSesion(anterior, registro) ||

                anterior.refreshToken ===
                    registro.refreshToken

            ) {

                throw new MobileSessionError(

                    'RESPUESTA_RENOVACION_INVALIDA',

                    'La respuesta no corresponde a una rotacion valida'

                );

            }

        }

        catch (error) {

            // Revocacion definitiva confirmada.

            if (esErrorDefinitivoSesion(error)) {

                await limpiarCredencialesLocales();


                cambiarEstado(

                    SESSION_STATES.SIN_SESION,

                    obtenerCodigoErrorSesion(error)

                );


                throw error;

            }


            // El limitador actua antes del controlador.
            // Por lo tanto, el token no fue consumido
            // por esa solicitud.

          if (esErrorLimiteSolicitudes(error)) {

    const headers =
        error.response?.headers;

    const retryAfter =

        typeof headers?.get === 'function'

            ? headers.get('Retry-After')

            : headers?.['retry-after'] ??

                headers?.['Retry-After'];

    const espera =
        calcularEsperaRetryAfter(

            retryAfter,

            ahora()

        );

    renovacionPermitidaDesde =
        ahora() + espera;

    try {

        await storage.eliminarRenovacionPendiente();

    }

    catch (errorStorage) {

        throw errorAlmacenamiento(errorStorage);

    }

    cambiarEstado(

        SESSION_STATES.AUTENTICADA,

        'LIMITE_SOLICITUDES'

    );

    const errorLimitacion =
        new MobileSessionError(

            'RENOVACION_LIMITADA',

            'Demasiadas solicitudes de renovacion'

        );

    errorLimitacion.reintentarEnMs =
        espera;

    throw errorLimitacion;

}


            // Timeout, error de conexion, respuesta
            // inesperada o error interno.
            //
            // No sabemos si el token fue consumido.
            // Conservamos las credenciales y la marca,
            // pero impedimos repetir la renovacion.

            cambiarEstado(

                SESSION_STATES.RENOVACION_INCIERTA,

                'RENOVACION_INCIERTA'

            );


            throw new MobileSessionError(

                'RENOVACION_INCIERTA',

                'No se pudo confirmar el resultado de la renovacion',

                error

            );

        }


        await persistirSesion(registro);
        renovacionPermitidaDesde = 0;


        cambiarEstado(
            SESSION_STATES.AUTENTICADA
        );


        return registro.accessToken;

    }


    // ==================================================
    // 12. RENOVACION UNICA
    // ==================================================

    function renovarSesion() {

        if (cierreSolicitado) {

            return Promise.reject(

                new MobileSessionError(

                    'CIERRE_EN_CURSO',

                    'La sesion se esta cerrando'

                )

            );

        }


        if (renovacionEnCurso) {

            return renovacionEnCurso;

        }


        const operacion =
            ejecutarEnCola(
                ejecutarRenovacion
            );


        renovacionEnCurso =
            operacion.finally(() => {

                renovacionEnCurso = null;

            });


        return renovacionEnCurso;

    }


    // ==================================================
    // 13. OBTENER ACCESS TOKEN VIGENTE
    // ==================================================

    async function obtenerAccessToken({

        forzarRenovacion = false,

        tokenRechazado = null

    } = {}) {

        verificarSesionDisponible();


        if (renovacionEnCurso) {

            await renovacionEnCurso;

            verificarSesionDisponible();

            return sesion.accessToken;

        }


        // Si una solicitud fue rechazada con un
        // token antiguo, pero otra solicitud ya
        // realizo la renovacion, reutilizar el nuevo.

        if (

    tokenRechazado &&

    tokenRechazado !== sesion.accessToken &&

    !esSesionExpirada(
        sesion,
        ahora()
    ) &&

    !requiereRenovacion(
        sesion,
        ahora()
    )

) {

    return sesion.accessToken;

}

        if (

            forzarRenovacion ||

            esSesionExpirada(
                sesion,
                ahora()
            ) ||

            requiereRenovacion(
                sesion,
                ahora()
            )

        ) {

            await renovarSesion();

            verificarSesionDisponible();

        }


        return sesion.accessToken;

    }


    // ==================================================
    // 14. CERRAR SESION
    // ==================================================

    function cerrarSesion() {

        if (cierreEnCurso) {

            return cierreEnCurso;

        }


        cierreSolicitado = true;


        const operacion =
            ejecutarEnCola(async () => {

                cambiarEstado(
                    SESSION_STATES.CERRANDO
                );


                const anterior = sesion;

                let cierreRemotoRespondido = false;
                // Registrar la intencion de cierre antes
// de realizar la solicitud remota.

if (anterior?.sesion?.id) {

    try {

        await storage.marcarRenovacionPendiente(

            anterior.sesion.id

        );

    }

    catch {

        // Continuar intentando revocar y eliminar
        // las credenciales aunque falle esta marca.
        // La limpieza posterior volvera a intentarlo.

    }

}

                if (anterior?.refreshToken) {

                    try {

                        const respuesta =
                            await transport.cerrarSesion(

                                anterior.refreshToken

                            );


                        cierreRemotoRespondido =
    respuesta?.cerrada === true;

                    }

                    catch {

                        // No bloquear indefinidamente
                        // el cierre local por falta
                        // de conectividad.

                    }

                }


                await limpiarCredencialesLocales();


                cambiarEstado(
                    SESSION_STATES.SIN_SESION
                );


             return {

    cerradaLocalmente: true,

    cierreRemotoRespondido

};

            });


        cierreEnCurso =
            operacion.finally(() => {

                cierreSolicitado = false;

                cierreEnCurso = null;

            });


        return cierreEnCurso;

    }


    // ==================================================
    // 15. INVALIDAR SESION LOCAL
    // ==================================================

    function invalidarSesion({

        idSesion,

        codigo = 'SESION_REVOCADA'

    } = {}) {

        return ejecutarEnCola(async () => {

            if (

                !idSesion ||

                sesion?.sesion?.id !== idSesion

            ) {

                return false;

            }


            await limpiarCredencialesLocales();


            cambiarEstado(

                SESSION_STATES.SIN_SESION,

                codigo

            );


            return true;

        });

    }


    // ==================================================
    // EXPORTAR INTERFAZ DEL GESTOR
    // ==================================================

    return Object.freeze({

        iniciarSesion,

        restaurarSesion,

        renovarSesion,

        obtenerAccessToken,

        cerrarSesion,

        invalidarSesion,

        obtenerEstado,

        obtenerIdentidadSesion,
        obtenerReferenciaSesion,


        suscribir,
        perteneceTokenSesionActual,

    });

}
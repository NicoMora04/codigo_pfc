import test from 'node:test';

import assert from 'node:assert/strict';

import {

    crearGestorSesiones

} from '../src/services/sessionManagerCore.js';


import {

    construirSesionDesdeRespuesta,
    calcularEsperaRetryAfter

} from '../src/utils/sessionUtils.js';


import {

    SESSION_STATES,
      MobileSessionError

} from '../src/utils/sessionErrors.js';


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const AHORA =
    Date.parse('2026-12-06T20:00:00Z');

const ID_USUARIO =
    '11111111-1111-4111-8111-111111111111';

const ID_SESION =
    '22222222-2222-4222-8222-222222222222';

const OTRA_SESION =
    '33333333-3333-4333-8333-333333333333';


function crearRespuesta(indice = 1) {

    return {

        token:
            `header.payload.firma${indice}`,

        refreshToken:
            indice.toString(16).repeat(64),

        tokenType:
            'Bearer',

        expiresIn:
            900,

        sesion: {

            id: ID_SESION,

            expiraEn:
                '2027-01-05T20:00:00Z',

            expiraAbsolutaEn:
                '2027-03-06T20:00:00Z'

        },

        user: {

            id: ID_USUARIO,

            email: 'sesiones@example.test',

            rol: 'VOLUNTARIO'

        }

    };

}


// ======================================================
// ENTORNO SIMULADO
// ======================================================

function crearEntorno() {

    let reloj = AHORA;

    let registro = null;

    let marca = null;


    const llamadas = [];

    const respuestas = {

        login: async () => crearRespuesta(1),

        refresh: async () => crearRespuesta(2),

        logout: async () => ({
            cerrada: true
        })

    };


    const storage = {

        async guardarSesion(sesion) {

            llamadas.push('guardarSesion');

            registro =
                structuredClone(sesion);

        },

        async obtenerSesion() {

            llamadas.push('obtenerSesion');

            return structuredClone(registro);

        },

        async eliminarSesion() {

            llamadas.push('eliminarSesion');

            registro = null;

        },

        async eliminarCredencialesLegacy() {

            llamadas.push('eliminarLegacy');

        },

        async marcarRenovacionPendiente(idSesion) {

            llamadas.push('marcarPendiente');

            marca = idSesion;

        },

        async obtenerRenovacionPendiente() {

            return marca;

        },

        async eliminarRenovacionPendiente() {

            llamadas.push('eliminarPendiente');

            marca = null;

        }

    };


    const transport = {

        async iniciarSesion(credenciales) {

            llamadas.push('login');

            return respuestas.login(
                credenciales
            );

        },

        async renovarSesion(refreshToken) {

            llamadas.push('refresh');

            return respuestas.refresh(
                refreshToken
            );

        },

        async cerrarSesion(refreshToken) {

            llamadas.push('logout');

            return respuestas.logout(
                refreshToken
            );

        }

    };


    const gestor = crearGestorSesiones({

        storage,

        transport,

        ahora: () => reloj

    });


    return {

        gestor,

        storage,

        transport,

        respuestas,

        llamadas,

        obtenerRegistro: () => registro,

        obtenerMarca: () => marca,

        avanzarReloj: ms => {

            reloj += ms;

        },

        establecerRegistro: valor => {

            registro = structuredClone(valor);

        },

        establecerMarca: valor => {

            marca = valor;

        }

    };

}


async function iniciar(entorno) {

    await entorno.gestor.iniciarSesion({

        email: 'sesiones@example.test',

        password: 'PasswordPrueba123'

    });

}


// ======================================================
// MS-01 - ESTADO INICIAL
// ======================================================

test('MS-01: el gestor comienza sin sesion', () => {

    const { gestor } = crearEntorno();

    assert.equal(

        gestor.obtenerEstado().estado,

        SESSION_STATES.SIN_SESION

    );

});


// ======================================================
// MS-02 - LOGIN
// ======================================================

test('MS-02: inicia y persiste una sesion valida', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.AUTENTICADA

    );


    assert.equal(

        entorno.obtenerRegistro().sesion.id,

        ID_SESION

    );


    assert.equal(

        entorno.obtenerRegistro().refreshToken,

        '1'.repeat(64)

    );

});


// ======================================================
// MS-03 - NO EXPONER CREDENCIALES
// ======================================================

test('MS-03: el estado publico no expone tokens', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    const estado =
        entorno.gestor.obtenerEstado();


    assert.equal(
        estado.accessToken,
        undefined
    );

    assert.equal(
        estado.refreshToken,
        undefined
    );

    assert.equal(
        estado.user.id,
        ID_USUARIO
    );

});


// ======================================================
// MS-04 - ACCESS TOKEN VIGENTE
// ======================================================

test('MS-04: devuelve el Access Token sin renovarlo innecesariamente', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    const token =
        await entorno.gestor.obtenerAccessToken();


    assert.equal(
        token,
        crearRespuesta(1).token
    );

    assert.equal(

        entorno.llamadas.includes('refresh'),

        false

    );

});


// ======================================================
// MS-05 - RENOVACION PREVENTIVA
// ======================================================

test('MS-05: renueva al alcanzar el margen de expiracion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.avanzarReloj(
        880000
    );


    const token =
        await entorno.gestor.obtenerAccessToken();


    assert.equal(
        token,
        crearRespuesta(2).token
    );


    assert.equal(

        entorno.obtenerRegistro().refreshToken,

        '2'.repeat(64)

    );

});


// ======================================================
// MS-06 - RENOVACION UNICA
// ======================================================

test('MS-06: varias solicitudes simultaneas comparten una renovacion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.avanzarReloj(
        900000
    );


    const resultados = await Promise.all(

        Array.from(

            { length: 10 },

            () =>
                entorno.gestor.obtenerAccessToken()

        )

    );


    assert.equal(

        entorno.llamadas.filter(
            llamada => llamada === 'refresh'
        ).length,

        1

    );


    assert.ok(

        resultados.every(

            token =>
                token === crearRespuesta(2).token

        )

    );

});


// ======================================================
// MS-07 - ORDEN DE PERSISTENCIA
// ======================================================

test('MS-07: registra la marca antes de consumir el Refresh Token', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.llamadas.length = 0;


    await entorno.gestor.renovarSesion();


    assert.deepEqual(

        entorno.llamadas,

        [

            'marcarPendiente',

            'refresh',

            'guardarSesion',

            'eliminarLegacy',

            'eliminarPendiente'

        ]

    );


    assert.equal(
        entorno.obtenerMarca(),
        null
    );

});


// ======================================================
// MS-08 - RESTAURACION
// ======================================================

test('MS-08: restaura una sesion previamente almacenada', async () => {

    const entorno = crearEntorno();


    entorno.establecerRegistro(

        construirSesionDesdeRespuesta(

            crearRespuesta(1),

            AHORA

        )

    );


    await entorno.gestor.restaurarSesion();


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.AUTENTICADA

    );


    assert.equal(

        await entorno.gestor.obtenerAccessToken(),

        crearRespuesta(1).token

    );

});


// ======================================================
// MS-09 - RESTAURACION SIN CREDENCIALES
// ======================================================

test('MS-09: restaurar sin credenciales mantiene el estado sin sesion', async () => {

    const entorno = crearEntorno();


    await entorno.gestor.restaurarSesion();


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.SIN_SESION

    );

});


// ======================================================
// MS-10 - RENOVACION INTERRUMPIDA
// ======================================================

test('MS-10: una marca persistida impide renovar tras reiniciar', async () => {

    const entorno = crearEntorno();


    entorno.establecerRegistro(

        construirSesionDesdeRespuesta(

            crearRespuesta(1),

            AHORA

        )

    );


    entorno.establecerMarca(
        ID_SESION
    );


    await entorno.gestor.restaurarSesion();


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.RENOVACION_INCIERTA

    );


    await assert.rejects(

        entorno.gestor.obtenerAccessToken(),

        {

            codigo: 'RENOVACION_INCIERTA'

        }

    );


    assert.equal(

        entorno.llamadas.includes('refresh'),

        false

    );

});


// ======================================================
// MS-11 - RESULTADO INCIERTO
// ======================================================

test('MS-11: un error de conexion durante refresh no provoca un segundo intento', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.refresh = async () => {

        throw new Error('Network Error');

    };


    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'RENOVACION_INCIERTA'

        }

    );


    assert.equal(

        entorno.obtenerMarca(),

        ID_SESION

    );


    assert.equal(

        entorno.obtenerRegistro().refreshToken,

        '1'.repeat(64)

    );


    await assert.rejects(

        entorno.gestor.obtenerAccessToken(),

        {

            codigo: 'RENOVACION_INCIERTA'

        }

    );


    assert.equal(

        entorno.llamadas.filter(
            llamada => llamada === 'refresh'
        ).length,

        1

    );

});


// ======================================================
// MS-12 - REVOCACION DEFINITIVA
// ======================================================

test('MS-12: elimina las credenciales cuando el backend confirma la revocacion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 401,

                data: {

                    codigo:
                        'SESION_REVOCADA'

                }

            }

        };

    };


    await assert.rejects(

        entorno.gestor.renovarSesion()

    );


    assert.equal(
        entorno.obtenerRegistro(),
        null
    );

    assert.equal(
        entorno.obtenerMarca(),
        null
    );

    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.SIN_SESION

    );

});


// ======================================================
// MS-13 - CUENTA BLOQUEADA
// ======================================================

test('MS-13: elimina la sesion ante un bloqueo confirmado', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 403,

                data: {

                    codigo:
                        'CUENTA_BLOQUEADA'

                }

            }

        };

    };


    await assert.rejects(

        entorno.gestor.renovarSesion()

    );


    assert.equal(

        entorno.gestor.obtenerEstado().ultimoError,

        'CUENTA_BLOQUEADA'

    );


    assert.equal(
        entorno.obtenerRegistro(),
        null
    );

});


// ======================================================
// MS-14 - LIMITE DE SOLICITUDES
// ======================================================

test('MS-14: una respuesta 429 conserva las credenciales', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 429

            }

        };

    };


  await assert.rejects(

    entorno.gestor.renovarSesion(),

    {

        codigo: 'RENOVACION_LIMITADA'

    }

);


    assert.equal(

        entorno.obtenerRegistro().refreshToken,

        '1'.repeat(64)

    );


    assert.equal(
        entorno.obtenerMarca(),
        null
    );


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.AUTENTICADA

    );

});


// ======================================================
// MS-15 - CIERRE VOLUNTARIO
// ======================================================

test('MS-15: el cierre revoca y elimina las credenciales locales', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    const resultado =
        await entorno.gestor.cerrarSesion();


    assert.deepEqual(

        resultado,

        {

            cerradaLocalmente: true,

            cierreRemotoRespondido: true

        }

    );


    assert.equal(
        entorno.obtenerRegistro(),
        null
    );


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.SIN_SESION

    );

});


// ======================================================
// MS-16 - CIERRE SIN CONECTIVIDAD
// ======================================================

test('MS-16: permite cerrar localmente aunque el backend no responda', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.logout = async () => {

        throw new Error('Network Error');

    };


    const resultado =
        await entorno.gestor.cerrarSesion();


    assert.equal(
        resultado.cerradaLocalmente,
        true
    );


    assert.equal(
        resultado.cierreRemotoRespondido,
        false
    );


    assert.equal(
        entorno.obtenerRegistro(),
        null
    );

});


// ======================================================
// MS-17 - CIERRE DURANTE RENOVACION
// ======================================================

test('MS-17: el cierre espera la renovacion y utiliza el nuevo Refresh Token', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    let resolverRefresh;

    let notificarInicio;


    const inicioRefresh =
        new Promise(resolve => {

            notificarInicio = resolve;

        });


    entorno.respuestas.refresh = () => {

        notificarInicio();


        return new Promise(resolve => {

            resolverRefresh = resolve;

        });

    };


    const renovacion =
        entorno.gestor.renovarSesion();


    await inicioRefresh;


    let tokenCierre;


    entorno.respuestas.logout =
        async refreshToken => {

            tokenCierre = refreshToken;

            return {

                cerrada: true

            };

        };


    const cierre =
        entorno.gestor.cerrarSesion();


    resolverRefresh(
        crearRespuesta(2)
    );


    await renovacion;

    await cierre;


    assert.equal(

        tokenCierre,

        '2'.repeat(64)

    );


    assert.equal(
        entorno.obtenerRegistro(),
        null
    );

});


// ======================================================
// MS-18 - CIERRE DUPLICADO
// ======================================================

test('MS-18: dos solicitudes de cierre ejecutan una sola operacion remota', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    await Promise.all([

        entorno.gestor.cerrarSesion(),

        entorno.gestor.cerrarSesion()

    ]);


    assert.equal(

        entorno.llamadas.filter(
            llamada => llamada === 'logout'
        ).length,

        1

    );

});


// ======================================================
// MS-19 - SOLICITUD ANTIGUA
// ======================================================

test('MS-19: una solicitud rechazada con un token anterior utiliza el nuevo sin renovar otra vez', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    await entorno.gestor.renovarSesion();


    const token =
        await entorno.gestor.obtenerAccessToken({

            forzarRenovacion: true,

            tokenRechazado:
                crearRespuesta(1).token

        });


    assert.equal(
        token,
        crearRespuesta(2).token
    );


    assert.equal(

        entorno.llamadas.filter(
            llamada => llamada === 'refresh'
        ).length,

        1

    );

});


// ======================================================
// MS-20 - INVALIDACION OBSOLETA
// ======================================================

test('MS-20: una respuesta de otra sesion no elimina la sesion actual', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    const resultado =
        await entorno.gestor.invalidarSesion({

            idSesion: OTRA_SESION

        });


    assert.equal(
        resultado,
        false
    );


    assert.equal(

        entorno.gestor.obtenerEstado().estado,

        SESSION_STATES.AUTENTICADA

    );

});


// ======================================================
// MS-21 - IDENTIDAD DE SESION
// ======================================================

test('MS-21: una renovacion conserva la identidad estable de la sesion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    const anterior =
        entorno.gestor.obtenerIdentidadSesion();


    await entorno.gestor.renovarSesion();


    assert.deepEqual(

        entorno.gestor.obtenerIdentidadSesion(),

        anterior

    );

});


// ======================================================
// MS-22 - FALLO DE PERSISTENCIA
// ======================================================

test('MS-22: si falla el almacenamiento de una rotacion no se habilita el nuevo token', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.storage.guardarSesion =
        async () => {

            throw new Error(
                'Error simulado de SecureStore'
            );

        };


    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'ERROR_ALMACENAMIENTO'

        }

    );


    assert.equal(

        entorno.obtenerMarca(),

        ID_SESION

    );


    await assert.rejects(

        entorno.gestor.obtenerAccessToken(),

        {

            codigo: 'ERROR_ALMACENAMIENTO'

        }

    );

});


// ======================================================
// MS-23 - RESPUESTA DE OTRA SESION
// ======================================================

test('MS-23: rechaza una renovacion que devuelve otra identidad de sesion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    entorno.respuestas.refresh = async () => {

        const respuesta =
            crearRespuesta(2);


        respuesta.sesion.id =
            OTRA_SESION;


        return respuesta;

    };


    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'RENOVACION_INCIERTA'

        }

    );


    assert.equal(

        entorno.obtenerRegistro().sesion.id,

        ID_SESION

    );

});


// ======================================================
// MS-24 - SUSCRIPCIONES
// ======================================================

test('MS-24: notifica cambios y permite cancelar la suscripcion', async () => {

    const entorno = crearEntorno();

    const estados = [];


    const cancelar =
        entorno.gestor.suscribir(

            estado => {

                estados.push(
                    estado.estado
                );

            }

        );


    await iniciar(entorno);


    assert.deepEqual(

        estados,

        [

            SESSION_STATES.AUTENTICANDO,

            SESSION_STATES.AUTENTICADA

        ]

    );


    cancelar();


    await entorno.gestor.cerrarSesion();


    assert.equal(
        estados.length,
        2
    );

});

// ======================================================
// MS-25 - RECONOCER ACCESS TOKEN INICIAL
// ======================================================

test('MS-25: reconoce el Access Token de la sesion actual', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(

            crearRespuesta(1).token

        ),

        true

    );

});


// ======================================================
// MS-26 - RECONOCER TOKENS DE UNA MISMA SESION
// ======================================================

test('MS-26: reconoce tokens anteriores despues de renovar la misma sesion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    await entorno.gestor.renovarSesion();


    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(

            crearRespuesta(1).token

        ),

        true

    );


    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(

            crearRespuesta(2).token

        ),

        true

    );

});


// ======================================================
// MS-27 - ELIMINAR TOKENS DE UNA SESION CERRADA
// ======================================================

test('MS-27: deja de reconocer tokens despues del cierre', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    await entorno.gestor.cerrarSesion();


    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(

            crearRespuesta(1).token

        ),

        false

    );

});


// ======================================================
// MS-28 - RECHAZAR TOKEN DESCONOCIDO
// ======================================================

test('MS-28: no reconoce un Access Token ajeno a la sesion actual', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);


    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(

            'header.payload.tokenDesconocido'

        ),

        false

    );

});

// ======================================================
// MS-29 - REFERENCIA ESTABLE
// ======================================================

test('MS-29: genera una referencia estable al iniciar sesion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        `session-ref:${ID_SESION}`

    );

});


// ======================================================
// MS-30 - RENOVACION
// ======================================================

test('MS-30: la referencia no cambia al renovar credenciales', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    const anterior =
        entorno.gestor.obtenerReferenciaSesion();

    await entorno.gestor.renovarSesion();

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        anterior

    );

});


// ======================================================
// MS-31 - RECONOCIMIENTO
// ======================================================

test('MS-31: reconoce la referencia como perteneciente a la sesion actual', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    const referencia =
        entorno.gestor.obtenerReferenciaSesion();

    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(
            referencia
        ),

        true

    );

});


// ======================================================
// MS-32 - CIERRE
// ======================================================

test('MS-32: el cierre elimina la referencia de la sesion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    const referencia =
        entorno.gestor.obtenerReferenciaSesion();

    await entorno.gestor.cerrarSesion();

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        null

    );

    assert.equal(

        entorno.gestor.perteneceTokenSesionActual(
            referencia
        ),

        false

    );

});


// ======================================================
// MS-33 - RESTAURACION
// ======================================================

test('MS-33: recupera la referencia estable al restaurar una sesion', async () => {

    const entorno = crearEntorno();

    entorno.establecerRegistro(

        construirSesionDesdeRespuesta(

            crearRespuesta(1),

            AHORA

        )

    );

    await entorno.gestor.restaurarSesion();

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        `session-ref:${ID_SESION}`

    );

});


// ======================================================
// MS-34 - RENOVACION INCIERTA
// ======================================================

test('MS-34: no entrega una referencia utilizable cuando la renovacion es incierta', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh = async () => {

        throw new Error('Network Error');

    };

    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'RENOVACION_INCIERTA'

        }

    );

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        null

    );

});

// ======================================================
// MS-35 - IDENTIDAD DURANTE EL CIERRE
// ======================================================

test('MS-35: oculta la identidad desde el inicio del cierre', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    let resolverCierre;

    entorno.respuestas.logout = () =>

        new Promise(resolve => {

            resolverCierre = resolve;

        });

    const cierre =
        entorno.gestor.cerrarSesion();

    assert.equal(

        entorno.gestor.obtenerIdentidadSesion(),

        null

    );

    while (!resolverCierre) {

        await Promise.resolve();

    }

    resolverCierre({
        cerrada: true
    });

    await cierre;

});


// ======================================================
// MS-36 - PROTECCION ANTE ELIMINACION INCOMPLETA
// ======================================================

test('MS-36: conserva la marca preventiva si falla la eliminacion de credenciales', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.storage.eliminarSesion =
        async () => {

            throw new Error(
                'Error simulado al eliminar SecureStore'
            );

        };

    await assert.rejects(

        entorno.gestor.cerrarSesion(),

        {
            codigo: 'ERROR_ALMACENAMIENTO'
        }

    );

    assert.equal(

        entorno.obtenerMarca(),

        ID_SESION

    );

    assert.equal(

        entorno.gestor.obtenerReferenciaSesion(),

        null

    );

});


// ======================================================
// MS-37 - IDENTIDAD DURANTE RENOVACION INCIERTA
// ======================================================

test('MS-37: oculta la identidad cuando no se conoce el resultado de una renovacion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh =
        async () => {

            throw new Error('Network Error');

        };

    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {
            codigo: 'RENOVACION_INCIERTA'
        }

    );

    assert.equal(

        entorno.gestor.obtenerIdentidadSesion(),

        null

    );

});


// ======================================================
// MS-38 - CIERRE DE SESION INCIERTA
// ======================================================

test('MS-38: permite cerrar una sesion cuya renovacion fue incierta', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh =
        async () => {

            throw new Error('Network Error');

        };

    await assert.rejects(

        entorno.gestor.renovarSesion()

    );

    const resultado =
        await entorno.gestor.cerrarSesion();

    assert.equal(

        resultado.cerradaLocalmente,

        true

    );

    assert.equal(

        entorno.obtenerMarca(),

        null

    );

    assert.equal(

        entorno.obtenerRegistro(),

        null

    );

});


// ======================================================
// MS-39 - LIMPIEZA NORMAL
// ======================================================

test('MS-39: marca la sesion antes de eliminar sus credenciales', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.llamadas.length = 0;

    await entorno.gestor.cerrarSesion();

    assert.deepEqual(

        entorno.llamadas,

      [

    'marcarPendiente',

    'logout',

    'marcarPendiente',

    'eliminarSesion',

    'eliminarLegacy',

    'eliminarPendiente'

]

    );

});


// ======================================================
// MS-40 - RETRY AFTER EN SEGUNDOS
// ======================================================

test('MS-40: interpreta Retry-After expresado en segundos', () => {

    assert.equal(

        calcularEsperaRetryAfter('30', AHORA),

        30000

    );

});


// ======================================================
// MS-41 - RETRY AFTER COMO FECHA
// ======================================================

test('MS-41: interpreta Retry-After expresado como fecha HTTP', () => {

    const fecha =
        new Date(AHORA + 45000).toUTCString();

    assert.equal(

        calcularEsperaRetryAfter(fecha, AHORA),

        45000

    );

});


// ======================================================
// MS-42 - RETRY AFTER INVALIDO
// ======================================================

test('MS-42: utiliza una espera preventiva ante un encabezado invalido', () => {

    assert.equal(

        calcularEsperaRetryAfter('invalido', AHORA),

        60000

    );

});


// ======================================================
// MS-43 - IMPEDIR RENOVACIONES DURANTE LA ESPERA
// ======================================================

test('MS-43: no vuelve a consumir el Refresh Token durante Retry-After', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 429,

                headers: {

                    'retry-after': '30'

                }

            }

        };

    };

    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'RENOVACION_LIMITADA'

        }

    );

    await assert.rejects(

        entorno.gestor.renovarSesion(),

        {

            codigo: 'RENOVACION_LIMITADA'

        }

    );

    assert.equal(

        entorno.llamadas.filter(

            llamada => llamada === 'refresh'

        ).length,

        1

    );

    assert.equal(

        entorno.obtenerRegistro().refreshToken,

        '1'.repeat(64)

    );

});


// ======================================================
// MS-44 - RENOVAR DESPUES DE LA ESPERA
// ======================================================

test('MS-44: permite renovar una vez finalizado Retry-After', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 429,

                headers: {

                    'retry-after': '30'

                }

            }

        };

    };

    await assert.rejects(

        entorno.gestor.renovarSesion()

    );

    entorno.avanzarReloj(30000);

    entorno.respuestas.refresh =
        async () => crearRespuesta(2);

    const token =
        await entorno.gestor.renovarSesion();

    assert.equal(

        token,

        crearRespuesta(2).token

    );

    assert.equal(

        entorno.obtenerMarca(),

        null

    );

});


// ======================================================
// MS-45 - ACCESS TOKEN VIGENTE DURANTE LA ESPERA
// ======================================================

test('MS-45: conserva el uso de un Access Token vigente durante la limitacion', async () => {

    const entorno = crearEntorno();

    await iniciar(entorno);

    entorno.respuestas.refresh = async () => {

        throw {

            response: {

                status: 429,

                headers: {

                    'retry-after': '30'

                }

            }

        };

    };

    await assert.rejects(

        entorno.gestor.renovarSesion()

    );

    const token =
        await entorno.gestor.obtenerAccessToken();

    assert.equal(

        token,

        crearRespuesta(1).token

    );

    assert.equal(

        entorno.llamadas.filter(

            llamada => llamada === 'refresh'

        ).length,

        1

    );

});

test(
    'MS-46: una solicitud anterior no permite utilizar una sesion expirada',
    async () => {

        const entorno = crearEntorno();

        entorno.respuestas.login = async () => {

            const respuesta = crearRespuesta(1);

            respuesta.sesion.expiraEn =
                new Date(
                    AHORA + 120000
                ).toISOString();

            return respuesta;

        };

        entorno.respuestas.refresh = async () => {

            const respuesta = crearRespuesta(2);

            respuesta.sesion.expiraEn =
                new Date(
                    AHORA + 120000
                ).toISOString();

            return respuesta;

        };

        await iniciar(entorno);

        await entorno.gestor.renovarSesion();

        entorno.avanzarReloj(120001);

        await assert.rejects(

            entorno.gestor.obtenerAccessToken({

                forzarRenovacion: true,

                tokenRechazado:
                    crearRespuesta(1).token

            }),

            {

                codigo: 'SESION_EXPIRADA'

            }

        );

        assert.equal(

            entorno.obtenerRegistro(),

            null

        );

        assert.equal(

            entorno.gestor.obtenerIdentidadSesion(),

            null

        );

    }
);

test(
    'MS-47: registra una marca preventiva antes de persistir el login',
    async () => {

        const entorno = crearEntorno();

        await iniciar(entorno);

        assert.deepEqual(

            entorno.llamadas,

            [

                'login',

                'marcarPendiente',

                'guardarSesion',

                'eliminarLegacy',

                'eliminarPendiente'

            ]

        );

        assert.equal(

            entorno.obtenerMarca(),

            null

        );

    }
);

test(
    'MS-48: conserva la marca si falla parcialmente la persistencia inicial',
    async () => {

        const entorno = crearEntorno();

        entorno.storage.eliminarCredencialesLegacy =
            async () => {

                throw new Error(
                    'Fallo simulado de almacenamiento'
                );

            };

        await assert.rejects(

            iniciar(entorno),

            {

                codigo: 'ERROR_ALMACENAMIENTO'

            }

        );

        assert.equal(

            entorno.obtenerMarca(),

            ID_SESION

        );

        assert.equal(

            entorno.gestor.obtenerReferenciaSesion(),

            null

        );

        assert.equal(

            entorno.gestor.obtenerEstado().autenticada,

            false

        );

        assert.ok(

            entorno.llamadas.includes('logout')

        );

    }
);
test(
    'MS-49: intenta eliminar las credenciales aunque falle la marca preventiva',
    async () => {

        const entorno = crearEntorno();

        await iniciar(entorno);

        entorno.storage.marcarRenovacionPendiente =
            async () => {

                throw new Error(
                    'No se pudo guardar la marca'
                );

            };

        const resultado =
            await entorno.gestor.cerrarSesion();

        assert.equal(

            resultado.cerradaLocalmente,

            true

        );

        assert.equal(

            entorno.obtenerRegistro(),

            null

        );

        assert.equal(

            entorno.gestor.obtenerReferenciaSesion(),

            null

        );

    }
);
test(
    'MS-50: el estado deja de indicar autenticacion al solicitar el cierre',
    async () => {

        const entorno = crearEntorno();

        await iniciar(entorno);

        const cierre =
            entorno.gestor.cerrarSesion();

        assert.equal(

            entorno.gestor.obtenerEstado().autenticada,

            false

        );

        await cierre;

    }
);

test(
    'MS-51: los errores personalizados no conservan credenciales de Axios',
    () => {

        const causa = {

            name: 'AxiosError',

            code: 'ECONNABORTED',

            config: {

                headers: {

                    Authorization:
                        'Bearer token-sensible-de-prueba'

                },

                data: {

                    password:
                        'password-sensible-de-prueba',

                    refreshToken:
                        'refresh-sensible-de-prueba'

                }

            },

            response: {

                status: 503

            }

        };

        const error =
            new MobileSessionError(

                'ERROR_PRUEBA',

                'Error de prueba',

                causa

            );

        const serializado =
            JSON.stringify(error);

        assert.equal(

            serializado.includes(
                'token-sensible-de-prueba'
            ),

            false

        );

        assert.equal(

            serializado.includes(
                'password-sensible-de-prueba'
            ),

            false

        );

        assert.equal(

            serializado.includes(
                'refresh-sensible-de-prueba'
            ),

            false

        );

        assert.equal(

            error.causa.estadoHttp,

            503

        );

        assert.equal(

            error.causa.codigo,

            'ECONNABORTED'

        );

    }
);
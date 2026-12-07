import test from 'node:test';

import assert from 'node:assert/strict';

import { AxiosError } from 'axios';

import {
    crearClienteApi
} from '../src/services/apiClientFactory.js';

import {
    crearGestorSesiones
} from '../src/services/sessionManagerCore.js';


const BASE_URL = 'http://localhost:3000';

const AHORA =
    Date.parse('2026-12-06T20:00:00Z');

const ID_USUARIO =
    '11111111-1111-4111-8111-111111111111';

const ID_SESION =
    '22222222-2222-4222-8222-222222222222';


function crearRespuestaSesion(indice) {

    return {

        token: `header.payload.firma${indice}`,

        refreshToken:
            indice.toString(16).repeat(64),

        tokenType: 'Bearer',

        expiresIn: 900,

        sesion: {

            id: ID_SESION,

            expiraEn:
                '2027-01-05T20:00:00Z',

            expiraAbsolutaEn:
                '2027-03-06T20:00:00Z'

        },

        user: {

            id: ID_USUARIO,

            email: 'integracion@example.test',

            rol: 'VOLUNTARIO'

        }

    };

}


function respuestaHttp(config, data) {

    return {

        config,

        data,

        status: 200,

        statusText: 'OK',

        headers: {}

    };

}


function errorHttp(config, status, codigo) {

    const response = {

        config,

        status,

        statusText: 'Error',

        headers: {},

        data: {

            codigo,

            error: 'Error simulado'

        }

    };

    return new AxiosError(

        'Error HTTP simulado',

        AxiosError.ERR_BAD_REQUEST,

        config,

        null,

        response

    );

}


async function crearEntorno(adapter) {

    let registro = null;

    let marca = null;

    let reloj = AHORA;

    let renovaciones = 0;

    const storage = {

        async guardarSesion(valor) {

            registro = structuredClone(valor);

        },

        async obtenerSesion() {

            return structuredClone(registro);

        },

        async eliminarSesion() {

            registro = null;

        },

        async eliminarCredencialesLegacy() {},

        async marcarRenovacionPendiente(id) {

            marca = id;

        },

        async obtenerRenovacionPendiente() {

            return marca;

        },

        async eliminarRenovacionPendiente() {

            marca = null;

        }

    };

    const transport = {

        async iniciarSesion() {

            return crearRespuestaSesion(1);

        },

        async renovarSesion() {

            renovaciones += 1;

            return crearRespuestaSesion(
                renovaciones + 1
            );

        },

        async cerrarSesion() {

            return { cerrada: true };

        }

    };

    const gestor = crearGestorSesiones({

        storage,

        transport,

        ahora: () => reloj

    });

    await gestor.iniciarSesion({

        email: 'integracion@example.test',

        password: 'PasswordPrueba123'

    });

    const cliente = crearClienteApi({

        gestor,

        baseURL: BASE_URL,

        adapter

    });

    return {

        cliente,

        gestor,

        obtenerRenovaciones: () => renovaciones,

        obtenerRegistro: () => registro,

        avanzarReloj: ms => {

            reloj += ms;

        }

    };

}


function configuracionProtegida(gestor) {

    return {

        headers: {

            Authorization:

                `Bearer ${gestor.obtenerReferenciaSesion()}`

        }

    };

}


// ======================================================
// HTTP-INT-01 - SOLICITUD PROTEGIDA
// ======================================================

test('HTTP-INT-01: Axios sustituye la referencia por el JWT vigente', async () => {

    let authorization;

    const entorno = await crearEntorno(
        async config => {

            authorization =
                config.headers.get('Authorization');

            return respuestaHttp(
                config,
                { ok: true }
            );

        }
    );

    const response = await entorno.cliente.get(

        `${BASE_URL}/api/auth/perfil-protegido`,

        configuracionProtegida(entorno.gestor)

    );

    assert.equal(response.status, 200);

    assert.equal(

        authorization,

        'Bearer header.payload.firma1'

    );

});


// ======================================================
// HTTP-INT-02 - SOLICITUD PUBLICA
// ======================================================

test('HTTP-INT-02: Axios no agrega credenciales a una solicitud publica', async () => {

    let authorization;

    const entorno = await crearEntorno(
        async config => {

            authorization =
                config.headers.get('Authorization');

            return respuestaHttp(config, { ok: true });

        }
    );

    await entorno.cliente.get(
        `${BASE_URL}/api/publico`
    );

    assert.ok(!authorization);

});


// ======================================================
// HTTP-INT-03 - RENOVACION AUTOMATICA
// ======================================================

test('HTTP-INT-03: Axios utiliza el nuevo JWT cuando el anterior expira', async () => {

    let authorization;

    const entorno = await crearEntorno(
        async config => {

            authorization =
                config.headers.get('Authorization');

            return respuestaHttp(config, { ok: true });

        }
    );

    entorno.avanzarReloj(900000);

    await entorno.cliente.get(

        `${BASE_URL}/api/auth/perfil-protegido`,

        configuracionProtegida(entorno.gestor)

    );

    assert.equal(
        entorno.obtenerRenovaciones(),
        1
    );

    assert.equal(

        authorization,

        'Bearer header.payload.firma2'

    );

});


// ======================================================
// HTTP-INT-04 - RENOVACION CONCURRENTE
// ======================================================

test('HTTP-INT-04: diez solicitudes Axios comparten una sola renovacion', async () => {

    const tokens = [];

    const entorno = await crearEntorno(
        async config => {

            tokens.push(
                config.headers.get('Authorization')
            );

            return respuestaHttp(config, { ok: true });

        }
    );

    entorno.avanzarReloj(900000);

    await Promise.all(

        Array.from({ length: 10 }, () =>

            entorno.cliente.get(

                `${BASE_URL}/api/auth/perfil-protegido`,

                configuracionProtegida(entorno.gestor)

            )

        )

    );

    assert.equal(
        entorno.obtenerRenovaciones(),
        1
    );

    assert.equal(tokens.length, 10);

    assert.ok(

        tokens.every(token =>

            token === 'Bearer header.payload.firma2'

        )

    );

});


// ======================================================
// HTTP-INT-05 - REINTENTO DE UNA OPERACION
// ======================================================

test('HTTP-INT-05: conserva el cuerpo de una operacion al renovar y reintentar', async () => {

    const llamadas = [];

    const entorno = await crearEntorno(
        async config => {

            llamadas.push({

                token:
                    config.headers.get('Authorization'),

                datos:
                    typeof config.data === 'string'
                        ? JSON.parse(config.data)
                        : config.data

            });

            if (llamadas.length === 1) {

                throw errorHttp(

                    config,

                    401,

                    'ACCESS_TOKEN_EXPIRADO'

                );

            }

            return respuestaHttp(config, { ok: true });

        }
    );

    const datos = {

        comentario: 'Prueba de integracion',

        puntuacion: 5

    };

    await entorno.cliente.post(

        `${BASE_URL}/api/calificaciones`,

        datos,

        configuracionProtegida(entorno.gestor)

    );

    assert.equal(llamadas.length, 2);

    assert.deepEqual(llamadas[0].datos, datos);

    assert.deepEqual(llamadas[1].datos, datos);

    assert.equal(

        llamadas[1].token,

        'Bearer header.payload.firma2'

    );

    assert.equal(
        entorno.obtenerRenovaciones(),
        1
    );

});


// ======================================================
// HTTP-INT-06 - REVOCACION
// ======================================================

test('HTTP-INT-06: una revocacion invalida la sesion real del gestor', async () => {

    const entorno = await crearEntorno(
        async config => {

            throw errorHttp(

                config,

                401,

                'SESION_REVOCADA'

            );

        }
    );

    await assert.rejects(

        entorno.cliente.get(

            `${BASE_URL}/api/auth/perfil-protegido`,

            configuracionProtegida(entorno.gestor)

        ),

        {

            codigo: 'SESION_FINALIZADA'

        }

    );

    assert.equal(
        entorno.obtenerRegistro(),
        null
    );

    assert.equal(
        entorno.gestor.obtenerEstado().autenticada,
        false
    );

});


// ======================================================
// HTTP-INT-07 - RESTRICCION FUNCIONAL
// ======================================================

test('HTTP-INT-07: un 403 funcional no finaliza la sesion', async () => {

    const entorno = await crearEntorno(
        async config => {

            throw errorHttp(

                config,

                403,

                'OPERACION_NO_PERMITIDA'

            );

        }
    );

    await assert.rejects(

        entorno.cliente.get(

            `${BASE_URL}/api/oportunidades`,

            configuracionProtegida(entorno.gestor)

        ),

        error => error.response?.status === 403

    );

    assert.equal(

        entorno.gestor.obtenerEstado().autenticada,

        true

    );

    assert.equal(

        entorno.obtenerRenovaciones(),

        0

    );

});


// ======================================================
// HTTP-INT-08 - PROTEGER CREDENCIALES
// ======================================================

test('HTTP-INT-08: impide enviar credenciales a un servidor externo', async () => {

    let solicitudes = 0;

    const entorno = await crearEntorno(
        async config => {

            solicitudes += 1;

            return respuestaHttp(config, { ok: true });

        }
    );

    await assert.rejects(

        entorno.cliente.get(

            'https://externo.example.test/api/datos',

            configuracionProtegida(entorno.gestor)

        ),

        {

            codigo: 'DESTINO_AUTENTICACION_INVALIDO'

        }

    );

    assert.equal(solicitudes, 0);

});
test(
    'HTTP-INT-09: descarta una respuesta recibida despues del cierre de sesion',
    async () => {

        let resolverRespuesta;

        let notificarInicio;

        const inicioSolicitud =
            new Promise(resolve => {

                notificarInicio = resolve;

            });

        const entorno = await crearEntorno(
            config => {

                return new Promise(resolve => {

                    resolverRespuesta = () => resolve(

                        respuestaHttp(config, {

                            datos: 'informacion privada'

                        })

                    );

                    notificarInicio();

                });

            }
        );

        const solicitud = entorno.cliente.get(

            `${BASE_URL}/api/auth/perfil-protegido`,

            configuracionProtegida(entorno.gestor)

        );

        const comprobacion = assert.rejects(

            solicitud,

            {

                codigo: 'SOLICITUD_SESION_OBSOLETA'

            }

        );

        await inicioSolicitud;

        await entorno.gestor.cerrarSesion();

        resolverRespuesta();

        await comprobacion;

    }
);
test(
    'HTTP-INT-10: no reintenta indefinidamente una solicitud rechazada por expiracion',
    async () => {

        let solicitudes = 0;

        const entorno = await crearEntorno(
            async config => {

                solicitudes += 1;

                throw errorHttp(

                    config,

                    401,

                    'ACCESS_TOKEN_EXPIRADO'

                );

            }
        );

        await assert.rejects(

            entorno.cliente.get(

                `${BASE_URL}/api/auth/perfil-protegido`,

                configuracionProtegida(entorno.gestor)

            ),

            {

                codigo: 'ACCESS_TOKEN_REINTENTO_AGOTADO'

            }

        );

        assert.equal(solicitudes, 2);

        assert.equal(

            entorno.obtenerRenovaciones(),

            1

        );

        assert.equal(

            entorno.gestor.obtenerEstado().autenticada,

            true

        );

    }
);
test(
    'HTTP-INT-11: no repite automaticamente una operacion con resultado incierto',
    async () => {

        let solicitudes = 0;

        const entorno = await crearEntorno(
            async config => {

                solicitudes += 1;

                throw new AxiosError(

                    'Timeout simulado',

                    'ECONNABORTED',

                    config

                );

            }
        );

        await assert.rejects(

            entorno.cliente.post(

                `${BASE_URL}/api/inscripciones`,

                {

                    id_oportunidad: 'oportunidad-prueba'

                },

                configuracionProtegida(entorno.gestor)

            ),

            {

                code: 'ECONNABORTED'

            }

        );

        assert.equal(solicitudes, 1);

        assert.equal(

            entorno.obtenerRenovaciones(),

            0

        );

        assert.equal(

            entorno.gestor.obtenerEstado().autenticada,

            true

        );

    }
);
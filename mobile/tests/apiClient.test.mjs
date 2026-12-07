import test from 'node:test';

import assert from 'node:assert/strict';

import {

    crearControladoresApi,

    esDestinoBackend,

    esMismaIdentidadSesion,

    extraerBearerToken

} from '../src/services/apiClientCore.js';


// ======================================================
// CONSTANTES
// ======================================================

const BASE_URL =
    'http://localhost:3000';

const TOKEN_A = 'header.payload.firmaA';

const TOKEN_B = 'header.payload.firmaB';

const TOKEN_C = 'header.payload.firmaC';


const IDENTIDAD_A = {

    idSesion: 'sesion-A',

    idUsuario: 'usuario-A'

};


const IDENTIDAD_B = {

    idSesion: 'sesion-B',

    idUsuario: 'usuario-B'

};


// ======================================================
// ENTORNO SIMULADO
// ======================================================

function crearEntorno() {

    let identidad = {
        ...IDENTIDAD_A
    };

    let tokenActual = TOKEN_A;


    const llamadas = [];

    const tokensReconocidos =
        new Set([TOKEN_A]);


    const gestor = {

        obtenerIdentidadSesion() {

            return identidad
                ? { ...identidad }
                : null;

        },


        perteneceTokenSesionActual(token) {

            return tokensReconocidos.has(token);

        },


        async obtenerAccessToken(opciones = {}) {

            llamadas.push({

                tipo: 'obtenerAccessToken',

                opciones

            });


            if (opciones.forzarRenovacion) {

                tokenActual = TOKEN_B;

                tokensReconocidos.add(TOKEN_B);

            }


            return tokenActual;

        },


        async invalidarSesion(opciones) {

            llamadas.push({

                tipo: 'invalidarSesion',

                opciones

            });


            identidad = null;

            tokensReconocidos.clear();

            return true;

        }

    };


    const controladores =
        crearControladoresApi({

            gestor,

            baseURL: BASE_URL,

            reenviarSolicitud: async config => {

                llamadas.push({

                    tipo: 'reenviar',

                    config

                });


                return {

                    status: 200,

                    config,

                    data: {
                        ok: true
                    }

                };

            }

        });


    return {

        gestor,

        controladores,

        llamadas,

        cambiarIdentidad(nuevaIdentidad) {

            identidad = nuevaIdentidad;

            tokensReconocidos.clear();

            tokensReconocidos.add(TOKEN_C);

            tokenActual = TOKEN_C;

        },


        renovarToken() {

            tokenActual = TOKEN_B;

            tokensReconocidos.add(TOKEN_B);

        }

    };

}


function crearSolicitudProtegida(
    token = TOKEN_A
) {

    return {

        url:
            `${BASE_URL}/api/auth/perfil-protegido`,

        method: 'get',

        headers: {

            Authorization:
                `Bearer ${token}`

        }

    };

}


function crearError(config, status, codigo) {

    const error =
        new Error('Error HTTP simulado');


    error.config = config;


    error.response = {

        status,

        data: {
            codigo
        }

    };


    return error;

}


// ======================================================
// API-01
// ======================================================

test('API-01: reconoce solicitudes dirigidas al backend', () => {

    assert.equal(

        esDestinoBackend({

            url: `${BASE_URL}/api/auth/login`

        }, BASE_URL),

        true

    );

});


// ======================================================
// API-02
// ======================================================

test('API-02: rechaza un origen externo', () => {

    assert.equal(

        esDestinoBackend({

            url:
                'https://servidor-externo.example/api/auth'

        }, BASE_URL),

        false

    );

});


// ======================================================
// API-03
// ======================================================

test('API-03: rechaza rutas fuera de la API', () => {

    assert.equal(

        esDestinoBackend({

            url: `${BASE_URL}/api-falsa`

        }, BASE_URL),

        false

    );

});


// ======================================================
// API-04
// ======================================================

test('API-04: extrae correctamente el Bearer Token', () => {

    assert.equal(

        extraerBearerToken(
            `Bearer ${TOKEN_A}`
        ),

        TOKEN_A

    );


    assert.equal(

        extraerBearerToken('Basic prueba'),

        null

    );

});


// ======================================================
// API-05
// ======================================================

test('API-05: compara la identidad estable de una sesion', () => {

    assert.equal(

        esMismaIdentidadSesion(

            IDENTIDAD_A,

            { ...IDENTIDAD_A }

        ),

        true

    );


    assert.equal(

        esMismaIdentidadSesion(

            IDENTIDAD_A,

            IDENTIDAD_B

        ),

        false

    );

});


// ======================================================
// API-06
// ======================================================

test('API-06: una solicitud publica no consulta credenciales', async () => {

    const entorno = crearEntorno();


    const config = {

        url:
            `${BASE_URL}/api/tipos-actividad`,

        method: 'get'

    };


    const resultado =
        await entorno.controladores
            .prepararSolicitud(config);


    assert.equal(
        resultado,
        config
    );


    assert.equal(
        entorno.llamadas.length,
        0
    );

});


// ======================================================
// API-07
// ======================================================

test('API-07: incorpora el Access Token vigente', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    assert.equal(

        config.headers.Authorization,

        `Bearer ${TOKEN_A}`

    );


    assert.deepEqual(

        config._identidadSesion,

        IDENTIDAD_A

    );

});


// ======================================================
// API-08
// ======================================================

test('API-08: sustituye un token anterior por el token renovado de la misma sesion', async () => {

    const entorno = crearEntorno();


    entorno.renovarToken();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida(TOKEN_A)

            );


    assert.equal(

        config.headers.Authorization,

        `Bearer ${TOKEN_B}`

    );

});


// ======================================================
// API-09
// ======================================================

test('API-09: rechaza credenciales pertenecientes a otra sesion', async () => {

    const entorno = crearEntorno();


    entorno.cambiarIdentidad(
        IDENTIDAD_B
    );


    await assert.rejects(

        entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida(TOKEN_A)

            ),

        {

            codigo:
                'SOLICITUD_SESION_OBSOLETA'

        }

    );

});


// ======================================================
// API-10
// ======================================================

test('API-10: rechaza una solicitud protegida sin sesion activa', async () => {

    const entorno = crearEntorno();


    entorno.cambiarIdentidad(null);


    await assert.rejects(

        entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            ),

        {

            codigo: 'SIN_SESION'

        }

    );

});


// ======================================================
// API-11
// ======================================================

test('API-11: no envia credenciales a servidores externos', async () => {

    const entorno = crearEntorno();


    const config =
        crearSolicitudProtegida();


    config.url =
        'https://externo.example/api/perfil';


    await assert.rejects(

        entorno.controladores
            .prepararSolicitud(config),

        {

            codigo:
                'DESTINO_AUTENTICACION_INVALIDO'

        }

    );

});


// ======================================================
// API-12
// ======================================================

test('API-12: permite declarar una solicitud protegida sin Bearer manual', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud({

                url:
                    `${BASE_URL}/api/auth/mi-voluntario`,

                requiereAutenticacion: true

            });


    assert.equal(

        config.headers.Authorization,

        `Bearer ${TOKEN_A}`

    );

});


// ======================================================
// API-13
// ======================================================

test('API-13: renueva y reintenta ante ACCESS_TOKEN_EXPIRADO', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    const error = crearError(

        config,

        401,

        'ACCESS_TOKEN_EXPIRADO'

    );


    const resultado =
        await entorno.controladores
            .procesarError(error);


    assert.equal(
        resultado.status,
        200
    );


    assert.equal(

        resultado.config.headers.Authorization,

        `Bearer ${TOKEN_B}`

    );


    assert.equal(

        resultado.config._reintentoSesion,

        true

    );


    assert.equal(

        entorno.llamadas.filter(

            llamada =>
                llamada.tipo === 'reenviar'

        ).length,

        1

    );

});


// ======================================================
// API-14
// ======================================================

test('API-14: impide un segundo reintento por expiracion', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    config._reintentoSesion = true;


    const error = crearError(

        config,

        401,

        'ACCESS_TOKEN_EXPIRADO'

    );


await assert.rejects(

    entorno.controladores.procesarError(error),

    {

        codigo:
            'ACCESS_TOKEN_REINTENTO_AGOTADO'

    }

);

    assert.equal(

        entorno.llamadas.filter(

            llamada =>
                llamada.tipo === 'reenviar'

        ).length,

        0

    );

});


// ======================================================
// API-15
// ======================================================

test('API-15: invalida una sesion revocada por el backend', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    const error = crearError(

        config,

        401,

        'SESION_REVOCADA'

    );


    await assert.rejects(

        entorno.controladores.procesarError(error),
           {

        codigo: 'SESION_FINALIZADA'

    }

        

    );


    const invalidacion =
        entorno.llamadas.find(

            llamada =>
                llamada.tipo === 'invalidarSesion'

        );


    assert.deepEqual(

        invalidacion.opciones,

        {

            idSesion: IDENTIDAD_A.idSesion,

            codigo: 'SESION_REVOCADA'

        }

    );

});


// ======================================================
// API-16
// ======================================================

test('API-16: invalida la sesion ante un bloqueo administrativo', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    await assert.rejects(

        entorno.controladores.procesarError(

            crearError(

                config,

                403,

                'CUENTA_BLOQUEADA'

            )

        )
        ,
           {

        codigo: 'SESION_FINALIZADA'

    }


    );


    assert.equal(

        entorno.gestor.obtenerIdentidadSesion(),

        null

    );

});


// ======================================================
// API-17
// ======================================================

test('API-17: un error funcional 403 no elimina la sesion', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    await assert.rejects(

        entorno.controladores.procesarError(

            crearError(

                config,

                403,

                'ACCESO_NO_PERMITIDO'

            )

        )

    );


    assert.deepEqual(

        entorno.gestor.obtenerIdentidadSesion(),

        IDENTIDAD_A

    );

});


// ======================================================
// API-18
// ======================================================

test('API-18: no reintenta automaticamente una respuesta 429', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    await assert.rejects(

        entorno.controladores.procesarError(

            crearError(config, 429)

        )

    );


    assert.equal(

        entorno.llamadas.some(

            llamada =>
                llamada.tipo === 'reenviar'

        ),

        false

    );

});


// ======================================================
// API-19
// ======================================================

test('API-19: un error de conexion no provoca reenvio automatico', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    const error =
        new Error('Network Error');

    error.config = config;


    await assert.rejects(

        entorno.controladores.procesarError(error)

    );


    assert.equal(

        entorno.llamadas.some(

            llamada =>
                llamada.tipo === 'reenviar'

        ),

        false

    );

});


// ======================================================
// API-20
// ======================================================

test('API-20: descarta una respuesta exitosa de una sesion anterior', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    entorno.cambiarIdentidad(
        IDENTIDAD_B
    );


    assert.throws(

        () => entorno.controladores
            .procesarRespuesta({

                config,

                status: 200

            }),

        {

            codigo:
                'SOLICITUD_SESION_OBSOLETA'

        }

    );

});


// ======================================================
// API-21
// ======================================================

test('API-21: un error de una sesion anterior no invalida la nueva', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    entorno.cambiarIdentidad(
        IDENTIDAD_B
    );


    await assert.rejects(

        entorno.controladores.procesarError(

            crearError(

                config,

                401,

                'SESION_REVOCADA'

            )

        ),

        {

            codigo:
                'SOLICITUD_SESION_OBSOLETA'

        }

    );


    assert.deepEqual(

        entorno.gestor.obtenerIdentidadSesion(),

        IDENTIDAD_B

    );

});


// ======================================================
// API-22
// ======================================================

test('API-22: conserva el contenido y encabezados de solicitudes multipart', async () => {

    const entorno = crearEntorno();


    const formulario = new FormData();

    formulario.append(
        'descripcion',
        'Imagen institucional'
    );


    const config =
        crearSolicitudProtegida();


    config.method = 'post';

    config.data = formulario;

    config.headers['Content-Type'] =
        'multipart/form-data';


    const resultado =
        await entorno.controladores
            .prepararSolicitud(config);


    assert.equal(

        resultado.data,

        formulario

    );


    assert.equal(

        resultado.headers['Content-Type'],

        'multipart/form-data'

    );

});


// ======================================================
// API-23
// ======================================================

test('API-23: rechaza una solicitud si cambia la identidad durante la renovacion', async () => {

    const entorno = crearEntorno();


    entorno.gestor.obtenerAccessToken =
        async () => {

            entorno.cambiarIdentidad(
                IDENTIDAD_B
            );

            return TOKEN_C;

        };


    await assert.rejects(

        entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            ),

        {

            codigo:
                'SOLICITUD_SESION_OBSOLETA'

        }

    );

});


// ======================================================
// API-24
// ======================================================

test('API-24: entrega normalmente una respuesta de la sesion actual', async () => {

    const entorno = crearEntorno();


    const config =
        await entorno.controladores
            .prepararSolicitud(

                crearSolicitudProtegida()

            );


    const respuesta = {

        status: 200,

        config,

        data: {
            resultado: 'correcto'
        }

    };


    assert.equal(

        entorno.controladores
            .procesarRespuesta(respuesta),

        respuesta

    );

});

// ======================================================
// API-25 - REFERENCIA ESTABLE
// ======================================================

test('API-25: sustituye la referencia estable por un Access Token real', async () => {

    const entorno = crearEntorno();

    const referencia =
        `session-ref:${IDENTIDAD_A.idSesion}`;

    entorno.gestor.perteneceTokenSesionActual =
        token => token === referencia;

    const config =
        crearSolicitudProtegida(
            referencia
        );

    const resultado =
        await entorno.controladores
            .prepararSolicitud(config);

    assert.equal(

        resultado.headers.Authorization,

        `Bearer ${TOKEN_A}`

    );

    assert.equal(

        resultado.headers.Authorization.includes(
            'session-ref:'
        ),

        false

    );

});
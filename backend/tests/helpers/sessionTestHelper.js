const { randomUUID } = require('node:crypto');

const jwt = require('jsonwebtoken');

const {
    generarAccessToken
} = require('../../src/utils/sessionTokens');

const {
    obtenerConfiguracionSesiones
} = require('../../src/config/session');


// ======================================================
// INFRAESTRUCTURA DE AUTENTICACION PARA PRUEBAS
// AUTH-01.F5
// ======================================================

const JWT_SECRET_PRUEBAS =
    'voluntariado-auth-01-secret-exclusivo-de-pruebas-2026';

    const sesionesPrueba = new Map();

// ======================================================
// 1. CONFIGURAR ENTORNO
// ======================================================

function configurarAutenticacionPruebas() {

    if (process.env.NODE_ENV !== 'test') {

        throw new Error(
            'Este auxiliar solo puede utilizarse en pruebas'
        );

    }

    process.env.JWT_SECRET =
        JWT_SECRET_PRUEBAS;

}


// ======================================================
// 2. GENERAR ACCESS TOKEN VALIDO
// ======================================================

function generarTokenPrueba({

    id = randomUUID(),

    rol = 'VOLUNTARIO',

    idSesion = randomUUID(),

} = {}) {

    const token = generarAccessToken({

        idUsuario: id,

        rol,

        idSesion

    });

    sesionesPrueba.set(idSesion, {

        idUsuario: id,

        idSesion,

        rol

    });

    return token;

}

// ======================================================
// 3. GENERAR TOKEN EXPIRADO
//
// Exclusivamente para pruebas negativas.
// ======================================================

function generarTokenExpiradoPrueba({

    id = randomUUID(),

    rol = 'VOLUNTARIO',

    idSesion = randomUUID(),

} = {}) {

    const configuracion =
        obtenerConfiguracionSesiones();

    return jwt.sign(

        {

            id,

            rol,

            sid: idSesion,

            tipo: 'access'

        },

        process.env.JWT_SECRET,

        {

            algorithm:
                configuracion.jwtAlgorithm,

            issuer:
                configuracion.jwtIssuer,

            audience:
                configuracion.jwtAudience,

            jwtid:
                randomUUID(),

            expiresIn: -60

        }

    );

}


// ======================================================
// 4. SIMULAR ESTADO DE AUTENTICACION
// ======================================================

function crearEstadoAutenticacionPrueba({

    idUsuario,

    idSesion,

    rol = 'VOLUNTARIO',

    estadoCuenta = 'ACTIVA',

    revocadoEn = null,

    sesionVigente = true

}) {

    return {

        id_usuario:
            idUsuario,

        id_sesion:
            idSesion,

        rol,

        estado_cuenta:
            estadoCuenta,

        revocado_en:
            revocadoEn,

        expira_en:
            new Date(Date.now() + 86400000),

        expira_absoluta_en:
            new Date(Date.now() + 7776000000),

        sesion_vigente:
            sesionVigente

    };

}

// ======================================================
// 5. CONSULTAR SESION SIMULADA
// ======================================================

async function consultarSesionPrueba(

    idUsuario,

    idSesion

) {

    const sesion =
        sesionesPrueba.get(idSesion);

    if (!sesion) {

        return null;

    }

    if (sesion.idUsuario !== idUsuario) {

        return null;

    }

    return crearEstadoAutenticacionPrueba({

        ...sesion

    });

}


// ======================================================
// 6. CONFIGURAR REPOSITORIO SIMULADO
// ======================================================

function configurarRepositorioSesionPruebas(

    sessionRepository

) {

    sessionRepository.consultarEstadoAutenticacion

        .mockReset()

        .mockImplementation(consultarSesionPrueba);

}
// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    configurarAutenticacionPruebas,

    generarTokenPrueba,

    generarTokenExpiradoPrueba,

    crearEstadoAutenticacionPrueba,

    consultarSesionPrueba,

    configurarRepositorioSesionPruebas

};
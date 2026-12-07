const crypto = require('node:crypto');

const jwt = require('jsonwebtoken');

const {

    obtenerConfiguracionSesiones,

    obtenerSecretoJwt

} = require('../config/session');


// ======================================================
// UTILIDADES CRIPTOGRAFICAS DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================


// ======================================================
// 1. VALIDAR IDENTIFICADOR UUID
// ======================================================

function esUuidValido(valor) {

    return (

        typeof valor === 'string' &&

        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

            .test(valor)

    );

}


// ======================================================
// 2. VALIDAR FORMATO DEL REFRESH TOKEN
// ======================================================

function esRefreshTokenValido(token) {

    return (

        typeof token === 'string' &&

        /^[a-f0-9]{64}$/.test(token)

    );

}


// ======================================================
// 3. GENERAR REFRESH TOKEN
// ======================================================

function generarRefreshToken() {

    const config =
        obtenerConfiguracionSesiones();

    return crypto

        .randomBytes(
            config.refreshTokenBytes
        )

        .toString('hex');

}


// ======================================================
// 4. CALCULAR HASH DEL REFRESH TOKEN
// ======================================================

function calcularHashRefreshToken(token) {

    if (!esRefreshTokenValido(token)) {

        throw new Error(
            'Formato de Refresh Token invalido'
        );

    }

    return crypto

        .createHash('sha256')

        .update(token, 'utf8')

        .digest('hex');

}


// ======================================================
// 5. GENERAR REFRESH TOKEN Y HASH
// ======================================================

function crearRefreshToken() {

    const token =
        generarRefreshToken();

    const tokenHash =
        calcularHashRefreshToken(token);

    return {

        token,

        tokenHash

    };

}


// ======================================================
// 6. GENERAR ACCESS TOKEN
// ======================================================

function generarAccessToken({

    idUsuario,

    rol,

    idSesion

}) {

    if (!esUuidValido(idUsuario)) {

        throw new Error(
            'Identificador de usuario invalido'
        );

    }

    if (!esUuidValido(idSesion)) {

        throw new Error(
            'Identificador de sesion invalido'
        );

    }

    if (
        typeof rol !== 'string' ||
        rol.trim() === ''
    ) {

        throw new Error(
            'Rol de usuario invalido'
        );

    }


    const config =
        obtenerConfiguracionSesiones();

    const secreto =
        obtenerSecretoJwt();


    return jwt.sign(

        {

            id: idUsuario,

            rol,

            sid: idSesion,

            tipo: 'access'

        },

        secreto,

        {

            algorithm:
                config.jwtAlgorithm,

            expiresIn:
                config.accessTokenSeconds,

            issuer:
                config.jwtIssuer,

            audience:
                config.jwtAudience,

            jwtid:
                crypto.randomUUID()

        }

    );

}


// ======================================================
// 7. VERIFICAR ACCESS TOKEN
// ======================================================

function verificarAccessToken(token) {

    const config =
        obtenerConfiguracionSesiones();

    const secreto =
        obtenerSecretoJwt();


    const decoded = jwt.verify(

        token,

        secreto,

        {

            algorithms: [
                config.jwtAlgorithm
            ],

            issuer:
                config.jwtIssuer,

            audience:
                config.jwtAudience

        }

    );


    if (

        !decoded ||

        typeof decoded !== 'object' ||

        decoded.tipo !== 'access' ||

        !esUuidValido(decoded.id) ||

        !esUuidValido(decoded.sid) ||

        typeof decoded.rol !== 'string' ||

        decoded.rol.trim() === '' ||

        !esUuidValido(decoded.jti) ||

        !Number.isSafeInteger(decoded.iat) ||

        !Number.isSafeInteger(decoded.exp) ||

        decoded.exp <= decoded.iat

    ) {

        throw new jwt.JsonWebTokenError(
            'Contenido de Access Token invalido'
        );

    }


    return decoded;

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    esUuidValido,

    esRefreshTokenValido,

    generarRefreshToken,

    calcularHashRefreshToken,

    crearRefreshToken,

    generarAccessToken,

    verificarAccessToken

};
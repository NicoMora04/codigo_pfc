// ======================================================
// POLITICA DE CONTRASENAS
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================

const PASSWORD_MIN_LENGTH = 6;

const PASSWORD_MAX_BYTES = 72;


const PASSWORD_POLICY_ERROR =

    `La contraseña debe tener al menos ` +

    `${PASSWORD_MIN_LENGTH} caracteres y ` +

    `no superar los ${PASSWORD_MAX_BYTES} bytes.`;


// ======================================================
// VALIDAR CONTRASENA NUEVA
// ======================================================

function validarPasswordNueva(password) {

    return (

        typeof password === 'string' &&

        password.length >= PASSWORD_MIN_LENGTH &&

        Buffer.byteLength(password, 'utf8') <=
            PASSWORD_MAX_BYTES

    );

}


// ======================================================
// VALIDAR CONTRASENA DE INICIO DE SESION
//
// No aplicar las restricciones de creacion a
// contrasenas registradas anteriormente.
// ======================================================

function validarPasswordLogin(password) {

    return (

        typeof password === 'string' &&

        password.length > 0

    );

}


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

    PASSWORD_MIN_LENGTH,

    PASSWORD_MAX_BYTES,

    PASSWORD_POLICY_ERROR,

    validarPasswordNueva,

    validarPasswordLogin,

};
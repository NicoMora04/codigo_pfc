// ======================================================
// POLITICA DE CONTRASENAS
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================

export const PASSWORD_MIN_LENGTH = 6;

export const PASSWORD_MAX_BYTES = 72;


// ======================================================
// CALCULAR LONGITUD UTF-8
// ======================================================

export function obtenerLongitudUtf8(value) {

    if (typeof value !== 'string') {

        return Infinity;

    }


    let bytes = 0;


    for (const caracter of value) {

        const codigo =
            caracter.codePointAt(0);


        if (codigo <= 0x7F) {

            bytes += 1;

        }

        else if (codigo <= 0x7FF) {

            bytes += 2;

        }

        else if (codigo <= 0xFFFF) {

            bytes += 3;

        }

        else {

            bytes += 4;

        }

    }


    return bytes;

}


// ======================================================
// VALIDAR CONTRASENA NUEVA
// ======================================================

export function validarPasswordNueva(password) {

    if (

        typeof password !== 'string' ||

        password.length === 0

    ) {

        return 'Ingresá una contraseña.';

    }


    if (password.length < PASSWORD_MIN_LENGTH) {

        return (

            `Debe tener al menos ` +

            `${PASSWORD_MIN_LENGTH} caracteres.`

        );

    }


    if (

        obtenerLongitudUtf8(password) >
            PASSWORD_MAX_BYTES

    ) {

        return (

            `La contraseña es demasiado larga. ` +

            `Reducí su longitud.`

        );

    }


    return null;

}
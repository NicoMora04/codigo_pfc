// ======================================================
// POLITICA DE CONTRASENAS
// MEJORAS UI/UX - ACTIVIDADES 5.7 Y 5.8
// ======================================================

export const PASSWORD_MIN_LENGTH = 6

export const PASSWORD_MAX_BYTES = 72


export function obtenerLongitudUtf8(value) {

    if (typeof value !== 'string') {

        return Infinity

    }


    return new TextEncoder()

        .encode(value)

        .length

}


export function validarPasswordNueva(password) {

    if (

        typeof password !== 'string' ||

        password.length === 0

    ) {

        return 'Ingresá una contraseña.'

    }


    if (password.length < PASSWORD_MIN_LENGTH) {

        return (

            `La contraseña debe tener al menos ` +

            `${PASSWORD_MIN_LENGTH} caracteres.`

        )

    }


    if (

        obtenerLongitudUtf8(password) >
            PASSWORD_MAX_BYTES

    ) {

        return (

            'La contraseña es demasiado larga. ' +

            'Reducí su longitud.'

        )

    }


    return null

}
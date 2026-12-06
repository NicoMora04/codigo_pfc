import {
    describe,
    it,
    expect,
} from 'vitest'

import {
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_BYTES,
    obtenerLongitudUtf8,
    validarPasswordNueva,
} from '../../src/utils/passwordPolicy.js'


// ======================================================
// POLITICA DE CONTRASENAS
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

describe('Configuración de política de contraseñas', () => {

    it('PP-01 - establece una longitud mínima de 6 caracteres', () => {

        expect(PASSWORD_MIN_LENGTH).toBe(6)

    })


    it('PP-02 - establece una longitud máxima de 72 bytes', () => {

        expect(PASSWORD_MAX_BYTES).toBe(72)

    })

})


// ======================================================
// LONGITUD UTF-8
// ======================================================

describe('Cálculo de longitud UTF-8', () => {

    it('PP-03 - calcula correctamente caracteres ASCII', () => {

        expect(obtenerLongitudUtf8('abc123')).toBe(6)

    })


    it('PP-04 - calcula correctamente caracteres acentuados', () => {

        expect(obtenerLongitudUtf8('áéíóúñ')).toBe(12)

    })


    it('PP-05 - calcula correctamente emojis', () => {

        expect(obtenerLongitudUtf8('😀')).toBe(4)

    })


    it('PP-06 - calcula correctamente una combinación Unicode', () => {

        expect(obtenerLongitudUtf8('abcá😀')).toBe(9)

    })


    it('PP-07 - devuelve cero bytes para una cadena vacía', () => {

        expect(obtenerLongitudUtf8('')).toBe(0)

    })


    it.each([
        null,
        undefined,
        123456,
        true,
        {},
        [],
    ])(
        'PP-08 - devuelve Infinity para un valor no textual: %j',
        value => {

            expect(
                obtenerLongitudUtf8(value)
            ).toBe(Infinity)

        }
    )

})


// ======================================================
// VALIDACION DE CONTRASENAS
// ======================================================

describe('Validación de nuevas contraseñas', () => {

    it('PP-09 - rechaza una contraseña vacía', () => {

        expect(
            validarPasswordNueva('')
        ).toBe('Ingresá una contraseña.')

    })


    it.each([
        null,
        undefined,
        123456,
        true,
        {},
        [],
    ])(
        'PP-10 - rechaza una contraseña no textual: %j',
        value => {

            expect(
                validarPasswordNueva(value)
            ).toBe('Ingresá una contraseña.')

        }
    )


    it('PP-11 - rechaza una contraseña de cinco caracteres', () => {

        expect(
            validarPasswordNueva('12345')
        ).toBe(
            'La contraseña debe tener al menos 6 caracteres.'
        )

    })


    it('PP-12 - acepta una contraseña de exactamente seis caracteres', () => {

        expect(
            validarPasswordNueva('123456')
        ).toBeNull()

    })


    it('PP-13 - acepta una contraseña alfanumérica', () => {

        expect(
            validarPasswordNueva('Prueba123')
        ).toBeNull()

    })


    it('PP-14 - acepta caracteres especiales', () => {

        expect(
            validarPasswordNueva('Abc!@#123')
        ).toBeNull()

    })


    it('PP-15 - acepta caracteres acentuados', () => {

        expect(
            validarPasswordNueva('áéíóúñ')
        ).toBeNull()

    })


    it('PP-16 - acepta exactamente 72 bytes ASCII', () => {

        const password = 'a'.repeat(72)

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(72)

        expect(
            validarPasswordNueva(password)
        ).toBeNull()

    })


    it('PP-17 - rechaza 73 bytes ASCII', () => {

        const password = 'a'.repeat(73)

        expect(
            validarPasswordNueva(password)
        ).toBe(
            'La contraseña es demasiado larga. Reducí su longitud.'
        )

    })


    it('PP-18 - acepta 36 caracteres acentuados equivalentes a 72 bytes', () => {

        const password = 'á'.repeat(36)

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(72)

        expect(
            validarPasswordNueva(password)
        ).toBeNull()

    })


    it('PP-19 - rechaza 37 caracteres acentuados equivalentes a 74 bytes', () => {

        const password = 'á'.repeat(37)

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(74)

        expect(
            validarPasswordNueva(password)
        ).toBe(
            'La contraseña es demasiado larga. Reducí su longitud.'
        )

    })


    it('PP-20 - acepta 18 emojis equivalentes a 72 bytes', () => {

        const password = '😀'.repeat(18)

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(72)

        expect(
            validarPasswordNueva(password)
        ).toBeNull()

    })


    it('PP-21 - rechaza 19 emojis equivalentes a 76 bytes', () => {

        const password = '😀'.repeat(19)

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(76)

        expect(
            validarPasswordNueva(password)
        ).toBe(
            'La contraseña es demasiado larga. Reducí su longitud.'
        )

    })


    it('PP-22 - acepta una combinación de caracteres de exactamente 72 bytes', () => {

        const password = 'a'.repeat(66) + 'á😀'

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(72)

        expect(
            validarPasswordNueva(password)
        ).toBeNull()

    })


    it('PP-23 - rechaza una combinación de caracteres de 73 bytes', () => {

        const password = 'a'.repeat(67) + 'á😀'

        expect(
            obtenerLongitudUtf8(password)
        ).toBe(73)

        expect(
            validarPasswordNueva(password)
        ).toBe(
            'La contraseña es demasiado larga. Reducí su longitud.'
        )

    })


    it('PP-24 - conserva el criterio actual respecto de espacios', () => {

        expect(
            validarPasswordNueva(' abcd ')
        ).toBeNull()

    })

})
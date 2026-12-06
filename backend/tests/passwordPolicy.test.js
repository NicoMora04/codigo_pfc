const {

    PASSWORD_MIN_LENGTH,

    PASSWORD_MAX_BYTES,

    validarPasswordNueva,

    validarPasswordLogin,

} = require('../src/utils/passwordPolicy');


// ======================================================
// POLITICA DE CONTRASENAS
// ======================================================

describe('Política de contraseñas', () => {

    test('conserva los límites configurados', () => {

        expect(PASSWORD_MIN_LENGTH).toBe(6);

        expect(PASSWORD_MAX_BYTES).toBe(72);

    });


    describe('Creación de contraseñas', () => {

        test.each([

            '123456',

            'Password123',

            'Contraseña123',

            'Mi clave personal',

            'a'.repeat(72),

            'á'.repeat(36),

            '😀'.repeat(18),

        ])('acepta contraseña válida: %p', password => {

            expect(

                validarPasswordNueva(password)

            ).toBe(true);

        });


        test.each([

            null,

            undefined,

            '',

            '12345',

            123456,

            true,

            {},

            [],

            'a'.repeat(73),

            'á'.repeat(37),

            '😀'.repeat(19),

        ])('rechaza contraseña inválida: %p', password => {

            expect(

                validarPasswordNueva(password)

            ).toBe(false);

        });


        test('no recorta espacios de la contraseña', () => {

            expect(

                validarPasswordNueva(' abcd ')

            ).toBe(true);

        });

    });


    describe('Inicio de sesión', () => {

        test.each([

            '123',

            'Password123',

            'a'.repeat(100),

            'á'.repeat(100),

        ])('mantiene compatibilidad con contraseñas existentes', password => {

            expect(

                validarPasswordLogin(password)

            ).toBe(true);

        });


        test.each([

            null,

            undefined,

            '',

            123456,

            true,

            {},

            [],

        ])('rechaza credenciales de tipo inválido', password => {

            expect(

                validarPasswordLogin(password)

            ).toBe(false);

        });

    });

});
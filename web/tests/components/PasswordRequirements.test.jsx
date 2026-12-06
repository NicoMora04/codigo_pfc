import {
    describe,
    it,
    expect,
} from 'vitest'

import {
    render,
    screen,
} from '@testing-library/react'

import PasswordRequirements from '../../src/components/forms/PasswordRequirements.jsx'


// ======================================================
// PRUEBAS DE REQUISITOS VISUALES DE CONTRASENA
// ======================================================

describe('PasswordRequirements', () => {

    it('CR-01 - muestra el requisito mínimo de seis caracteres', () => {

        render(<PasswordRequirements />)

        expect(

            screen.getByText('Al menos 6 caracteres')

        ).toBeInTheDocument()

    })


    it('CR-02 - muestra el requisito pendiente con una contraseña vacía', () => {

        render(

            <PasswordRequirements password="" />

        )

        expect(

            screen.getByText(': requisito pendiente')

        ).toBeInTheDocument()

        expect(

            screen.getByText('Al menos 6 caracteres')

                .parentElement

        ).not.toHaveClass(

            'vg-password-requirement--valid'

        )

    })


    it('CR-03 - muestra el requisito pendiente con cinco caracteres', () => {

        render(

            <PasswordRequirements password="12345" />

        )

        expect(

            screen.getByText(': requisito pendiente')

        ).toBeInTheDocument()

    })


    it('CR-04 - reconoce una contraseña de exactamente seis caracteres', () => {

        render(

            <PasswordRequirements password="123456" />

        )

        expect(

            screen.getByText(': requisito cumplido')

        ).toBeInTheDocument()

        expect(

            screen.getByText('Al menos 6 caracteres')

                .parentElement

        ).toHaveClass(

            'vg-password-requirement--valid'

        )

    })


    it('CR-05 - reconoce una contraseña de más de seis caracteres', () => {

        render(

            <PasswordRequirements password="Prueba123" />

        )

        expect(

            screen.getByText(': requisito cumplido')

        ).toBeInTheDocument()

    })


    it('CR-06 - actualiza dinámicamente el estado del requisito', () => {

        const { rerender } = render(

            <PasswordRequirements password="12345" />

        )

        expect(

            screen.getByText(': requisito pendiente')

        ).toBeInTheDocument()

        rerender(

            <PasswordRequirements password="123456" />

        )

        expect(

            screen.getByText(': requisito cumplido')

        ).toBeInTheDocument()

        rerender(

            <PasswordRequirements password="1234" />

        )

        expect(

            screen.getByText(': requisito pendiente')

        ).toBeInTheDocument()

    })


    it('CR-07 - informa los cambios mediante aria-live', () => {

        render(<PasswordRequirements />)

        const requisito = screen.getByText(

            'Al menos 6 caracteres'

        ).parentElement

        expect(requisito).toHaveAttribute(

            'aria-live',

            'polite'

        )

    })


    it('CR-08 - admite una longitud mínima personalizada', () => {

        const { rerender } = render(

            <PasswordRequirements

                minLength={8}

                password="123456"

            />

        )

        expect(

            screen.getByText('Al menos 8 caracteres')

        ).toBeInTheDocument()

        expect(

            screen.getByText(': requisito pendiente')

        ).toBeInTheDocument()

        rerender(

            <PasswordRequirements

                minLength={8}

                password="12345678"

            />

        )

        expect(

            screen.getByText(': requisito cumplido')

        ).toBeInTheDocument()

    })


    it.each([

        null,

        123456,

        true,

        {},

        [],

    ])(

        'CR-09 - controla valores no textuales: %j',

        password => {

            render(

                <PasswordRequirements password={password} />

            )

            expect(

                screen.getByText(': requisito pendiente')

            ).toBeInTheDocument()

        }

    )


    it('CR-10 - permite agregar clases personalizadas', () => {

        const { container } = render(

            <PasswordRequirements

                className="requisito-personalizado"

            />

        )

        expect(

            container.firstElementChild

        ).toHaveClass(

            'vg-password-requirements',

            'requisito-personalizado'

        )

    })

})
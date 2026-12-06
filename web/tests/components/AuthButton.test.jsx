import {
    describe,
    it,
    expect,
    vi,
} from 'vitest'

import {
    render,
    screen,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import AuthButton from '../../src/components/auth/AuthButton.jsx'


// ======================================================
// PRUEBAS DEL COMPONENTE AUTHBUTTON
// ======================================================

describe('AuthButton', () => {

    it('CB-01 - renderiza correctamente el texto', () => {

        render(

            <AuthButton>

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button', {

                name: 'Continuar',

            })

        ).toBeInTheDocument()

    })


    it('CB-02 - utiliza la variante primaria por defecto', () => {

        render(

            <AuthButton>

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toHaveClass(

            'vg-auth-button',

            'vg-auth-button--primary'

        )

    })


    it('CB-03 - permite utilizar la variante secundaria', () => {

        render(

            <AuthButton variant="secondary">

                Cancelar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toHaveClass(

            'vg-auth-button--secondary'

        )

    })


    it('CB-04 - ejecuta el evento onClick', async () => {

        const user = userEvent.setup()

        const onClick = vi.fn()

        render(

            <AuthButton onClick={onClick}>

                Continuar

            </AuthButton>

        )

        await user.click(

            screen.getByRole('button')

        )

        expect(onClick).toHaveBeenCalledTimes(1)

    })


    it('CB-05 - impide interacciones cuando está deshabilitado', async () => {

        const user = userEvent.setup()

        const onClick = vi.fn()

        render(

            <AuthButton

                disabled

                onClick={onClick}

            >

                Continuar

            </AuthButton>

        )

        const boton = screen.getByRole('button')

        expect(boton).toBeDisabled()

        await user.click(boton)

        expect(onClick).not.toHaveBeenCalled()

    })


    it('CB-06 - presenta el estado de procesamiento', () => {

        render(

            <AuthButton loading>

                Continuar

            </AuthButton>

        )

        const boton = screen.getByRole('button', {

            name: 'Procesando...',

        })

        expect(boton).toBeDisabled()

        expect(boton).toHaveAttribute(

            'aria-busy',

            'true'

        )

        expect(

            boton.querySelector('.vg-auth-spinner')

        ).toBeInTheDocument()

    })


    it('CB-07 - permite personalizar el texto de procesamiento', () => {

        render(

            <AuthButton

                loading

                loadingText="Actualizando contraseña..."

            >

                Restablecer contraseña

            </AuthButton>

        )

        expect(

            screen.getByRole('button', {

                name: 'Actualizando contraseña...',

            })

        ).toBeInTheDocument()

    })


    it('CB-08 - impide interacciones mientras procesa', async () => {

        const user = userEvent.setup()

        const onClick = vi.fn()

        render(

            <AuthButton

                loading

                onClick={onClick}

            >

                Continuar

            </AuthButton>

        )

        await user.click(

            screen.getByRole('button')

        )

        expect(onClick).not.toHaveBeenCalled()

    })


    it('CB-09 - utiliza el tipo button por defecto', () => {

        render(

            <AuthButton>

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toHaveAttribute(

            'type',

            'button'

        )

    })


    it('CB-10 - permite enviar formularios mediante el tipo submit', async () => {

        const user = userEvent.setup()

        const onSubmit = vi.fn(event => {

            event.preventDefault()

        })

        render(

            <form onSubmit={onSubmit}>

                <AuthButton type="submit">

                    Enviar

                </AuthButton>

            </form>

        )

        await user.click(

            screen.getByRole('button', {

                name: 'Enviar',

            })

        )

        expect(onSubmit).toHaveBeenCalledTimes(1)

    })


    it('CB-11 - recupera su estado normal al finalizar el procesamiento', () => {

        const { rerender } = render(

            <AuthButton loading>

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toBeDisabled()

        rerender(

            <AuthButton loading={false}>

                Continuar

            </AuthButton>

        )

        const boton = screen.getByRole('button', {

            name: 'Continuar',

        })

        expect(boton).toBeEnabled()

        expect(boton).toHaveAttribute(

            'aria-busy',

            'false'

        )

        expect(

            boton.querySelector('.vg-auth-spinner')

        ).not.toBeInTheDocument()

    })


    it('CB-12 - mantiene el bloqueo si continúa deshabilitado', () => {

        const { rerender } = render(

            <AuthButton loading disabled>

                Continuar

            </AuthButton>

        )

        rerender(

            <AuthButton

                loading={false}

                disabled

            >

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toBeDisabled()

    })


    it('CB-13 - coloca el icono a la derecha por defecto', () => {

        render(

            <AuthButton icon="arrowRight">

                Continuar

            </AuthButton>

        )

        const boton = screen.getByRole('button')

        expect(

            boton.lastElementChild.tagName.toLowerCase()

        ).toBe('svg')

        expect(

            boton.lastElementChild

        ).toHaveAttribute(

            'aria-hidden',

            'true'

        )

    })


    it('CB-14 - permite colocar el icono a la izquierda', () => {

        render(

            <AuthButton

                icon="arrowLeft"

                iconPosition="left"

            >

                Volver

            </AuthButton>

        )

        const boton = screen.getByRole('button')

        expect(

            boton.firstElementChild.tagName.toLowerCase()

        ).toBe('svg')

    })


    it('CB-15 - reemplaza el icono por el indicador de procesamiento', () => {

        render(

            <AuthButton

                icon="arrowRight"

                loading

            >

                Continuar

            </AuthButton>

        )

        const boton = screen.getByRole('button')

        expect(

            boton.querySelector('svg')

        ).not.toBeInTheDocument()

        expect(

            boton.querySelector('.vg-auth-spinner')

        ).toBeInTheDocument()

    })


    it('CB-16 - admite clases personalizadas', () => {

        render(

            <AuthButton

                className="boton-personalizado"

            >

                Continuar

            </AuthButton>

        )

        expect(

            screen.getByRole('button')

        ).toHaveClass(

            'vg-auth-button',

            'vg-auth-button--primary',

            'boton-personalizado'

        )

    })

})
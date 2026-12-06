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

import {
    useState,
} from 'react'

import PasswordInput from '../../src/components/forms/PasswordInput.jsx'


// ======================================================
// COMPONENTE AUXILIAR CONTROLADO
// ======================================================

function PasswordControlado() {

    const [password, setPassword] = useState('')

    return (

        <PasswordInput

            label="Contraseña"

            value={password}

            onChange={event => {

                setPassword(event.target.value)

            }}

        />

    )

}


// ======================================================
// PRUEBAS DEL COMPONENTE PASSWORDINPUT
// ======================================================

describe('PasswordInput', () => {

    it('CP-01 - renderiza la etiqueta y el campo', () => {

        render(

            <PasswordInput label="Nueva contraseña" />

        )

        expect(

            screen.getByLabelText('Nueva contraseña')

        ).toBeInTheDocument()

    })


    it('CP-02 - mantiene oculta inicialmente la contraseña', () => {

        render(<PasswordInput />)

        expect(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute('type', 'password')

    })


    it('CP-03 - permite mostrar la contraseña', async () => {

        const user = userEvent.setup()

        render(<PasswordInput />)

        await user.click(

            screen.getByRole('button', {

                name: 'Mostrar contraseña',

            })

        )

        expect(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute('type', 'text')

    })


    it('CP-04 - permite volver a ocultar la contraseña', async () => {

        const user = userEvent.setup()

        render(<PasswordInput />)

        await user.click(

            screen.getByRole('button', {

                name: 'Mostrar contraseña',

            })

        )

        await user.click(

            screen.getByRole('button', {

                name: 'Ocultar contraseña',

            })

        )

        expect(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute('type', 'password')

    })


    it('CP-05 - mantiene independiente la visibilidad de dos campos', async () => {

        const user = userEvent.setup()

        render(

            <>

                <PasswordInput label="Nueva contraseña" />

                <PasswordInput label="Confirmar contraseña" />

            </>

        )

        await user.click(

            screen.getByRole('button', {

                name: 'Mostrar nueva contraseña',

            })

        )

        expect(

            screen.getByLabelText('Nueva contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute('type', 'text')

        expect(

            screen.getByLabelText('Confirmar contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute('type', 'password')

    })


    it('CP-06 - conserva el valor al cambiar la visibilidad', async () => {

        const user = userEvent.setup()

        render(<PasswordControlado />)

        const input = screen.getByLabelText(

            'Contraseña',

            { selector: 'input' }

        )

        await user.type(input, 'Prueba123')

        await user.click(

            screen.getByRole('button', {

                name: 'Mostrar contraseña',

            })

        )

        expect(input).toHaveValue('Prueba123')

        await user.click(

            screen.getByRole('button', {

                name: 'Ocultar contraseña',

            })

        )

        expect(input).toHaveValue('Prueba123')

    })


    it('CP-07 - deshabilita el campo y el control de visibilidad', async () => {

        const user = userEvent.setup()

        render(<PasswordInput disabled />)

        const input = screen.getByLabelText(

            'Contraseña',

            { selector: 'input' }

        )

        const boton = screen.getByRole('button', {

            name: 'Mostrar contraseña',

        })

        expect(input).toBeDisabled()

        expect(boton).toBeDisabled()

        await user.click(boton)

        expect(input).toHaveAttribute('type', 'password')

    })


    it('CP-08 - presenta correctamente los errores de validación', () => {

        render(

            <PasswordInput

                error="La contraseña es incorrecta."

            />

        )

        const input = screen.getByLabelText(

            'Contraseña',

            { selector: 'input' }

        )

        expect(input).toHaveAttribute(

            'aria-invalid',

            'true'

        )

        expect(

            screen.getByRole('alert')

        ).toHaveTextContent(

            'La contraseña es incorrecta.'

        )

    })


    it('CP-09 - actualiza la etiqueta accesible del botón de visibilidad', async () => {

        const user = userEvent.setup()

        render(

            <PasswordInput label="Nueva contraseña" />

        )

        const boton = screen.getByRole('button', {

            name: 'Mostrar nueva contraseña',

        })

        expect(boton).toHaveAttribute('type', 'button')

        await user.click(boton)

        expect(boton).toHaveAccessibleName(

            'Ocultar nueva contraseña'

        )

    })


    it('CP-10 - comunica los cambios al componente padre', async () => {

        const user = userEvent.setup()

        const onChange = vi.fn()

        render(

            <PasswordInput onChange={onChange} />

        )

        await user.type(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            }),

            'a'

        )

        expect(onChange).toHaveBeenCalledTimes(1)

    })


    it('CP-11 - utiliza autocomplete para nuevas contraseñas', () => {

        render(<PasswordInput />)

        expect(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute(

            'autocomplete',

            'new-password'

        )

    })


    it('CP-12 - permite personalizar el atributo autocomplete', () => {

        render(

            <PasswordInput

                autoComplete="current-password"

            />

        )

        expect(

            screen.getByLabelText('Contraseña', {

                selector: 'input',

            })

        ).toHaveAttribute(

            'autocomplete',

            'current-password'

        )

    })

})
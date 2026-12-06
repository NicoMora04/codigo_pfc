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
    createRef,
    useState,
} from 'react'

import FormInput from '../../src/components/forms/FormInput.jsx'


// ======================================================
// COMPONENTE AUXILIAR CONTROLADO
// ======================================================

function CampoControlado() {

    const [valor, setValor] = useState('')

    return (

        <FormInput

            label="Nombre"

            value={valor}

            onChange={event => {

                setValor(event.target.value)

            }}

        />

    )

}


// ======================================================
// PRUEBAS DEL COMPONENTE FORMINPUT
// ======================================================

describe('FormInput', () => {

    it('CI-01 - renderiza la etiqueta y el campo', () => {

        render(<FormInput label="Nombre" />)

        expect(

            screen.getByLabelText('Nombre')

        ).toBeInTheDocument()

    })


    it('CI-02 - asocia correctamente la etiqueta con el identificador', () => {

        render(

            <FormInput

                id="correo"

                label="Correo electrónico"

            />

        )

        const input = screen.getByLabelText(

            'Correo electrónico'

        )

        expect(input).toHaveAttribute('id', 'correo')

        expect(input.labels[0]).toHaveAttribute(

            'for',

            'correo'

        )

    })


    it('CI-03 - presenta el texto de ayuda', () => {

        render(

            <FormInput

                label="Correo electrónico"

                helperText="Ingresá tu correo registrado."

            />

        )

        expect(

            screen.getByText(

                'Ingresá tu correo registrado.'

            )

        ).toBeInTheDocument()

    })


    it('CI-04 - presenta los errores de validación', () => {

        render(

            <FormInput

                label="Correo electrónico"

                error="El correo es incorrecto."

            />

        )

        expect(

            screen.getByRole('alert')

        ).toHaveTextContent(

            'El correo es incorrecto.'

        )

    })


    it('CI-05 - asocia accesiblemente el error y el texto de ayuda', () => {

        render(

            <FormInput

                id="correo"

                label="Correo electrónico"

                error="El correo es incorrecto."

                helperText="Utilizá tu correo registrado."

            />

        )

        const input = screen.getByLabelText(

            'Correo electrónico'

        )

        expect(input).toHaveAttribute(

            'aria-invalid',

            'true'

        )

        expect(input).toHaveAttribute(

            'aria-describedby',

            'correo-helper correo-error'

        )

        expect(input).toHaveAccessibleDescription(

            'Utilizá tu correo registrado. El correo es incorrecto.'

        )

    })


    it('CI-06 - identifica un campo obligatorio', () => {

    render(

        <FormInput

            label="Nombre"

            required

        />

    )

    const input = screen.getByRole('textbox', {

        name: 'Nombre',

    })

    expect(input).toBeRequired()

})


    it('CI-07 - deshabilita el campo cuando corresponde', async () => {

        const user = userEvent.setup()

        const onChange = vi.fn()

        render(

            <FormInput

                label="Nombre"

                disabled

                onChange={onChange}

            />

        )

        const input = screen.getByLabelText('Nombre')

        expect(input).toBeDisabled()

        await user.type(input, 'Nicolas')

        expect(onChange).not.toHaveBeenCalled()

    })


    it('CI-08 - permite actualizar el valor de un campo controlado', async () => {

        const user = userEvent.setup()

        render(<CampoControlado />)

        const input = screen.getByLabelText('Nombre')

        await user.type(input, 'Nicolas')

        expect(input).toHaveValue('Nicolas')

    })


    it('CI-09 - comunica el evento de pérdida de foco', async () => {

        const user = userEvent.setup()

        const onBlur = vi.fn()

        render(

            <>

                <FormInput

                    label="Nombre"

                    onBlur={onBlur}

                />

                <button type="button">

                    Continuar

                </button>

            </>

        )

        await user.click(

            screen.getByLabelText('Nombre')

        )

        await user.click(

            screen.getByRole('button', {

                name: 'Continuar',

            })

        )

        expect(onBlur).toHaveBeenCalledTimes(1)

    })


    it.each([

        'text',

        'email',

        'tel',

        'number',

        'password',

    ])(

        'CI-10 - admite campos de tipo %s',

        tipo => {

            render(

                <FormInput

                    label="Campo de prueba"

                    type={tipo}

                />

            )

            expect(

                screen.getByLabelText('Campo de prueba')

            ).toHaveAttribute('type', tipo)

        }

    )


    it('CI-11 - genera identificadores independientes', () => {

        render(

            <>

                <FormInput label="Nombre" />

                <FormInput label="Apellido" />

            </>

        )

        const nombre = screen.getByLabelText('Nombre')

        const apellido = screen.getByLabelText('Apellido')

        expect(nombre.id).toBeTruthy()

        expect(apellido.id).toBeTruthy()

        expect(nombre.id).not.toBe(apellido.id)

    })


    it('CI-12 - permite acceder al campo mediante una referencia', () => {

        const inputRef = createRef()

        render(

            <FormInput

                label="Nombre"

                inputRef={inputRef}

            />

        )

        expect(inputRef.current).toBe(

            screen.getByLabelText('Nombre')

        )

        inputRef.current.focus()

        expect(inputRef.current).toHaveFocus()

    })


    it('CI-13 - no presenta errores cuando el campo es válido', () => {

        render(<FormInput label="Nombre" />)

        expect(

            screen.getByLabelText('Nombre')

        ).toHaveAttribute(

            'aria-invalid',

            'false'

        )

        expect(

            screen.queryByRole('alert')

        ).not.toBeInTheDocument()

    })


    it('CI-14 - elimina los atributos de error cuando se corrige el campo', () => {

        const { rerender } = render(

            <FormInput

                label="Nombre"

                error="Nombre incorrecto."

            />

        )

        const input = screen.getByLabelText('Nombre')

        expect(input).toHaveAttribute(

            'aria-invalid',

            'true'

        )

        rerender(

            <FormInput label="Nombre" />

        )

        expect(input).toHaveAttribute(

            'aria-invalid',

            'false'

        )

        expect(input).not.toHaveAttribute(

            'aria-describedby'

        )

        expect(

            screen.queryByRole('alert')

        ).not.toBeInTheDocument()

    })


    it('CI-15 - transmite las propiedades de autocompletado y teclado', () => {

        render(

            <FormInput

                label="Correo electrónico"

                name="email"

                type="email"

                autoComplete="email"

                inputMode="email"

                placeholder="nombre@ejemplo.com"

            />

        )

        const input = screen.getByLabelText(

            'Correo electrónico'

        )

        expect(input).toHaveAttribute('name', 'email')

        expect(input).toHaveAttribute(

            'autocomplete',

            'email'

        )

        expect(input).toHaveAttribute(

            'inputmode',

            'email'

        )

        expect(input).toHaveAttribute(

            'placeholder',

            'nombre@ejemplo.com'

        )

    })


    it('CI-16 - permite incorporar una acción adicional', async () => {

        const user = userEvent.setup()

        const onClick = vi.fn()

        render(

            <FormInput

                label="Nombre"

                endAction={

                    <button

                        type="button"

                        onClick={onClick}

                    >

                        Acción adicional

                    </button>

                }

            />

        )

        await user.click(

            screen.getByRole('button', {

                name: 'Acción adicional',

            })

        )

        expect(onClick).toHaveBeenCalledTimes(1)

    })


    it('CI-17 - renderiza los iconos como elementos decorativos', () => {

        const { container } = render(

            <FormInput

                label="Correo electrónico"

                icon="mail"

            />

        )

        const icono = container.querySelector(

            '.vg-form-field__icon svg'

        )

        expect(icono).toBeInTheDocument()

        expect(icono).toHaveAttribute(

            'aria-hidden',

            'true'

        )

        expect(icono).toHaveAttribute(

            'focusable',

            'false'

        )

    })


    it('CI-18 - permite configurar clases personalizadas', () => {

        const { container } = render(

            <FormInput

                label="Nombre"

                className="campo-personalizado"

                disabled

                error="Nombre incorrecto."

            />

        )

        expect(

            container.firstElementChild

        ).toHaveClass(

            'vg-form-field',

            'vg-form-field--disabled',

            'vg-form-field--error',

            'campo-personalizado'

        )

    })

})
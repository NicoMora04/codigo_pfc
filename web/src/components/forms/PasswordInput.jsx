import { useState } from 'react'

import FormInput from './FormInput.jsx'

import AuthIcon from '../auth/AuthIcon.jsx'

// ======================================================
// CAMPO DE CONTRASENA REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function PasswordInput({

    label = 'Contraseña',

    disabled = false,

    autoComplete = 'new-password',

    ...props

}) {

    const [visible, setVisible] = useState(false)

    const toggleVisibility = () => {

        setVisible(previous => !previous)

    }

    return (

        <FormInput

            {...props}

            label={label}

            type={visible ? 'text' : 'password'}

            icon="lock"

            autoComplete={autoComplete}

            disabled={disabled}

            endAction={

                <button
                    type="button"
                    className="vg-password-toggle"
                    onClick={toggleVisibility}
                    disabled={disabled}
                    aria-label={
                        visible
                            ? `Ocultar ${label.toLowerCase()}`
                            : `Mostrar ${label.toLowerCase()}`
                    }
                    title={
                        visible
                            ? 'Ocultar contraseña'
                            : 'Mostrar contraseña'
                    }
                >

                    <AuthIcon
                        name={visible ? 'eyeOff' : 'eye'}
                        size={21}
                    />

                </button>

            }

        />

    )

}
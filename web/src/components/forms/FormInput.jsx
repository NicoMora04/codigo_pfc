import { useId } from 'react'

import AuthIcon from '../auth/AuthIcon.jsx'

// ======================================================
// CAMPO DE FORMULARIO REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function FormInput({

    id,

    name,

    label,

    type = 'text',

    value = '',

    onChange,

    onBlur,

    placeholder,

    autoComplete,

    inputMode,

    icon,

    error,

    helperText,

    required = false,

    disabled = false,

    autoFocus = false,

    inputRef,

    endAction,

    className = '',

}) {

    const generatedId = useId()

    const inputId = id ?? `vg-input-${generatedId}`

    const errorId = `${inputId}-error`

    const helperId = `${inputId}-helper`

    const describedBy = [

        helperText ? helperId : null,

        error ? errorId : null,

    ].filter(Boolean).join(' ') || undefined

    return (

        <div
            className={[
                'vg-form-field',
                error ? 'vg-form-field--error' : '',
                disabled ? 'vg-form-field--disabled' : '',
                className,
            ].filter(Boolean).join(' ')}
        >

            <label
                className="vg-form-field__label"
                htmlFor={inputId}
            >

                {label}

                {required && (

                    <span
                        className="vg-form-field__required"
                        aria-hidden="true"
                    >

                        {' *'}

                    </span>

                )}

            </label>

            <div className="vg-form-field__control">

                {icon && (

                    <span className="vg-form-field__icon">

                        <AuthIcon
                            name={icon}
                            size={20}
                        />

                    </span>

                )}

                <input
                    ref={inputRef}
                    id={inputId}
                    name={name}
                    type={type}
                    className="vg-form-field__input"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    required={required}
                    disabled={disabled}
                    autoFocus={autoFocus}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                />

                {endAction && (

                    <div className="vg-form-field__action">

                        {endAction}

                    </div>

                )}

            </div>

            {error && (

                <div
                    id={errorId}
                    className="vg-form-field__error"
                    role="alert"
                >

                    <AuthIcon
                        name="alertCircle"
                        size={15}
                    />

                    <span>{error}</span>

                </div>

            )}

            {helperText && (

                <p
                    id={helperId}
                    className="vg-form-field__helper"
                >

                    {helperText}

                </p>

            )}

        </div>

    )

}
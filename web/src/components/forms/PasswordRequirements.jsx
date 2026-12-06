import AuthIcon from '../auth/AuthIcon.jsx'

import {
    PASSWORD_MIN_LENGTH,
} from '../../utils/passwordPolicy.js'

// ======================================================
// REQUISITOS VISUALES DE CONTRASENA
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function PasswordRequirements({

    password = '',

    minLength = PASSWORD_MIN_LENGTH,

    className = '',

}) {

    const cumpleLongitud =

        typeof password === 'string' &&

        password.length >= minLength

    return (

        <div
            className={[
                'vg-password-requirements',
                className,
            ].filter(Boolean).join(' ')}
        >

            <div
                className={[
                    'vg-password-requirement',
                    cumpleLongitud
                        ? 'vg-password-requirement--valid'
                        : '',
                ].filter(Boolean).join(' ')}
                aria-live="polite"
            >

                <AuthIcon
                    name={
                        cumpleLongitud
                            ? 'checkCircle'
                            : 'circle'
                    }
                    size={17}
                />

                <span>

                    Al menos {minLength} caracteres

                </span>

                <span className="vg-sr-only">

                    {cumpleLongitud
                        ? ': requisito cumplido'
                        : ': requisito pendiente'}

                </span>

            </div>

        </div>

    )

}
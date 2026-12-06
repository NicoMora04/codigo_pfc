// ======================================================
// FONDO REUTILIZABLE DE AUTENTICACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function AuthBackground({

    children,

    showTop = true,

    showBottom = true,

    className = '',

}) {

    return (

        <div
            className={[
                'vg-auth-background',
                className,
            ].filter(Boolean).join(' ')}
        >

            {showTop && (

                <svg
                    className="vg-auth-wave vg-auth-wave--top"
                    viewBox="0 0 400 155"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                >

                    <path
                        d="
                            M 0 0
                            L 400 0
                            L 400 55
                            C 310 14, 245 22, 165 72
                            C 96 116, 40 90, 0 65
                            Z
                        "
                        fill="#E6F2EF"
                    />

                    <path
                        d="
                            M 0 0
                            L 400 0
                            L 400 19
                            C 310 9, 250 18, 160 51
                            C 85 79, 38 55, 0 32
                            Z
                        "
                        fill="#369B7C"
                        opacity="0.13"
                    />

                </svg>

            )}

            {showBottom && (

                <svg
                    className="vg-auth-wave vg-auth-wave--bottom"
                    viewBox="0 0 400 105"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                >

                    <path
                        d="
                            M 0 52
                            C 83 22, 140 83, 237 61
                            C 305 45, 355 12, 400 29
                            L 400 105
                            L 0 105
                            Z
                        "
                        fill="#E6F2EF"
                    />

                    <path
                        d="
                            M 0 78
                            C 95 54, 163 98, 246 79
                            C 312 64, 359 42, 400 58
                            L 400 105
                            L 0 105
                            Z
                        "
                        fill="#369B7C"
                        opacity="0.13"
                    />

                </svg>

            )}

            <div className="vg-auth-background__content">

                {children}

            </div>

        </div>

    )

}
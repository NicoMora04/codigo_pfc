import { useId } from 'react'

// ======================================================
// IDENTIDAD VISUAL - VOLUNTARIADO GEOLOCALIZADO
// Adaptación del componente original de React Native.
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function BrandLogo({

    size = 80,

    monochrome = false,

    color = '#1F6F5C',

    className = '',

    decorative = false,

}) {

    const gradientId = `brand-gradient-${useId()}`

    const colors = {

        primary: '#1F6F5C',

        primaryDark: '#164C40',

        primaryLight: '#369B7C',

        white: '#FFFFFF',

    }

    const gradient = `url(#${gradientId})`

    return (

        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 120 120"
            className={className}
            role={decorative ? undefined : 'img'}
            aria-label={
                decorative
                    ? undefined
                    : 'Voluntariado Geolocalizado'
            }
            aria-hidden={decorative ? true : undefined}
            focusable="false"
        >

            <defs>

                <linearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                >

                    <stop
                        offset="0%"
                        stopColor={colors.primaryLight}
                    />

                    <stop
                        offset="100%"
                        stopColor={colors.primaryDark}
                    />

                </linearGradient>

            </defs>

            {/* Base territorial */}

            <path
                d="
                    M 13 104
                    C 20 96, 33 93, 44 94
                    L 53 104
                    Z
                "
                fill={
                    monochrome
                        ? color
                        : colors.primaryDark
                }
            />

            <path
                d="
                    M 67 104
                    L 76 94
                    C 88 93, 100 96, 107 104
                    Z
                "
                fill={
                    monochrome
                        ? color
                        : colors.primaryDark
                }
            />

            {/* Marcador geográfico */}

            <path
                d="
                    M 60 10
                    C 34 10, 15 29, 15 54
                    C 15 73, 30 88, 60 114
                    C 90 88, 105 73, 105 54
                    C 105 29, 86 10, 60 10
                    Z
                "
                fill="none"
                stroke={
                    monochrome
                        ? color
                        : gradient
                }
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Persona izquierda */}

            <circle
                cx="38"
                cy="46"
                r="8"
                fill={
                    monochrome
                        ? color
                        : colors.primaryLight
                }
            />

            <path
                d="
                    M 25 65
                    C 25 57, 30 55, 38 55
                    C 46 55, 50 60, 50 67
                    L 50 83
                    C 39 74, 31 70, 25 65
                    Z
                "
                fill={
                    monochrome
                        ? color
                        : colors.primaryLight
                }
            />

            {/* Persona derecha */}

            <circle
                cx="82"
                cy="46"
                r="8"
                fill={
                    monochrome
                        ? color
                        : colors.primary
                }
            />

            <path
                d="
                    M 70 67
                    C 70 60, 74 55, 82 55
                    C 90 55, 95 57, 95 65
                    C 89 70, 81 74, 70 83
                    Z
                "
                fill={
                    monochrome
                        ? color
                        : colors.primary
                }
            />

            {/* Persona central */}

            <circle
                cx="60"
                cy="35"
                r="11"
                fill={
                    monochrome
                        ? color
                        : colors.primary
                }
            />

            <path
                d="
                    M 44 63
                    C 44 52, 51 50, 60 50
                    C 69 50, 76 52, 76 63
                    L 76 80
                    L 60 95
                    L 44 80
                    Z
                "
                fill={
                    monochrome
                        ? color
                        : gradient
                }
                stroke={
                    monochrome
                        ? 'none'
                        : colors.white
                }
                strokeWidth="2"
                strokeLinejoin="round"
            />

        </svg>

    )

}
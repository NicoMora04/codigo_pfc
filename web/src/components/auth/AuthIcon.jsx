// ======================================================
// ICONOGRAFIA REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

const icons = {

    person: (
        <>
            <circle cx="12" cy="7" r="4" />
            <path d="M4 21v-2a8 8 0 0 1 16 0v2Z" />
        </>
    ),

    lock: (
        <>
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            <path d="M12 14v3" />
        </>
    ),

    mail: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
        </>
    ),

    eye: (
        <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),

    eyeOff: (
        <>
            <path d="m3 3 18 18" />
            <path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.3 4.1" />
            <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7a10 10 0 0 0 5.8-1.8" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </>
    ),

    check: (
        <path d="m5 12 4 4L19 6" />
    ),

    checkCircle: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 3 3 5-6" />
        </>
    ),

    circle: (
        <circle cx="12" cy="12" r="9" />
    ),

    alertCircle: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16h.01" />
        </>
    ),

    alertTriangle: (
        <>
            <path d="M10.3 4.9 2.9 18a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </>
    ),

    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),

    arrowRight: (
        <>
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </>
    ),

    arrowLeft: (
        <>
            <path d="M19 12H5" />
            <path d="m12 5-7 7 7 7" />
        </>
    ),

    refresh: (
        <>
            <path d="M20 7v5h-5" />
            <path d="M20 12a8 8 0 1 0-2.3 5.7" />
        </>
    ),

    wifiOff: (
        <>
            <path d="m3 3 18 18" />
            <path d="M2 8a16 16 0 0 1 4-2.5" />
            <path d="M10 4a16 16 0 0 1 12 4" />
            <path d="M5 12a11 11 0 0 1 5-2.5" />
            <path d="M14 10a11 11 0 0 1 5 2" />
            <path d="M8 16a6 6 0 0 1 6-1" />
            <circle cx="12" cy="20" r="0.6" />
        </>
    ),

    smartphone: (
        <>
            <rect x="6" y="2" width="12" height="20" rx="2" />
            <path d="M10 5h4" />
            <path d="M11 19h2" />
        </>
    ),

    shield: (
        <>
            <path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6l8-3Z" />
            <path d="m9 12 2 2 4-4" />
        </>
    ),

    info: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5" />
            <path d="M12 8h.01" />
        </>
    ),

}

export default function AuthIcon({

    name,

    size = 20,

    color = 'currentColor',

    strokeWidth = 1.8,

    className = '',

}) {

    const content = icons[name]

    if (!content) {

        return null

    }

    return (

        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`vg-auth-icon ${className}`}
            aria-hidden="true"
            focusable="false"
        >

            {content}

        </svg>

    )

}
import AuthIcon from './AuthIcon.jsx'

// ======================================================
// AVISOS CONTEXTUALES DE AUTENTICACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

const defaultIcons = {
    info: 'info',
    success: 'checkCircle',
    warning: 'alertTriangle',
    error: 'alertCircle',
}

export default function AuthNotice({
    title,
    children,
    tone = 'info',
    icon,
    className = '',
}) {

    const resolvedIcon = icon ?? defaultIcons[tone] ?? 'info'

    return (
        <div
            className={[
                'vg-auth-notice',
                `vg-auth-notice--${tone}`,
                className,
            ].filter(Boolean).join(' ')}
            role={tone === 'error' ? 'alert' : undefined}
        >

            <div className="vg-auth-notice__header">

                <AuthIcon
                    name={resolvedIcon}
                    size={20}
                />

                {title && (

                    <span className="vg-auth-notice__title">
                        {title}
                    </span>

                )}

            </div>

            {children && (

                <div className="vg-auth-notice__content">
                    {children}
                </div>

            )}

        </div>
    )
}
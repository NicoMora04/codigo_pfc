import AuthIcon from './AuthIcon.jsx'

// ======================================================
// ENCABEZADO Y CONTENIDO DE ESTADOS DE AUTENTICACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function AuthStatusCard({
    title,
    description,
    icon,
    tone = 'primary',
    loading = false,
    children,
    actions,
    className = '',
}) {

    return (
        <div
            className={[
                'vg-auth-status',
                `vg-auth-status--${tone}`,
                className,
            ].filter(Boolean).join(' ')}
        >

            <div className="vg-auth-status__header">

                {(icon || loading) && (

                    <div
                        className="vg-auth-status__symbol"
                        aria-hidden="true"
                    >

                        {loading ? (

                            <span className="vg-auth-spinner" />

                        ) : (

                            <AuthIcon
                                name={icon}
                                size={32}
                                strokeWidth={1.9}
                            />

                        )}

                    </div>

                )}

                <h1
                    id="vg-auth-title"
                    className="vg-auth-status__title"
                    tabIndex={-1}
                >
                    {title}
                </h1>

                {description && (

                    <p className="vg-auth-status__description">
                        {description}
                    </p>

                )}

            </div>

            {children && (

                <div className="vg-auth-status__content">
                    {children}
                </div>

            )}

            {actions && (

                <div className="vg-auth-status__actions">
                    {actions}
                </div>

            )}

        </div>
    )
}
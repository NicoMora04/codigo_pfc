import AuthIcon from './AuthIcon.jsx'

// ======================================================
// BOTON REUTILIZABLE DE AUTENTICACION
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function AuthButton({
    children,
    type = 'button',
    variant = 'primary',
    icon,
    iconPosition = 'right',
    loading = false,
    loadingText = 'Procesando...',
    disabled = false,
    onClick,
    className = '',
}) {

    const bloqueado = disabled || loading

    return (
        <button
            type={type}
            className={[
                'vg-auth-button',
                `vg-auth-button--${variant}`,
                className,
            ].filter(Boolean).join(' ')}
            disabled={bloqueado}
            aria-busy={loading}
            onClick={onClick}
        >

            {loading ? (
                <>
                    <span
                        className="vg-auth-spinner vg-auth-spinner--small"
                        aria-hidden="true"
                    />

                    <span>{loadingText}</span>
                </>
            ) : (
                <>
                    {icon && iconPosition === 'left' && (
                        <AuthIcon name={icon} size={20} />
                    )}

                    <span>{children}</span>

                    {icon && iconPosition === 'right' && (
                        <AuthIcon name={icon} size={20} />
                    )}
                </>
            )}

        </button>
    )
}
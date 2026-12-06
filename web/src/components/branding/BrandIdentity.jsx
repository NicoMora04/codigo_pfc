import BrandLogo from './BrandLogo.jsx'

// ======================================================
// IDENTIDAD INSTITUCIONAL REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function BrandIdentity({

    variant = 'horizontal',

    showSlogan = true,

    showUnderline = true,

    logoSize,

    className = '',

}) {

    const compact = variant === 'compact'

    const resolvedLogoSize =

        logoSize ?? (compact ? 44 : 76)

    return (

        <div
            className={[
                'vg-brand',
                `vg-brand--${variant}`,
                className,
            ].filter(Boolean).join(' ')}
        >

            <div className="vg-brand__row">

                <BrandLogo
                    size={resolvedLogoSize}
                    className="vg-brand__logo"
                    decorative
                />

                <div className="vg-brand__name">

                    <span className="vg-brand__title">

                        Voluntariado

                    </span>

                    <span className="vg-brand__subtitle">

                        Geolocalizado

                    </span>

                </div>

            </div>

            {showSlogan && !compact && (

                <div className="vg-brand__slogan">

                    <span>

                        Pequeñas acciones, grandes cambios.

                    </span>

                    {showUnderline && (

                        <svg
                            className="vg-brand__underline"
                            width="84"
                            height="9"
                            viewBox="0 0 84 9"
                            aria-hidden="true"
                            focusable="false"
                        >

                            <path
                                d="M 3 6 Q 40 -2 81 5"
                                fill="none"
                                stroke="#369B7C"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />

                        </svg>

                    )}

                </div>

            )}

        </div>

    )

}
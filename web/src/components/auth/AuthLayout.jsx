import AuthBackground from './AuthBackground.jsx'

import BrandIdentity from '../branding/BrandIdentity.jsx'

import '../../styles/auth.css'

// ======================================================
// ESTRUCTURA REUTILIZABLE DE AUTENTICACION WEB
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

export default function AuthLayout({

    children,

    showBrand = true,

    showSlogan = true,

    className = '',

}) {

    return (

        <main
            className={[
                'vg-auth-page',
                className,
            ].filter(Boolean).join(' ')}
        >

            <AuthBackground>

                <div className="vg-auth-layout">

                    {showBrand && (

                        <header className="vg-auth-layout__brand">

                            <BrandIdentity
                                showSlogan={showSlogan}
                            />

                        </header>

                    )}

                    <section
                        className="vg-auth-card"
                        aria-labelledby="vg-auth-title"
                    >

                        {children}

                    </section>

                </div>

            </AuthBackground>

        </main>

    )

}
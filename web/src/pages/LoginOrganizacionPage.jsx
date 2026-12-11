import {
  useState
} from 'react'

import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom'

import {
  useSesion,
} from '../hooks/useSesion.js'

import {
  ESTADOS_SESION,
} from '../services/session/sessionManagerCore.js'

import {
  iniciarSesion
} from '../services/authService.js'


import BrandLogo from '../components/branding/BrandLogo.jsx'
import AuthIcon from '../components/auth/AuthIcon.jsx'
import './registro-voluntario.css'
import './login-organizacion.css'

function LoginOrganizacionPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)

  const navigate =
    useNavigate()
    const sesion = useSesion()


  const [
    email,
    setEmail
  ] = useState('')


  const [
    password,
    setPassword
  ] = useState('')


  const [
    loading,
    setLoading
  ] = useState(false)


  const [
    error,
    setError
  ] = useState('')

  const autenticacionEnCurso =

  loading ||

  !sesion.inicializada ||

  sesion.estado ===
    ESTADOS_SESION.AUTENTICANDO ||

  sesion.estado ===
    ESTADOS_SESION.RESTAURANDO ||

  sesion.estado ===
    ESTADOS_SESION.CERRANDO

  const handleSubmit =
    async (
      event
    ) => {

      event.preventDefault()
      if (autenticacionEnCurso) {

  return

}

      setError('')


      if (
        !email.trim() ||
        !password
      ) {

        setError(
          'Ingresá tu correo electrónico y contraseña'
        )

        return
      }


      try {

        setLoading(
          true
        )


        await iniciarSesion(
          email.trim(),
          password
        )


       navigate(
  '/mi-perfil',
  {
    replace: true,
  }
)

      }
      catch (error) {

        setError(
          error.message ||
          'No se pudo iniciar sesión'
        )

      }
      finally {

        setLoading(
          false
        )

      }

    }

if (

  sesion.inicializada &&

  sesion.autenticada &&

  sesion.usuario?.rol === 'ORGANIZACION'

) {

  return (

    <Navigate
      to="/mi-perfil"
      replace
    />

  )

}
  return (
    <main className="organization-login-page gv-register-page gv-ambient gv-institution-login">
      <div className="site-container gv-register-container">
        <Link to="/" className="gv-register-back"><AuthIcon name="arrowLeft" size={18} /> Volver al portal público</Link>
        <div className="gv-register-grid gv-institution-grid">
          <aside className="gv-register-brand gv-institution-brand">
            <Link to="/" className="gv-register-brand-link"><BrandLogo size={64} decorative /> GeoVoluntario</Link>
            <svg className="gv-institution-art" viewBox="0 0 220 150" aria-hidden="true" focusable="false">
              <circle cx="110" cy="78" r="67" fill="#ffffff" opacity=".07"/><circle cx="110" cy="78" r="53" fill="#ffffff" opacity=".07"/>
              <rect x="76" y="43" width="68" height="85" rx="8" fill="#e6f2ef"/>
              <path d="M89 57h15v15H89zm27 0h15v15h-15zM89 80h15v15H89zm27 0h15v15h-15z" fill="#369b7c"/>
              <rect x="102" y="104" width="16" height="24" rx="3" fill="#1f6f5c"/>
              <path d="M110 39C78 18 93 2 110 17C127 2 142 18 110 39Z" fill="#f4b942"/>
              <path d="M61 128h98" stroke="#a8d5c5" strokeWidth="2" strokeLinecap="round"/>
              <path d="M49 44v12m-6-6h12M169 86v12m-6-6h12" stroke="#f4b942" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="165" cy="34" r="4" fill="#a8d5c5"/><circle cx="47" cy="103" r="3" fill="#a8d5c5"/>
            </svg>
            <span className="gv-register-eyebrow">Juntos generamos impacto</span>
            <h2>Transformemos comunidades.</h2>
            <p>Dale visibilidad a tu organización y conectá con personas que quieren ayudar.</p>
            <ul className="gv-institution-benefits">
              <li><AuthIcon name="checkCircle" /> Personalizá tu página pública.</li>
              <li><AuthIcon name="checkCircle" /> Conectá con nuevos voluntarios.</li>
              <li><AuthIcon name="checkCircle" /> Compartí tus iniciativas.</li>
            </ul>
          </aside>
          <section className="gv-register-card gv-institution-card" aria-labelledby="gv-institution-title">
            <span className="gv-institution-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h2m2 0h2M9 11h2m2 0h2M10 21v-6h4v6"/></svg></span>
            <h1 id="gv-institution-title">Acceso de organizaciones</h1>
            <p>Ingresá con las mismas credenciales que utilizás en la aplicación móvil para administrar tu perfil público.</p>
            {error && <div className="error-state gv-institution-error" role="alert">{error}</div>}
            <form className="gv-register-form gv-institution-form" onSubmit={handleSubmit} aria-busy={autenticacionEnCurso}>
              <div className="field">
                <label htmlFor="email">Correo electrónico</label>
                <div className="gv-institution-control"><AuthIcon name="mail" /><input id="email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="organizacion@ejemplo.org" autoComplete="email" disabled={autenticacionEnCurso} /></div>
              </div>
              <div className="field">
                <label htmlFor="password">Contraseña</label>
                <div className="gv-institution-control"><AuthIcon name="lock" /><input id="password" type={passwordVisible ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="Ingresá tu contraseña" autoComplete="current-password" disabled={autenticacionEnCurso} /><button type="button" className="gv-institution-eye" aria-label={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setPasswordVisible(v => !v)} disabled={autenticacionEnCurso}><AuthIcon name={passwordVisible ? 'eyeOff' : 'eye'} /></button></div>
              </div>
              <Link to="/restablecer-contrasena" className="gv-institution-recover">¿Olvidaste tu contraseña?</Link>
              <button type="submit" className="primary-button gv-institution-submit" disabled={autenticacionEnCurso}>
                {!sesion.inicializada ? 'Comprobando sesión...' : loading || autenticacionEnCurso ? 'Ingresando...' : 'Iniciar sesión'}
                {!autenticacionEnCurso && <AuthIcon name="arrowRight" />}
              </button>
            </form>
            <div className="gv-institution-register">
              <h2>¿Todavía no tenés una cuenta institucional?</h2>
              <p>El registro y la verificación de organizaciones se realizan desde la aplicación móvil.</p>
              <Link to="/#gv-home-app" className="gv-institution-app"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4m-4 14h4"/></svg> Información de la app para Android <AuthIcon name="arrowRight" size={18} /></Link>
              <Link to="/#gv-home-faq" className="gv-institution-recover">Preguntas frecuentes</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default LoginOrganizacionPage

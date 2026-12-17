import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useOutlet } from 'react-router-dom'
import AuthIcon from '../components/auth/AuthIcon.jsx'
import BrandLogo from '../components/branding/BrandLogo.jsx'
import { PASSWORD_MIN_LENGTH, validarPasswordNueva } from '../utils/passwordPolicy.js'
import { registrarVoluntario } from '../services/authService.js'
import {useLegalConsent, LegalFields} from '../components/legal/LegalConsent.jsx'
import './registro-voluntario.css'

export default function RegistroVoluntarioPage() {
  const legalOutlet = useOutlet()
  const leyendoDocumento = Boolean(legalOutlet)
  const posicionRegistro = useRef(null)
  const registroEnCurso = useRef(false)

  // El formulario permanece montado mientras se lee la ruta hija.
  // No se guardan contraseñas ni datos del formulario en URL, historial o storage.
  useLayoutEffect(() => {
    if (!leyendoDocumento && posicionRegistro.current !== null) {
      window.scrollTo(0, posicionRegistro.current)
      posicionRegistro.current = null
    }
  }, [leyendoDocumento])
  const legal = useLegalConsent()
  const [
    registroVoluntario,
    setRegistroVoluntario,
  ] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    password: '',
    confirmarPassword: '',
  })

  const [
    registrandoVoluntario,
    setRegistrandoVoluntario,
  ] = useState(false)

  const [
    errorRegistroVoluntario,
    setErrorRegistroVoluntario,
  ] = useState('')

  const [
    exitoRegistroVoluntario,
    setExitoRegistroVoluntario,
  ] = useState('')

  const [passwordVisible, setPasswordVisible] = useState(false)
  const [confirmacionVisible, setConfirmacionVisible] = useState(false)

  const confirmacionRef = useRef(null)

  useEffect(() => {
    if (exitoRegistroVoluntario) confirmacionRef.current?.focus()
  }, [exitoRegistroVoluntario])

  function manejarCambioRegistro(
    event
  ) {

    const {
      name,
      value,
    } = event.target

    setRegistroVoluntario(
      anterior => ({
        ...anterior,
        [name]: value,
      })
    )

  }

  async function manejarRegistroVoluntario(
    event
  ) {

    event.preventDefault()
    if (registroEnCurso.current || exitoRegistroVoluntario) return

    setErrorRegistroVoluntario('')
    setExitoRegistroVoluntario('')

    if (
      registroVoluntario.password !==
      registroVoluntario.confirmarPassword
    ) {

      setErrorRegistroVoluntario(
        'Las contraseñas no coinciden'
      )

      return

    }

    const errorPassword = validarPasswordNueva(

      registroVoluntario.password

    )

    if (errorPassword) {

      setErrorRegistroVoluntario(
        errorPassword
      )

      return

    }

    if (!legal.ready) {setErrorRegistroVoluntario("Revisá la información legal antes de continuar.");return}
    try {

      registroEnCurso.current = true
      setRegistrandoVoluntario(true)

      await registrarVoluntario({
        ...(legal.payload ? {aceptacion_legal:legal.payload} : {}),
        nombre:
          registroVoluntario.nombre.trim(),

        apellido:
          registroVoluntario.apellido.trim(),

        email:
          registroVoluntario.email.trim(),

        telefono:
          registroVoluntario.telefono.trim(),

        password:
          registroVoluntario.password,
      })

      setExitoRegistroVoluntario(
        'Cuenta creada correctamente. Ya podés ingresar desde la aplicación móvil.'
      )

      legal.reset()
      setPasswordVisible(false)
      setConfirmacionVisible(false)

      setRegistroVoluntario({
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        password: '',
        confirmarPassword: '',
      })

    }
    catch (error) {
      if (error.message?.startsWith('Los documentos legales cambiaron.')) legal.reload()

      setErrorRegistroVoluntario(
        error.message ||
        'No se pudo crear la cuenta'
      )

    }
    finally {

      registroEnCurso.current = false
      setRegistrandoVoluntario(false)

    }

  }

  return <>
  <main className="gv-register-page gv-ambient gv-volunteer-register"
    hidden={leyendoDocumento} style={leyendoDocumento ? {display:'none'} : undefined}>
    <div className="site-container gv-register-container">
      <Link className="gv-register-back" to="/">Volver al portal público</Link>
      <div className="gv-register-grid">
        <aside className="gv-register-brand">
          <Link to="/" className="gv-register-brand-link"><BrandLogo size={56} decorative /> GeoVoluntario</Link>
          <AuthIcon
            name="person"
            size={100}
            color="#e6f2ef"
            strokeWidth={1.5}
            className="gv-volunteer-art"
          />
          <span className="gv-register-eyebrow">Pequeñas acciones, grandes cambios</span>
          <h2>Sumate al cambio</h2>
          <p>Formá parte de una comunidad solidaria.</p>
          <p className="gv-volunteer-mobile-note">Desde la aplicación móvil:</p>
          <ul className="gv-volunteer-benefits">
            <li><AuthIcon name="checkCircle" /> Descubrí oportunidades cerca tuyo.</li>
            <li><AuthIcon name="checkCircle" /> Participá en actividades de voluntariado.</li>
            <li><AuthIcon name="checkCircle" /> Colaborá mediante donaciones materiales.</li>
            <li><AuthIcon name="checkCircle" /> Conectá con organizaciones sociales.</li>
          </ul>
        </aside>
        <section className="gv-register-card" aria-labelledby="gv-volunteer-register-title">
          {exitoRegistroVoluntario ? (
            <div className="gv-register-confirmation">
              <div role="status" aria-live="polite">
                <div className="gv-register-confirmation-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
                    <circle cx="32" cy="32" r="30" fill="#1f6f5c" />
                    <path d="m18 32 9 9 19-19" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h1 id="gv-volunteer-register-title" ref={confirmacionRef} tabIndex={-1}>¡Tu cuenta fue creada con éxito!</h1>
                <p>{exitoRegistroVoluntario}</p>
              </div>
              <div className="gv-register-next-steps">
                <h2>¿Cómo continuar?</h2>
                <ol>
                  <li>Ingresá en la aplicación móvil de GeoVoluntario.</li>
                  <li>Utilizá el correo y la contraseña que acabás de registrar.</li>
                  <li>Completá tu perfil y descubrí oportunidades para colaborar.</li>
                </ol>
              </div>
              <Link className="primary-button gv-register-return" to="/">Volver al portal público</Link>
              <a href="/#gv-home-app" className="gv-volunteer-app">
                <AuthIcon name="smartphone" />
                Información de descarga para Android
              </a>
              <button type="button" className="gv-register-again" onClick={() => setExitoRegistroVoluntario('')}>Registrar otra cuenta</button>
            </div>
          ) : <>
            <h1 id="gv-volunteer-register-title">Creá tu cuenta de voluntario</h1>
            <p>Registrate desde la web y utilizá las mismas credenciales para ingresar en la aplicación móvil.</p>
            <form
              className="gv-register-form"
              onSubmit={manejarRegistroVoluntario}
              aria-busy={registrandoVoluntario}
            >

              <div className="field-row">

                <div className="field">

                  <label htmlFor="registroNombre">
                    Nombre
                  </label>

                  <input
                    id="registroNombre"
                    placeholder="Ingresá tu nombre"
                    name="nombre"
                    autoComplete="given-name"
                    type="text"
                    value={registroVoluntario.nombre}
                    onChange={manejarCambioRegistro}
                    required
                    disabled={registrandoVoluntario}
                  />

                </div>

                <div className="field">

                  <label htmlFor="registroApellido">
                    Apellido
                  </label>

                  <input
                    id="registroApellido"
                    placeholder="Ingresá tu apellido"
                    name="apellido"
                    autoComplete="family-name"
                    type="text"
                    value={registroVoluntario.apellido}
                    onChange={manejarCambioRegistro}
                    required
                    disabled={registrandoVoluntario}
                  />

                </div>

              </div>

              <div className="field-row">

                <div className="field">

                  <label htmlFor="registroEmail">
                    Correo electrónico
                  </label>

                  <input
                    id="registroEmail"
                    placeholder="nombre@ejemplo.com"
                    name="email"
                    autoComplete="email"
                    type="email"
                    value={registroVoluntario.email}
                    onChange={manejarCambioRegistro}
                    required
                    disabled={registrandoVoluntario}
                  />

                </div>

                <div className="field">

                  <label htmlFor="registroTelefono">
                    Teléfono
                  </label>

                  <input
                    id="registroTelefono"
                    name="telefono"
                    autoComplete="tel"
                    type="tel"
                    value={registroVoluntario.telefono}
                    onChange={manejarCambioRegistro}
                    placeholder="Opcional"
                    disabled={registrandoVoluntario}
                  />

                </div>

              </div>

              <div className="field-row">

                <div className="field">

                  <label htmlFor="registroPassword">
                    Contraseña
                  </label>

                  <div className="gv-volunteer-password">
                    <input
                      id="registroPassword"
                      placeholder="Ingresá tu contraseña"
                      aria-describedby="gv-register-password-hint"
                      name="password"
                      autoComplete="new-password"
                      type={passwordVisible ? 'text' : 'password'}
                      value={registroVoluntario.password}
                      onChange={manejarCambioRegistro}
                      required
                      minLength={PASSWORD_MIN_LENGTH}
                      disabled={registrandoVoluntario}
                    />
                    <button
                      type="button"
                      className="gv-volunteer-eye"
                      aria-label={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setPasswordVisible(value => !value)}
                      disabled={registrandoVoluntario}
                    >
                      <AuthIcon name={passwordVisible ? 'eyeOff' : 'eye'} />
                    </button>
                  </div>

                </div>

                <div className="field">

                  <label htmlFor="registroConfirmarPassword">
                    Confirmar contraseña
                  </label>

                  <div className="gv-volunteer-password">
                    <input
                      id="registroConfirmarPassword"
                      placeholder="Repetí tu contraseña"
                      name="confirmarPassword"
                      autoComplete="new-password"
                      type={confirmacionVisible ? 'text' : 'password'}
                      value={
                        registroVoluntario.confirmarPassword
                      }
                      onChange={manejarCambioRegistro}
                      required
                      minLength={PASSWORD_MIN_LENGTH}
                      disabled={registrandoVoluntario}
                    />
                    <button
                      type="button"
                      className="gv-volunteer-eye"
                      aria-label={confirmacionVisible ? 'Ocultar confirmación de contraseña' : 'Mostrar confirmación de contraseña'}
                      onClick={() => setConfirmacionVisible(value => !value)}
                      disabled={registrandoVoluntario}
                    >
                      <AuthIcon name={confirmacionVisible ? 'eyeOff' : 'eye'} />
                    </button>
                  </div>

                </div>

              </div>

              <p id="gv-register-password-hint" className="gv-register-hint">La contraseña debe tener al menos {PASSWORD_MIN_LENGTH} caracteres.</p>

              <LegalFields legal={legal} disabled={registrandoVoluntario} onOpenDocument={()=>{posicionRegistro.current=window.scrollY}}/>
              {errorRegistroVoluntario && (

                <div
                  className="error-state"
                  role="alert"
                >
                  {errorRegistroVoluntario}
                </div>

              )}

              <button
                type="submit"
                className="primary-button"
                disabled={registrandoVoluntario || !legal.ready}
              >
                {registrandoVoluntario
                  ? 'Creando cuenta...'
                  : 'Crear cuenta de voluntario'}
              </button>

            </form>
            <p className="gv-register-existing">¿Ya tenés una cuenta? Ingresá desde la aplicación móvil.</p>
            <a href="/#gv-home-app" className="gv-volunteer-app">
              <AuthIcon name="smartphone" />
              Información de descarga para Android
            </a>
          </>}
        </section>
      </div>
    </div>
  </main>
  {legalOutlet}
  </>
}

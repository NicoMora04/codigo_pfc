import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/branding/BrandLogo.jsx'
import { PASSWORD_MIN_LENGTH, validarPasswordNueva } from '../utils/passwordPolicy.js'
import { registrarVoluntario } from '../services/authService.js'
import './registro-voluntario.css'

export default function RegistroVoluntarioPage() {
  const registroEnCurso = useRef(false)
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


    try {

      registroEnCurso.current = true
      setRegistrandoVoluntario(true)


      await registrarVoluntario({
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

  return <main className="gv-register-page gv-ambient">
    <div className="site-container gv-register-container">
      <Link className="gv-register-back" to="/">← Volver al portal público</Link>
      <div className="gv-register-grid">
        <aside className="gv-register-brand">
          <Link to="/" className="gv-register-brand-link"><BrandLogo size={64} decorative/> GeoVoluntario</Link>
          <span className="gv-register-eyebrow">Pequeñas acciones, grandes cambios</span>
          <h2>Sumate al cambio</h2>
          <p>Formá parte de una comunidad solidaria.</p>
          <ul><li>Descubrí oportunidades cerca tuyo.</li><li>Colaborá con las causas que te interesan.</li><li>Conectá con organizaciones sociales.</li></ul>
        </aside>
        <section className="gv-register-card" aria-labelledby="gv-volunteer-register-title">
          {exitoRegistroVoluntario ? (
            <div className="gv-register-confirmation">
              <div role="status" aria-live="polite">
                <div className="gv-register-confirmation-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
                    <circle cx="32" cy="32" r="30" fill="#1f6f5c"/>
                    <path d="m18 32 9 9 19-19" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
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
              <a href="/#gv-home-app">Información de descarga para Android</a>
              <button type="button" className="gv-register-again" onClick={() => setExitoRegistroVoluntario('')}>Registrar otra cuenta</button>
            </div>
          ) : <>
          <h1 id="gv-volunteer-register-title">Creá tu cuenta de voluntario</h1>
          <p>Registrate desde la web y utilizá las mismas credenciales para ingresar en la aplicación móvil.</p>
  <form
    className="gv-register-form"
    onSubmit={manejarRegistroVoluntario}
  >

    <div className="field-row">

      <div className="field">

        <label htmlFor="registroNombre">
          Nombre
        </label>

        <input
          id="registroNombre"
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

        <input
          id="registroPassword"
          aria-describedby="gv-register-password-hint"
          name="password"
          autoComplete="new-password"
          type="password"
          value={registroVoluntario.password}
          onChange={manejarCambioRegistro}
          required
          minLength={PASSWORD_MIN_LENGTH}
          disabled={registrandoVoluntario}
        />

      </div>


      <div className="field">

        <label htmlFor="registroConfirmarPassword">
          Confirmar contraseña
        </label>

        <input
          id="registroConfirmarPassword"
          name="confirmarPassword"
          autoComplete="new-password"
          type="password"
          value={
            registroVoluntario.confirmarPassword
          }
          onChange={manejarCambioRegistro}
          required
          minLength={PASSWORD_MIN_LENGTH}
          disabled={registrandoVoluntario}
        />

      </div>

    </div>


    <p id="gv-register-password-hint" className="gv-register-hint">La contraseña debe tener al menos {PASSWORD_MIN_LENGTH} caracteres.</p>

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
      disabled={registrandoVoluntario}
    >
      {registrandoVoluntario
        ? 'Creando cuenta...'
        : 'Crear cuenta de voluntario'}
    </button>

  </form>
          <p className="gv-register-existing">¿Ya tenés una cuenta? Ingresá desde la aplicación móvil.</p>
          <a href="/#gv-home-app">Información de descarga para Android</a>
          </>}
        </section>
      </div>
    </div>
  </main>
}

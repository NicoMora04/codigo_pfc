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


function LoginOrganizacionPage() {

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

    <main
      className="organization-login-page"
    >

      <div
        className="site-container"
      >

        <section
          className="organization-login-card"
        >

          <div
            className="organization-login-head"
          >

            <span
              className="organization-login-eyebrow"
            >
              Gestión institucional
            </span>


            <h1>
              Acceso de organizaciones
            </h1>


            <p>
              Ingresá con la misma cuenta que utilizás
              en la aplicación móvil para administrar
              tu perfil público.
            </p>

          </div>


          {error && (

            <div
              className="error-state organization-login-error"
            >
              {error}
            </div>

          )}


          <form
            onSubmit={
              handleSubmit
            }
          >

            <div
              className="field"
            >

              <label
                htmlFor="email"
              >
                Correo electrónico
              </label>


              <input
                id="email"
                type="email"
                value={
                  email
                }
                onChange={
                  (
                    event
                  ) => {

                    setEmail(
                      event.target.value
                    )

                  }
                }
                placeholder="organizacion@ejemplo.org"
                autoComplete="email"
               disabled={autenticacionEnCurso}
              />

            </div>


            <div
              className="field"
            >

              <label
                htmlFor="password"
              >
                Contraseña
              </label>


              <input
                id="password"
                type="password"
                value={
                  password
                }
                onChange={
                  (
                    event
                  ) => {

                    setPassword(
                      event.target.value
                    )

                  }
                }
                placeholder="Ingresá tu contraseña"
                autoComplete="current-password"
               disabled={autenticacionEnCurso}
              />

            </div>


            <button
              type="submit"
              className="primary-button organization-login-button"
              disabled={autenticacionEnCurso}
            >

              {!sesion.inicializada

  ? 'Comprobando sesión...'

  : loading

    ? 'Ingresando...'

    : 'Ingresar'}

            </button>

          </form>


          <div
            className="organization-login-footer"
          >

            <Link
              to="/"
            >
              ← Volver al portal público
            </Link>


            <Link
              to="/restablecer-contrasena"
            >
              ¿Olvidaste tu contraseña?
            </Link>

          </div>

        </section>

      </div>

    </main>

  )

}


export default LoginOrganizacionPage
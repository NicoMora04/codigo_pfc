import {
  useEffect,
  useState,
} from 'react'

import AppRoutes from './routes/AppRoutes.jsx'

import {
  inicializarSesionWeb,
} from './services/session/sessionBootstrap.js'


function App() {

  const [
    errorInicializacion,
    setErrorInicializacion,
  ] = useState(false)


  useEffect(() => {

    let activo = true

    inicializarSesionWeb()

      .catch(() => {

        if (activo) {

          setErrorInicializacion(true)

        }

      })

    return () => {

      activo = false

    }

  }, [])


  if (errorInicializacion) {

    return (

      <main className="site-container">

        <div
          className="error-state"
          role="alert"
          style={{
            marginTop: '3rem',
          }}
        >

          No se pudo inicializar el almacenamiento
          seguro de la sesión.

          <p>
            Verificá que el navegador permita el
            almacenamiento local y volvé a cargar
            la página.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={() => window.location.reload()}
          >
            Volver a cargar
          </button>

        </div>

      </main>

    )

  }


  return <AppRoutes />

}


export default App
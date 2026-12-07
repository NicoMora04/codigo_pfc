import {
  Navigate,
  Outlet,
} from 'react-router-dom'

import {
  useSesion,
} from '../hooks/useSesion.js'

import {
  ESTADOS_SESION,
} from '../services/session/sessionManagerCore.js'


function ProtectedOrganizationRoute() {

  const sesion = useSesion()


  // ====================================================
  // ESPERAR RESTAURACION INICIAL
  // ====================================================

  if (

    !sesion.inicializada ||

    sesion.estado ===
      ESTADOS_SESION.RESTAURANDO ||

    sesion.estado ===
      ESTADOS_SESION.AUTENTICANDO ||

    sesion.estado ===
      ESTADOS_SESION.CERRANDO

  ) {

    return (

      <main className="site-container">

        <div
          className="loading-state"
          role="status"
          style={{
            marginTop: '3rem',
          }}
        >

          Comprobando sesión...

        </div>

      </main>

    )

  }


  // ====================================================
  // VERIFICAR AUTENTICACION Y ROL
  // ====================================================

  if (

    !sesion.autenticada ||

    sesion.usuario?.rol !==
      'ORGANIZACION'

  ) {

    return (

      <Navigate
        to="/acceso-organizacion"
        replace
      />

    )

  }


  // ====================================================
  // CONTENIDO PROTEGIDO
  // ====================================================

  return (

    <Outlet
      key={sesion.idSesion}
    />

  )

}


export default ProtectedOrganizationRoute
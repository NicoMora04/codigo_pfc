import RegistroVoluntarioPage from '../pages/RegistroVoluntarioPage.jsx'
import FichaOrganizacionPage from '../pages/FichaOrganizacionPage.jsx'
import PublicOpportunityPage from '../pages/PublicOpportunityPage.jsx'
import {
  Route,
  Routes,
} from 'react-router-dom'

import AppLayout
  from '../components/AppLayout.jsx'

import ProtectedOrganizationRoute
  from '../components/ProtectedOrganizationRoute.jsx'

import HomePage
  from '../pages/HomePage.jsx'

import OrganizacionesPage
  from '../pages/OrganizacionesPage.jsx'

import PerfilOrganizacionPage
  from '../pages/PerfilOrganizacionPage.jsx'

import ResetPasswordPage
  from '../pages/ResetPasswordPage.jsx'

import LoginOrganizacionPage
  from '../pages/LoginOrganizacionPage.jsx'

import MiPerfilOrganizacionPage
  from '../pages/MiPerfilOrganizacionPage.jsx'

import PrevisualizacionPerfilPage
  from '../pages/PrevisualizacionPerfilPage.jsx'

function AppRoutes() {

  return (

    <Routes>

      {/* ================================================= */}
      {/* RUTAS INDEPENDIENTES */}
      {/* ================================================= */}

      <Route
        path="/restablecer-contrasena"
        element={
          <ResetPasswordPage />
        }
      />


      <Route path="/registro-voluntario" element={<RegistroVoluntarioPage />} />

      <Route
        path="/acceso-organizacion"
        element={
          <LoginOrganizacionPage />
        }
      />


      {/* ================================================= */}
      {/* GESTIÓN AUTENTICADA DE ORGANIZACIÓN */}
      {/* ================================================= */}

      <Route
        element={
          <ProtectedOrganizationRoute />
        }
      >

        <Route
          path="/mi-perfil"
          element={
            <div className="gv-ambient gv-editor-surface"><MiPerfilOrganizacionPage /></div>
          }
        />

        <Route
          path="/mi-perfil/previsualizacion"
          element={
            <PrevisualizacionPerfilPage />
          }
        />

      </Route>


      {/* ================================================= */}
      {/* PORTAL PÚBLICO */}
      {/* ================================================= */}

      <Route
        element={
          <AppLayout />
        }
      >

        <Route
          path="/"
          element={
            <HomePage />
          }
        />


        <Route
          path="/organizaciones"
          element={
            <OrganizacionesPage />
          }
        />


        <Route path="/organizaciones/id/:id" element={<FichaOrganizacionPage />} />

        <Route path="/oportunidades/:id" element={<PublicOpportunityPage />} />

        <Route
          path="/organizaciones/:slug"
          element={
            <PerfilOrganizacionPage />
          }
        />

      </Route>

    </Routes>

  )

}


export default AppRoutes
import { lazy } from 'react'
import {LegalPage} from '../components/legal/LegalConsent.jsx'
import CargaDiferida from '../components/CargaDiferida.jsx'
import RegistroVoluntarioPage from '../pages/RegistroVoluntarioPage.jsx'
import PublicOpportunityPage from '../pages/PublicOpportunityPage.jsx'
import {
  Navigate,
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


import ResetPasswordPage
  from '../pages/ResetPasswordPage.jsx'

import LoginOrganizacionPage
  from '../pages/LoginOrganizacionPage.jsx'



// Las rutas privadas solo descargan sus módulos después de superar el guard.
// La proyección pública es independiente de la implementación del editor.
const MiPerfilOrganizacionPage = lazy(() => import('../pages/MiPerfilOrganizacionPage.jsx'))
const PrevisualizacionPerfilPage = lazy(() => import('../pages/PrevisualizacionPerfilPage.jsx'))
const PerfilOrganizacionPage = lazy(() => import('../pages/PerfilOrganizacionPage.jsx'))
const ConstructorStudioDemo = import.meta.env.DEV
  ? lazy(() => import('../components/perfiles/studio/ConstructorStudio.jsx').then(m => ({ default: m.ConstructorStudioDemo })))
  : null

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


      <Route path="/registro-voluntario" element={<RegistroVoluntarioPage />}>
        <Route path="terminos-y-condiciones" element={<LegalPage tipo="terminos" desdeRegistro/>}/>
        <Route path="politica-de-privacidad" element={<LegalPage tipo="privacidad" desdeRegistro/>}/>
      </Route>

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
            <div className="gv-ambient gv-editor-surface"><CargaDiferida key="gestion" mensaje="Cargando Mi perfil…"><MiPerfilOrganizacionPage /></CargaDiferida></div>
          }
        />

        {ConstructorStudioDemo && <Route path="/mi-perfil/constructor-demo" element={<CargaDiferida key="demo" mensaje="Cargando demostración…"><ConstructorStudioDemo /></CargaDiferida>} />}

        <Route
          path="/mi-perfil/previsualizacion"
          element={
            <CargaDiferida key="preview" mensaje="Cargando vista previa…"><PrevisualizacionPerfilPage /></CargaDiferida>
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


        <Route path="/terminos-y-condiciones" element={<LegalPage tipo="terminos"/>} />
        <Route path="/politica-de-privacidad" element={<LegalPage tipo="privacidad"/>} />
        <Route path="/organizaciones/id/:id" element={<Navigate to="/organizaciones" replace />} />

        <Route path="/oportunidades/:id" element={<PublicOpportunityPage />} />

        <Route
          path="/organizaciones/:slug"
          element={
            <CargaDiferida key="publico" mensaje="Cargando perfil público…"><PerfilOrganizacionPage /></CargaDiferida>
          }
        />

      </Route>

    </Routes>

  )

}


export default AppRoutes
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { NavegacionProtegidaContext } from './routes/NavegacionProtegidaContext.js'
import './index.css'
import './styles/design-system.css'
import './styles/portal-ambient.css'
import App from './App.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

// Una sola raíz de datos; AppRoutes conserva sus rutas, guards y carga diferida.
const router = createBrowserRouter([{
  path: '*',
  element: <NavegacionProtegidaContext.Provider value={true}>
    <ScrollToTop />
    <App />
  </NavegacionProtegidaContext.Provider>,
}])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

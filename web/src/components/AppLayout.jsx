import { useState, useId } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSesion } from '../hooks/useSesion.js'
import AppFooter from './AppFooter.jsx'
import BrandLogo from './branding/BrandLogo.jsx'

function AppLayout() {
  const sesion = useSesion()
  const location = useLocation()
  const [openFor, setOpenFor] = useState(null)
  const menuOpen = openFor === location.key
  const navId = useId()
  const close = () => setOpenFor(null)
  const linkClass = ({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
  return (
    <div className="app-shell gv-shell">
      <header className="site-header" onKeyDown={e => { if (e.key === 'Escape') close() }}>
        <div className="site-header__content">
          <NavLink to="/" className="site-brand" onClick={close}>
            <BrandLogo size={42} decorative /> <span>GeoVoluntario</span>
          </NavLink>
          <button type="button" className="gv-menu-toggle" aria-controls={navId}
            aria-expanded={menuOpen} aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpenFor(menuOpen ? null : location.key)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}
            </svg>
          </button>
          <nav id={navId} className={`site-nav${menuOpen ? ' gv-nav-open' : ''}`} aria-label="Navegación principal">
            <NavLink to="/" end className={linkClass} onClick={close}>Inicio</NavLink>
            <NavLink to="/organizaciones" className={linkClass} onClick={close}>Organizaciones</NavLink>
            {sesion.inicializada && <NavLink to={sesion.autenticada ? '/mi-perfil' : '/acceso-organizacion'}
              className="gv-nav-action" onClick={close}>{sesion.autenticada ? 'Mi perfil' : 'Iniciar sesión'}</NavLink>}
          </nav>
        </div>
      </header>
      <Outlet />
      <AppFooter />
    </div>
  )
}
export default AppLayout

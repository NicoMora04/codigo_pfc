import { useState, useId, useLayoutEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useSesion } from '../hooks/useSesion.js'
import AppFooter from './AppFooter.jsx'
import BrandLogo from './branding/BrandLogo.jsx'
import { allowPortalReveal, observePortalReveal } from '../utils/portalReveal.js'
import '../styles/portal-refinement.css'
import { shouldAlignPortalAnchor, markPortalAnchor } from '../utils/portalScroll.js'

function AppLayout() {
  const sesion = useSesion()
  const location = useLocation()
  const navigationType = useNavigationType()
  const shellRef = useRef(null)
  const revealVisitRef = useRef(null)
  useLayoutEffect(() => {
    if (!allowPortalReveal(location, revealVisitRef)) return
    // Preparar elementos fuera de pantalla antes de pintar; los visibles no parpadean.
    return observePortalReveal(shellRef.current, { skipVisible: true })
  }, [location.pathname, location.hash, location.search, location.key])
  const [openFor, setOpenFor] = useState(null)
  const menuOpen = openFor === location.key
  const navId = useId()
  // Los enlaces desde autenticación deben alcanzar el ancla una vez montado el portal.
  useLayoutEffect(() => {
    if (location.pathname !== '/' && location.hash !== '#gv-app-download') return
    if (!shouldAlignPortalAnchor(location, navigationType, window)) return
    const id = {'#gv-app-download':'gv-app-download', '#gv-home-app':'gv-home-app', '#gv-home-faq':'gv-home-faq'}[location.hash]
    if (!id) return
    const target = document.getElementById(id)
    if (!target) return
    let frame, timer, observer, stopped = false
    const align = () => {
      if (stopped) return
      if (frame != null) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (stopped) return
        target.scrollIntoView?.({ block: 'start', behavior: 'instant' })
        markPortalAnchor(location, window)
      })
    }
    const stop = () => {
      stopped = true
      if (frame != null) cancelAnimationFrame(frame)
      clearTimeout(timer)
      observer?.disconnect()
      for (const event of ['wheel','touchstart','pointerdown','keydown']) window.removeEventListener(event, stop)
    }
    align()
    // La llegada de tarjetas y fotos puede cambiar la posición del ancla.
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(align)
      const main = target.closest('main') || document.querySelector('.gv-shell main')
      if (main) observer.observe(main)
    }
    for (const event of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(event, stop, { passive:true })
    timer = setTimeout(stop, 4000)
    return stop
  }, [location.pathname, location.hash, location.key, navigationType])
  const close = () => setOpenFor(null)
  const linkClass = ({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`
  return (
    <div ref={shellRef} className={`app-shell gv-shell gv-ambient${location.pathname === '/' ? ' gv-home-ambient' : ''}${location.pathname === '/organizaciones' ? ' gv-directory' : ''}`}>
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
            <NavLink to="/registro-voluntario" className={linkClass} onClick={close}>Ser voluntario</NavLink>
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

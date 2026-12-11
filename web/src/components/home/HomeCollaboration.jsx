import { Link } from 'react-router-dom'
import { SectionHeader, EmptyState, ErrorState } from '../ui/PortalUI.jsx'
import { organizationSearchUrl } from './homeSearch.js'
import './home-collaboration.css'

const paths = {
  heart: <><path d="M20.8 8.6c0 4-8.8 9.4-8.8 9.4S3.2 12.6 3.2 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z"/><path d="M9 12h6m-3-3v6"/></>,
  box: <><path d="m3 8 9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9M7.5 5.5l9 5"/></>,
  building: <><path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-5h4v5M9 9h1m4 0h1m-6 4h1m4 0h1"/></>,
  food: <><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 2-5 5-5 10h5m0-10v18"/></>,
  paw: <><ellipse cx="5" cy="8" rx="2" ry="3"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="15" cy="5" rx="2" ry="3"/><ellipse cx="20" cy="8" rx="2" ry="3"/><path d="M6 18c0-3 4-7 6-7s6 4 6 7c0 4-4 2-6 2s-6 2-6-2Z"/></>,
  education: <><path d="m2 9 10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6M22 9v7"/></>,
  people: <><circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></>,
  leaf: <><path d="M20 3C8 3 3 9 5 16s15 5 15-13ZM3 21l12-12"/></>,
  health: <><path d="M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13Z"/><path d="M3 12h5l2-4 3 8 2-4h6"/></>,
}
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name] || paths.heart}</svg>
}
function categoryIcon(name = '') {
  const text = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (text.includes('alimento') || text.includes('donacion')) return 'food'
  if (text.includes('animal')) return 'paw'
  if (text.includes('educacion')) return 'education'
  if (text.includes('evento')) return 'people'
  if (text.includes('ambiente')) return 'leaf'
  if (text.includes('salud')) return 'health'
  return 'heart'
}
export default function HomeCollaboration({ tiposActividad = [], cargandoTipos = false, errorTipos = '', onRetry }) {
  return <>
    <section className="gv-home-help" aria-labelledby="gv-help-title">
      <div className="gv-help-inner">
        <SectionHeader title={<span id="gv-help-title">Hay muchas maneras de ayudar</span>} description="Cada aporte cuenta. Elegí cómo querés involucrarte con tu comunidad." />
        <div className="gv-help-grid">
          <Link className="gv-help-card" to="/registro-voluntario" aria-label="Registrarme como voluntario"><span className="gv-help-icon"><Icon name="heart" /></span><h3>Ser voluntario</h3><p>Compartí tu tiempo y tus habilidades. Creá tu cuenta y participá desde la aplicación móvil.</p><span className="gv-help-link">Registrarme como voluntario <span aria-hidden="true">→</span></span></Link>
          <Link className="gv-help-card" to="/organizaciones" aria-label="Conocer organizaciones"><span className="gv-help-icon gv-help-icon--gold"><Icon name="box" /></span><h3>Donar</h3><p>Conocé las organizaciones de tu comunidad y consultá cómo colaborar con ellas.</p><span className="gv-help-link">Conocer organizaciones <span aria-hidden="true">→</span></span></Link>
          <Link className="gv-help-card" to="/acceso-organizacion" aria-label="Acceso institucional"><span className="gv-help-icon"><Icon name="building" /></span><h3>Sumar una organización</h3><p>Registrá tu organización desde la aplicación móvil. Si ya tenés cuenta, accedé a tu espacio institucional.</p><span className="gv-help-link">Acceso institucional <span aria-hidden="true">→</span></span></Link>
        </div>
      </div>
    </section>
    <section className="gv-home-causes" aria-labelledby="gv-causes-title">
      <div className="gv-help-inner">
        <SectionHeader title={<span id="gv-causes-title">Elegí una causa que te inspire</span>} description="Explorá organizaciones según las actividades que realizan." action={<Link className="gv-help-link" to="/organizaciones">Ver todas las organizaciones <span aria-hidden="true">→</span></Link>} />
        {cargandoTipos ? <div role="status" className="gv-cause-grid"><span className="gv-sr-only">Cargando categorías...</span>{Array.from({length:7}, (_,i)=><div key={i} className="gv-cause-placeholder" aria-hidden="true" />)}</div> : errorTipos ? <ErrorState title="No pudimos cargar las categorías" description={errorTipos} onRetry={onRetry} /> : tiposActividad.length === 0 ? <EmptyState title="No hay categorías disponibles" description="Podés consultar el directorio completo." /> : <div className="gv-cause-grid">{tiposActividad.map(tipo => <Link key={tipo.id_tipo_actividad} className="gv-cause-card" to={organizationSearchUrl({idTipoActividad:tipo.id_tipo_actividad})}><span className="gv-cause-icon"><Icon name={categoryIcon(tipo.nombre)} /></span><span>{tipo.nombre}</span><span className="gv-cause-arrow" aria-hidden="true">→</span></Link>)}</div>}
      </div>
    </section>
  </>
}

import PublicShare from '../components/ui/PublicShare.jsx'
import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerOportunidad } from '../services/publicOpportunityService.js'
import { BACKEND_URL } from '../config/env.js'
import { MediaImage, StatusBadge, Skeleton, ErrorState, EmptyState } from '../components/ui/PortalUI.jsx'
import { initials, opportunityBadges, opportunityDetailLocation } from '../components/ui/portalPresentation.js'
import { opportunityImage } from '../components/home/opportunityImages.js'
import { oportunidadPublicaVigente, oportunidadPublicaSinCupos } from '../utils/publicOpportunityAvailability.js'
import { getCategoryVisual } from '../components/ui/categoryVisuals.js'
import OpportunityCategoryCover from '../components/ui/OpportunityCategoryCover.jsx'
import { publicMapLocation } from '../components/map/publicMapLocation.js'
import '../styles/public-opportunity.css'

const PublicLocationMap = lazy(() => import('../components/map/PublicLocationMap.jsx'))

class MapLoadBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p className="gv-od-muted" role="status">No pudimos cargar el mapa. Recargá la página para reintentar.</p>
      : this.props.children
  }
}

const timezone = 'America/Argentina/Cordoba'
const dateFormat = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeZone: timezone })
const timeFormat = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: timezone })
const paths = {
  back: 'M19 12H5m7-7-7 7 7 7',
  share: 'M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7',
  calendar: 'M3 6h18v15H3zM3 10h18M8 3v6m8-6v6',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-16v6l4 2',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-8-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-5-5a4 4 0 1 0-4 4 4 4 0 0 0 4-4Zm3-4a4 4 0 0 1 0 8',
  check: 'm5 12 4 4L19 6',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm5 17h.01',
  chevron: 'm9 5 7 7-7 7',
}
function Icon({ name }) {
  return <svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}
function text(value) { return typeof value === 'string' ? value.trim() : '' }
function formatDate(value, formatter) {
  const t = Date.parse(value ?? '')
  return Number.isFinite(t) ? formatter.format(t) : ''
}
function DateValue({ value, formatter }) {
  const formatted = formatDate(value, formatter)
  return formatted ? <time dateTime={new Date(value).toISOString()}>{formatted}</time> : <span>No informado</span>
}
function downloadUrl(value) {
  // Reutiliza la configuración existente; no inventa un APK o un deep link.
  if (typeof value !== 'string' || !value.trim()) return null
  const raw = value.trim()
  try {
    const url = new URL(raw, window.location.origin)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
    if (!/^https?:\/\//i.test(raw) && !(raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\'))) return null
    return url.href
  } catch { return null }
}
function Fact({ icon, label, children }) {
  return <div className="gv-od-fact"><span className="gv-od-fact-icon"><Icon name={icon} /></span><div><dt>{label}</dt><dd>{children}</dd></div></div>
}


export default function PublicOpportunityPage() {
  const { id } = useParams()
  return <OpportunityDetail key={id} id={id} />
}
function OpportunityDetail({ id }) {
  const [state, setState] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)
  function retry() {
    setState({ loading: true })
    setAttempt(a => a + 1)
  }

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    obtenerOportunidad(id, { signal: controller.signal })
      .then(item => { if (active) setState({ item }) })
      .catch(e => { if (active) setState({ error: e.status === 404 ? 'missing' : 'error' }) })
    return () => { active = false; controller.abort() }
  }, [id, attempt])
  const o = state.item
  const visible = o && oportunidadPublicaVigente(o)
  const image = opportunityImage(o)
  const categoryVisual = getCategoryVisual(o?.tipo_actividad)
  const badges = visible ? opportunityBadges(o) : []
  const full = visible && oportunidadPublicaSinCupos(o)
  const availability = badges.find(b => b.label === 'Cupos ilimitados' || b.label === 'Sin cupos' || /cupos? disponibles?$/.test(b.label))
  const location = opportunityDetailLocation(o)
  const appUrl = downloadUrl(import.meta.env.VITE_APP_DOWNLOAD_URL)
  return <main className="gv-opportunity-page">
    <div className="site-container gv-od-container">
      <nav className="gv-od-topbar" aria-label="Navegación de oportunidad">
        <Link className="gv-od-back" to="/">Volver al inicio</Link>
        {visible && <PublicShare kind="oportunidad" identifier={id} title={o.titulo} label="Compartir oportunidad" className="gv-od-share-top" compact />}
      </nav>
      {state.loading ? <Skeleton label="Cargando oportunidad" count={1} /> : state.error === 'error' ? <ErrorState title="No pudimos cargar la oportunidad" onRetry={retry} /> : !visible ? <EmptyState title="Oportunidad no disponible" description="Es posible que ya no esté publicada." /> : <>
        <MediaImage src={image?.url} alt={image?.texto_alternativo || ''} backendUrl={BACKEND_URL} className="gv-od-cover" fallback={<OpportunityCategoryCover category={o.tipo_actividad} />} loading="eager" />
        <header className="gv-od-heading">
          <div className="gv-chips">
            {text(o.tipo_actividad) && <span className="gv-od-category" style={{ color: categoryVisual.iconColor, backgroundColor: categoryVisual.backgroundColor }}><span className="gv-od-category-icon"><OpportunityCategoryCover category={o.tipo_actividad} /></span>{o.tipo_actividad}</span>}
            {badges.filter(b => b !== availability).map(b => <StatusBadge key={b.label} tone={b.tone}>{b.label}</StatusBadge>)}
          </div>
          <h1>{o.titulo}</h1>
          {text(o.organizacion) && <div className="gv-od-organization">
            <span className="gv-od-org-avatar" aria-hidden="true">{initials(o.organizacion)}</span>
            <div className="gv-od-org-text"><span className="gv-od-eyebrow">Organización responsable</span>
              {typeof o.organizacion_slug === 'string' && /^[a-z0-9][a-z0-9_-]*$/i.test(o.organizacion_slug) ? (
                <Link className="gv-od-org-link" to={`/organizaciones/${encodeURIComponent(o.organizacion_slug)}`}>
                  {o.organizacion}
                  <Icon name="chevron" />
                </Link>
              ) : (
                <>
                  <strong>{o.organizacion}</strong>
                  <p className="gv-od-org-no-page">
                    Esta organización todavía no tiene una página personalizada publicada.
                  </p>
                </>
              )}
            </div>
          </div>}
        </header>
        <div className="gv-od-layout">
          <div className="gv-od-content">
            <section className="gv-od-panel" aria-labelledby="gv-od-about">
              <h2 id="gv-od-about">Sobre la oportunidad</h2>
              {text(o.descripcion) ? <p className="gv-od-copy">{o.descripcion}</p> : <p className="gv-od-muted">La organización no agregó una descripción.</p>}
            </section>
            {text(o.requisitos) && <section className="gv-od-panel" aria-labelledby="gv-od-requirements">
              <h2 id="gv-od-requirements">Requisitos para participar</h2>
              <p className="gv-od-copy">{o.requisitos}</p>
            </section>}
            <section className="gv-od-panel" aria-labelledby="gv-od-location">
              <h2 id="gv-od-location">Ubicación</h2>
              <div className="gv-od-location"><span className="gv-od-fact-icon"><Icon name="pin" /></span><div><strong>{location || 'Ubicación no informada'}</strong><p className="gv-od-muted">Consultá los detalles de la actividad desde la aplicación.</p></div></div>
              {publicMapLocation(o.ubicacion_publica) ? <MapLoadBoundary><Suspense fallback={<p className="gv-od-muted" role="status">Cargando mapa…</p>}><PublicLocationMap location={o.ubicacion_publica} category={o.tipo_actividad} /></Suspense></MapLoadBoundary> : <p className="gv-od-muted">No hay coordenadas públicas disponibles para esta actividad.</p>}
            </section>
          </div>
          <aside className="gv-od-sidebar" aria-labelledby="gv-od-info">
            <section className="gv-od-panel gv-od-summary">
              <h2 id="gv-od-info">Información de la actividad</h2>
              <dl className="gv-od-facts">
                <Fact icon="calendar" label="Fecha de inicio"><DateValue value={o.fecha_inicio} formatter={dateFormat} /></Fact>
                <Fact icon="calendar" label="Fecha de finalización"><DateValue value={o.fecha_fin} formatter={dateFormat} /></Fact>
                <Fact icon="clock" label="Horario"><DateValue value={o.fecha_inicio} formatter={timeFormat} /> – <DateValue value={o.fecha_fin} formatter={timeFormat} /><small>Hora argentina</small></Fact>
                <Fact icon="pin" label="Ubicación">{location || 'No informada'}</Fact>
                <Fact icon="users" label="Disponibilidad">{availability ? <StatusBadge tone={availability.tone}>{availability.label}</StatusBadge> : 'No informada'}</Fact>
              </dl>
              <div className="gv-od-participation">
                <h3>¿Querés participar?</h3>
                {full ? <p>Esta oportunidad no tiene cupos disponibles.</p> : <>
                  <p>Inscribite en esta oportunidad desde la aplicación móvil GeoVoluntario.</p>
                  {appUrl ? <a className="gv-button gv-button--primary gv-od-app-action" href={appUrl} target="_blank" rel="noopener noreferrer">Descargar GeoVoluntario</a> : <>
                    <Link className="gv-button gv-button--secondary gv-od-app-action" to="/#gv-home-app">Información de la app</Link>
                    <small>La descarga estará disponible próximamente. Si ya tenés la app, buscá esta actividad en ella.</small>
                  </>}
                </>}
                <small>La web es de consulta; las inscripciones se realizan únicamente en la app.</small>
              </div>
            </section>
          </aside>
        </div>
      </>}
    </div>
  </main>
}

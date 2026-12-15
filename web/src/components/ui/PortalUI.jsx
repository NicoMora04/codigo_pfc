import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { initials, publicImageUrl, publicLocation, opportunityBadges } from './portalPresentation.js'
import './portal-ui.css'
import OpportunityCategoryCover from './OpportunityCategoryCover.jsx'
import { getCategoryVisual } from './categoryVisuals.js'
import { usePublicClock } from '../../hooks/usePublicClock.js'

export function Button({ children, to, variant = 'primary', type = 'button', disabled = false, className = '', ...props }) {
  const classes = `gv-button gv-button--${variant} ${className}`
  if (to && !disabled) return <Link to={to} className={classes} {...props}>{children}</Link>
  return <button type={type} disabled={disabled} className={classes} {...props}>{children}</button>
}
export function SectionHeader({ title, description, action, as: Heading = 'h2' }) {
  return <header className="gv-section-header"><div><Heading>{title}</Heading>{description && <p>{description}</p>}</div>{action}</header>
}
export function SearchBar({ value, onChange, onSearch, label = 'Buscar', placeholder = 'Buscar...', disabled = false }) {
  const id = useId()
  return <form className="gv-search" role="search" onSubmit={e => { e.preventDefault(); onSearch?.(value) }}>
    <label className="gv-sr-only" htmlFor={id}>{label}</label>
    <input id={id} type="search" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} />
    <Button type="submit" disabled={disabled}>Buscar</Button>
  </form>
}
export function CategoryChip({ children, selected = false, onClick, onRemove, disabled = false }) {
  if (onRemove) return <button type="button" className="gv-chip gv-chip--selected" onClick={onRemove} disabled={disabled} aria-label={`Quitar filtro ${children}`}>{children} <span aria-hidden="true">×</span></button>
  if (onClick) return <button type="button" className={`gv-chip ${selected ? 'gv-chip--selected' : ''}`} aria-pressed={selected} onClick={onClick} disabled={disabled}>{children}</button>
  return <span className="gv-chip">{children}</span>
}
// El padre mantiene filtros aplicados y temporales por separado.
export function FilterPanel({ children, count = 0, onOpen, onApply, onClear, onCancel, disabled = false }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const trigger = useRef(null)
  function close(cancel) { if (cancel) onCancel?.(); setOpen(false); trigger.current?.focus() }
  return <div className="gv-filter" onKeyDown={e => { if (open && e.key === 'Escape') { e.stopPropagation(); close(true) } }}>
    <button ref={trigger} type="button" className="gv-button gv-button--secondary" aria-expanded={open} aria-controls={id} disabled={disabled} onClick={() => { if (open) close(true); else { onOpen?.(); setOpen(true) } }}>Filtros{count > 0 ? ` (${count})` : ''}</button>
    <section id={id} hidden={!open} className="gv-filter-panel" aria-label="Filtros avanzados">
      <div className="gv-filter-heading"><strong>Filtros avanzados</strong><button type="button" className="gv-icon-button" aria-label="Cerrar filtros" onClick={() => close(true)}>×</button></div>
      {children}
      <div className="gv-filter-actions"><Button variant="secondary" onClick={onClear}>Limpiar</Button><Button onClick={() => { onApply?.(); close(false) }}>Aplicar filtros</Button></div>
    </section>
  </div>
}
export function StatusBadge({ children, tone = 'neutral' }) { return <span className={`gv-badge gv-badge--${tone}`}>{children}</span> }
export function MediaImage({ src, backendUrl = '', alt = '', fallback = 'Imagen no disponible', className = '', loading = 'lazy' }) {
  const resolved = publicImageUrl(src, backendUrl)
  const [failed, setFailed] = useState(null)
  return <div className={`gv-media ${className}`}>
    {resolved && failed !== resolved ? <img key={resolved} src={resolved} alt={alt} loading={loading} onError={() => setFailed(resolved)} /> : <span className="gv-media-fallback" aria-hidden="true">{fallback}</span>}
  </div>
}
export function Skeleton({ label = 'Cargando resultados', count = 3 }) {
  return <div role="status" aria-label={label} className="gv-card-grid"><span className="gv-sr-only">{label}</span>{Array.from({ length: count }, (_, i) => <div key={i} className="gv-card gv-skeleton" aria-hidden="true"><div className="gv-skeleton-cover" /><div className="gv-card-body"><div /><div /><div /></div></div>)}</div>
}
export function EmptyState({ title = 'No encontramos resultados', description = 'Probá con otros criterios de búsqueda.', actionLabel = 'Limpiar filtros', onAction }) {
  return <div className="gv-result-state" role="status"><h3>{title}</h3><p>{description}</p>{onAction && <Button variant="secondary" onClick={onAction}>{actionLabel}</Button>}</div>
}
export function ErrorState({ title = 'No pudimos cargar los resultados', description = 'Intentá nuevamente.', onRetry }) {
  return <div className="gv-result-state"><div role="alert"><h3>{title}</h3><p>{description}</p></div>{onRetry && <Button onClick={onRetry}>Reintentar</Button>}</div>
}
// Los destinos son explícitos: no se inventan slugs ni rutas todavía inexistentes.
export function OrganizationCard({ organization: o, to, backendUrl = '', wholeCard = false }) {
  const name = o.nombre_visible || 'Organización'
  const hasPage = Boolean(to && o.tiene_perfil_publico === true && o.slug)
  const action = 'Ver página web'
  const location = publicLocation(o.ubicacion_aproximada)
  const categories = [...new Set((Array.isArray(o.tipos_actividad) ? o.tipos_actividad : []).filter(v => typeof v === 'string' && v.trim()))]
  const card = <article className="gv-card gv-organization-card">
    <MediaImage src={o.portada?.url} backendUrl={backendUrl} alt={o.portada?.texto_alternativo || ''} fallback={<svg className="gv-org-cover-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-5h4v5M9 9h1m4 0h1m-6 4h1m4 0h1"/></svg>} className="gv-card-cover" />
    <div className="gv-card-body">
      <div className="gv-card-heading"><MediaImage src={o.logo?.url} backendUrl={backendUrl} alt={o.logo?.texto_alternativo || ''} fallback={initials(name)} className="gv-card-logo" /><div><h3>{name}</h3></div></div>
      {o.descripcion_publica && <p className="gv-card-description">{o.descripcion_publica}</p>}
      {location && <p className="gv-card-meta">{location}</p>}
      {categories.length > 0 && <div className="gv-chips">{categories.map(c => <CategoryChip key={c}>{c}</CategoryChip>)}</div>}
      <div className="gv-card-footer">
        {hasPage ? (
          wholeCard ? (
            <span className="gv-button gv-button--secondary">{action}</span>
          ) : (
            <Button to={to} variant="secondary">{action}</Button>
          )
        ) : (
          <p className="gv-organization-no-page">
            Esta organización todavía no tiene una página personalizada publicada.
          </p>
        )}
      </div>
    </div>
  </article>
  return hasPage && wholeCard ? <Link className="gv-organization-link" to={to} aria-label={`Conocer organización: ${name}`}>{card}</Link> : card
}
function OpportunityMetaIcon({ kind }) {
  return <svg className="gv-opportunity-meta-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind === 'location' ? <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></> : <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>}</svg>
}
export function OpportunityCard({ opportunity: o, to, organizationName, category, location, image, backendUrl = '', now, linkTarget }) {
  const currentTime = usePublicClock(now)
  const badges = opportunityBadges(o, currentTime)
  const date = Date.parse(o.fecha_inicio ?? '')
  const card = <article className="gv-card" data-gv-category={getCategoryVisual(category || o.tipo_actividad).imageKey}>
    <MediaImage src={image?.url} backendUrl={backendUrl} alt={image?.texto_alternativo || ''} className="gv-card-cover" fallback={<OpportunityCategoryCover category={category || o.tipo_actividad} />} />
    <div className="gv-card-body">
      {category && <CategoryChip>{category}</CategoryChip>}
      <h3>{o.titulo}</h3>{organizationName && <p className="gv-card-meta">{organizationName}</p>}
      {location && <p className="gv-card-meta gv-opportunity-meta"><OpportunityMetaIcon kind="location" />{location}</p>}
      {Number.isFinite(date) && <time className="gv-opportunity-meta" dateTime={new Date(date).toISOString()}><OpportunityMetaIcon kind="date" />{new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeZone: 'America/Argentina/Cordoba' }).format(date)}</time>}
      <div className="gv-chips">{badges.map(b => <StatusBadge key={b.label} tone={b.tone}>{b.label}</StatusBadge>)}</div>
      {to && <div className="gv-card-footer"><span className="gv-button gv-button--secondary">Ver oportunidad</span></div>}
    </div>
  </article>
  return to ? <Link className="gv-opportunity-link" to={to} target={linkTarget} rel={linkTarget==='_blank'?'noopener noreferrer':undefined} aria-label={`Ver oportunidad: ${o.titulo}`}>{card}</Link> : card
}

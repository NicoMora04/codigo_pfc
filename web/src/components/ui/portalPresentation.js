import { oportunidadPublicaVigente, oportunidadPublicaEnCurso, oportunidadPublicaSinCupos } from '../../utils/publicOpportunityAvailability.js'

// Solo datos públicos entregados por el servidor. No autoriza visibilidad.
export function publicLocation(location) {
  return [location?.localidad, location?.provincia].filter(v => typeof v === 'string' && v.trim()).join(', ')
}
export function initials(name = '') {
  return String(name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(v => Array.from(v)[0]).join('').toUpperCase()
}
export function publicImageUrl(value, backend = '') {
  if (typeof value !== 'string' || !value.trim()) return null
  const url = value.trim()
  if (/^https?:\/\//i.test(url)) {
    try { const parsed = new URL(url); return parsed.username || parsed.password ? null : parsed.href } catch { return null }
  }
  if (/^\/uploads\/(?!\/)/.test(url) && !/[\\\s]/.test(url)) return `${backend.replace(/\/$/, '')}${url}`
  return null
}
export function opportunityBadges(o, now = Date.now()) {
  if (!oportunidadPublicaVigente(o, now)) return [{ label: 'No vigente', tone: 'neutral' }]
  const result = []
  if (oportunidadPublicaEnCurso(o, now)) result.push({ label: 'En curso', tone: 'success' })
  if (o.cupo_ilimitado === true) result.push({ label: 'Cupos ilimitados', tone: 'success' })
  else if (oportunidadPublicaSinCupos(o)) result.push({ label: 'Sin cupos', tone: 'warning' })
  else if (o.cupos_disponibles != null && String(o.cupos_disponibles).trim() && Number.isInteger(Number(o.cupos_disponibles)) && Number(o.cupos_disponibles) > 0) {
    const count = Number(o.cupos_disponibles)
    result.push({ label: `${count} ${count === 1 ? 'cupo disponible' : 'cupos disponibles'}`, tone: 'success' })
  }
  return result
}

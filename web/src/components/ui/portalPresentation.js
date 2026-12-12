import { oportunidadPublicaVigente, oportunidadPublicaEnCurso, oportunidadPublicaSinCupos } from '../../utils/publicOpportunityAvailability.js'

// Solo datos públicos entregados por el servidor. No autoriza visibilidad.
export function publicLocation(location) {
  return joinLocation([location?.localidad, location?.provincia])
}
function joinLocation(parts) {
  const seen = new Set()
  return parts.filter(v => typeof v === 'string' && v.trim()).map(v => v.trim()).filter(v => {
    const key = v.toLocaleLowerCase('es-AR')
    if (seen.has(key)) return false
    // Una dirección geocodificada puede contener ya la localidad o provincia.
    for (const part of v.split(',')) { if (part.trim()) seen.add(part.trim().toLocaleLowerCase('es-AR')) }
    seen.add(key); return true
  }).join(', ')
}
export function opportunityDetailLocation(o) {
  return joinLocation([o?.ubicacion_publica?.tipo === 'EXACTA' && o.ubicacion_publica.radio_km === null ? o.direccion : null, o?.localidad, o?.provincia])
}
export function organizationDetailLocation(profile) {
  const loc = profile?.ubicacion_institucional
  const fallback = profile?.ubicacion_aproximada
  return joinLocation([loc?.es_aproximada === false ? loc.direccion : null, loc?.localidad || fallback?.localidad, loc?.provincia || fallback?.provincia])
}
export function initials(name = '') {
  return String(name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(v => Array.from(v)[0]).join('').toUpperCase()
}
export function publicImageUrl(value, backend = '') {
  if (typeof value !== 'string' || !value.trim()) return null
  const url = value.trim()
  if (['/images/oportunidades/medio-ambiente.webp', '/images/oportunidades/alimentos.webp'].includes(url)) return url
  if (/^\/api\/public\/oportunidades\/[0-9a-f-]{36}\/imagen\?v=[0-9a-f-]{36}\.(jpg|png)$/i.test(url)) return url
  if (/^\/api\/public\/perfiles\/recursos\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(url)) return url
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

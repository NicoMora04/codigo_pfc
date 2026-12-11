const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function organizationDestination(o) {
  if (!o || !uuid.test(o.id_organizacion ?? '')) return null
  const slug = typeof o.slug === 'string' ? o.slug.trim() : ''
  return o.tiene_perfil_publico === true && /^[a-z0-9][a-z0-9_-]*$/i.test(slug)
    ? `/organizaciones/${encodeURIComponent(slug)}`
    : `/organizaciones/id/${encodeURIComponent(o.id_organizacion)}`
}
export function featuredOrganizations(items) {
  if (!Array.isArray(items)) throw new Error('Respuesta de organizaciones inválida')
  const seen = new Set()
  return items.filter(o => {
    if (!organizationDestination(o) || seen.has(o.id_organizacion.toLowerCase())) return false
    seen.add(o.id_organizacion.toLowerCase()); return true
  }).slice(0, 6)
}

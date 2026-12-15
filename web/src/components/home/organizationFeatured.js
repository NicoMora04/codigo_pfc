const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function validOrganization(o) {
  return Boolean(o && uuid.test(o.id_organizacion ?? ''))
}

export function organizationDestination(o) {
  if (!validOrganization(o)) return null
  const slug = typeof o.slug === 'string' ? o.slug.trim() : ''
  return o.tiene_perfil_publico === true && /^[a-z0-9][a-z0-9_-]*$/i.test(slug)
    ? `/organizaciones/${encodeURIComponent(slug)}`
    : null
}
export function featuredOrganizations(items) {
  if (!Array.isArray(items)) throw new Error('Respuesta de organizaciones inválida')
  const seen = new Set()
  return items.filter(o => {
    if (!validOrganization(o) || seen.has(o.id_organizacion.toLowerCase())) return false
    seen.add(o.id_organizacion.toLowerCase())
    return true
  }).slice(0, 6)
}

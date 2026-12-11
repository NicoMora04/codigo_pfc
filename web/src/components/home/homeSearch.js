// Los filtros corresponden al contrato público existente.
export function organizationSearchParams({ nombre = '', idTipoActividad = '', ubicacion = '' } = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries({ nombre, id_tipo_actividad: idTipoActividad, ubicacion })) {
    const clean = String(value ?? '').trim()
    if (clean) params.set(key, clean)
  }
  return params
}
export function organizationSearchUrl(filters) {
  const query = organizationSearchParams(filters).toString()
  return query ? `/organizaciones?${query}` : '/organizaciones'
}

// La URL es la fuente de verdad de los filtros aplicados, no del borrador.
export function readOrganizationSearch(search) {
  const params = new URLSearchParams(search)
  return {
    nombre: (params.get('nombre') || '').trim(),
    idTipoActividad: (params.get('id_tipo_actividad') || '').trim(),
    ubicacion: (params.get('ubicacion') || '').trim(),
  }
}

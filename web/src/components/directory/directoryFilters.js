export const DEFAULT_ORDER = 'nombre_asc'
export const DIRECTORY_ORDERS = [
  { value: DEFAULT_ORDER, label: 'Nombre: A a Z' },
  { value: 'nombre_desc', label: 'Nombre: Z a A' },
  { value: 'disponibilidad', label: 'Con oportunidades disponibles primero' },
]

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalizeOrder(value) {
  return DIRECTORY_ORDERS.some(o => o.value === value) ? value : DEFAULT_ORDER
}

export function normalizeTypeIds(value) {
  const items = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : value == null
        ? []
        : [value]

  const unique = []
  items.forEach(item => {
    const normalized = String(item).trim()
    if (!/^\d+$/.test(normalized)) return
    if (!unique.includes(normalized)) unique.push(normalized)
  })
  return unique
}

export function readDirectorySearch(search) {
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(search)
  return {
    nombre: normalizeText(params.get('nombre')),
    idTipoActividad: normalizeTypeIds(params.getAll('id_tipo_actividad').length > 0 ? params.getAll('id_tipo_actividad') : params.get('id_tipo_actividad')),
    ubicacion: normalizeText(params.get('ubicacion')),
    orden: normalizeOrder(params.get('orden')),
  }
}

export function directoryParams(filters = {}) {
  const params = new URLSearchParams()
  const nombre = normalizeText(filters.nombre)
  const ubicacion = normalizeText(filters.ubicacion)
  const types = normalizeTypeIds(filters.idTipoActividad)
  const order = normalizeOrder(filters.orden)

  if (nombre) params.set('nombre', nombre)
  types.forEach(type => params.append('id_tipo_actividad', type))
  if (ubicacion) params.set('ubicacion', ubicacion)
  if (order !== DEFAULT_ORDER) params.set('orden', order)

  return params
}

export function directoryUrl(filters) {
  const query = directoryParams(filters).toString()
  return query ? `/organizaciones?${query}` : '/organizaciones'
}

export function directoryApiFilters(filters) {
  const { orden, ...rest } = readDirectorySearch(directoryParams(filters))
  return orden === DEFAULT_ORDER ? rest : { ...rest, orden }
}

export function appliedChips(filters, types = []) {
  const chips = []

  if (filters.nombre) {
    chips.push({ key: 'nombre', label: `Nombre: ${filters.nombre}` })
  }

  normalizeTypeIds(filters.idTipoActividad).forEach(typeId => {
    const type = types.find(t => String(t.id_tipo_actividad) === typeId)
    chips.push({ key: 'idTipoActividad', value: typeId, label: `Etiqueta: ${type?.nombre || 'seleccionada'}` })
  })

  if (filters.ubicacion) {
    chips.push({ key: 'ubicacion', label: `Ubicación: ${filters.ubicacion}` })
  }

  return chips
}

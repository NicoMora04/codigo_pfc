import { publicMapLocation } from '../../map/publicMapLocation.js'
const texto = v => typeof v === 'string' ? v.trim() || null : null
// Same fail-closed policy for private preview and the public response.
export function normalizarUbicacionInstitucional(value) {
  if (!value) return null
  const es_aproximada = typeof value.es_aproximada === 'boolean' ? value.es_aproximada : null
  const direccion = es_aproximada === false ? texto(value.direccion) : null
  const localidad = texto(value.localidad), provincia = texto(value.provincia)
  if (!direccion && !localidad && !provincia) return null
  const point = direccion && value.mapa_disponible !== false ? publicMapLocation({ tipo:'EXACTA',radio_km:null,latitud:value.latitud,longitud:value.longitud }) : null
  return { direccion, localidad, provincia, es_aproximada, latitud:point?.lat ?? null, longitud:point?.lng ?? null, mapa_disponible:Boolean(point) }
}

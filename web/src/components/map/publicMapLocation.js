function number(value) {
  if (!['string','number'].includes(typeof value) || String(value).trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}
export function publicMapLocation(value) {
  const lat = number(value?.latitud), lng = number(value?.longitud)
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  if (value.tipo === 'EXACTA' && value.radio_km === null) return { lat, lng, radius: null }
  const km = number(value.radio_km)
  if (value.tipo === 'RADIO' && km !== null && km > 0 && km <= 999.99) return { lat, lng, radius: km * 1000 }
  return null
}

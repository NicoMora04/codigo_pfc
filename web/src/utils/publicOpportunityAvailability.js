// Las fechas de la API son instantes ISO; no se comparan fechas como texto.
export function oportunidadPublicaVigente(oportunidad, ahora = Date.now()) {
  const fin = Date.parse(oportunidad?.fecha_fin ?? '')
  return Number.isFinite(fin) && fin > ahora &&
    !oportunidad?.eliminado_en &&
    (oportunidad.estado == null || oportunidad.estado === 'PUBLICADA')
}

export function oportunidadPublicaEnCurso(oportunidad, ahora = Date.now()) {
  const inicio = Date.parse(oportunidad?.fecha_inicio ?? '')
  return oportunidadPublicaVigente(oportunidad, ahora) &&
    Number.isFinite(inicio) && inicio <= ahora
}

export function oportunidadPublicaSinCupos(oportunidad) {
  if (oportunidad?.cupo_ilimitado === true) return false
  const cupos = oportunidad?.cupos_disponibles
  return (typeof cupos === 'number' ||
    (typeof cupos === 'string' && cupos.trim() !== '')) &&
    Number.isFinite(Number(cupos)) && Number(cupos) <= 0
}

'use strict';
// Never expose institutional street/coordinates unless explicitly exact.
const texto = v => typeof v === 'string' ? v.trim() || null : null;
function coord(v, limite) {
  if (!['number','string'].includes(typeof v) || !String(v).trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) && Math.abs(n) <= limite ? n : null;
}
function ubicacionInstitucionalPublica(ficha) {
  if (!ficha) return null;
  const es_aproximada = typeof ficha.es_aproximada === 'boolean' ? ficha.es_aproximada : null;
  const direccion = es_aproximada === false ? texto(ficha.direccion) : null;
  const localidad = texto(ficha.localidad), provincia = texto(ficha.provincia);
  if (!direccion && !localidad && !provincia) return null;
  const lat = coord(ficha.latitud,90), lng = coord(ficha.longitud,180);
  const mapa_disponible = Boolean(direccion && lat !== null && lng !== null);
  return {direccion, localidad, provincia, es_aproximada, latitud: mapa_disponible ? lat : null, longitud: mapa_disponible ? lng : null, mapa_disponible};
}
module.exports = { ubicacionInstitucionalPublica };

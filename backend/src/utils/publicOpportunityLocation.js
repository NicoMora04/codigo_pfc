// La ubicación de una oportunidad RADIO es el centro de referencia elegido en la app.
// No consultar ubicaciones del usuario ni devolver la dirección de referencia privada.
function numero(value) {
  if (!['number', 'string'].includes(typeof value) || String(value).trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function ubicacionPublica(row) {
  const latitud = numero(row.latitud), longitud = numero(row.longitud);
  const radio = numero(row.radio_km);
  if (latitud === null || longitud === null || Math.abs(latitud) > 90 || Math.abs(longitud) > 180) return null;
  const aproximada = row.tipo_ubicacion === 'RADIO' || row.es_aproximada === true || radio > 0;
  if (aproximada) {
    if (radio === null || radio <= 0 || radio > 999.99) return null;
    return { latitud, longitud, tipo: 'RADIO', radio_km: radio };
  }
  if (row.tipo_ubicacion !== 'EXACTA' || row.es_aproximada !== false || radio !== null) return null;
  return { latitud, longitud, tipo: 'EXACTA', radio_km: null };
}
module.exports = { ubicacionPublica };

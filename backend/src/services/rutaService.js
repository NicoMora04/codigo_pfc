const BASE = 'https://api.heigit.org/openrouteservice/v2';
const PERFILES = new Set(['driving-car', 'foot-walking', 'cycling-regular']);
class RutaError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function numero(v) {
  if (typeof v !== 'number' && (typeof v !== 'string' || !v.trim())) return NaN;
  return Number(v);
}
function punto(p) {
  const lat = numero(p?.latitud), lon = numero(p?.longitud);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new RutaError(400, 'Las coordenadas de la ruta no son válidas.');
  return [lon, lat];
}
function validar(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new RutaError(400, 'Solicitud inválida.');
  const perfil = body.perfil === undefined ? 'driving-car' : body.perfil;
  if (!PERFILES.has(perfil)) throw new RutaError(400, 'Medio de transporte no permitido.');
  return { perfil, coordinates: [punto(body.origen), punto(body.destino)] };
}
async function obtenerRuta({ perfil, coordinates }) {
  const key = process.env.ORS_API_KEY?.trim();
  if (!key) throw new RutaError(503, 'El servicio de rutas no está configurado.');
  let response, data;
  try {
    response = await fetch(`${BASE}/directions/${perfil}/geojson`, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { Authorization: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ coordinates }),
    });
    if (response.status === 429) throw new RutaError(429, 'Se alcanzó temporalmente el límite de consultas del servicio de rutas.');
    if (response.status === 401 || response.status === 403) throw new RutaError(502, 'No se pudo autenticar con el servicio de rutas.');
    if (!response.ok) throw new RutaError(502, 'El servicio de rutas no pudo calcular el recorrido.');
    data = await response.json();
  } catch (e) {
    if (e instanceof RutaError) throw e;
    if (e.name === 'TimeoutError' || e.name === 'AbortError') throw new RutaError(504, 'El servicio de rutas tardó demasiado en responder.');
    throw new RutaError(502, 'No fue posible obtener una respuesta del servicio de rutas.');
  }
  const f = data?.features?.[0], resumen = f?.properties?.summary, coords = f?.geometry?.coordinates;
  const distance = numero(resumen?.distance), duration = numero(resumen?.duration);
  if (f?.geometry?.type !== 'LineString' || !Array.isArray(coords) || coords.length < 2 || !coords.every(c => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90) || !Number.isFinite(distance) || distance < 0 || !Number.isFinite(duration) || duration < 0) throw new RutaError(502, 'El servicio de rutas devolvió una respuesta incompleta.');
  return { distanciaKm: distance / 1000, duracionMin: duration / 60, coordenadas: coords.map(c => [c[0], c[1]]) };
}
module.exports = { RutaError, validar, obtenerRuta };

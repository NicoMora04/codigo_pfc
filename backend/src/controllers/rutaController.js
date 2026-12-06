const service = require('../services/rutaService');
// Ventanas fijas en memoria, por instancia. No se registran coordenadas ni claves.
const MINUTO = 60000, DIA = 86400000;
let minuto = -1, dia = -1, totalMinuto = 0, totalDia = 0;
const usuarios = new Map();
function limite(nombre, porDefecto) {
  const n = Number(process.env[nombre]);
  return Number.isSafeInteger(n) && n > 0 ? n : porDefecto;
}
function admitir(id, ahora = Date.now()) {
  const m = Math.floor(ahora / MINUTO), d = Math.floor(ahora / DIA);
  if (m !== minuto) { minuto = m; totalMinuto = 0; usuarios.clear(); }
  if (d !== dia) { dia = d; totalDia = 0; }
  const n = usuarios.get(id) || 0;
  if (n >= limite('ORS_LIMIT_USER_MINUTE', 10) || totalMinuto >= limite('ORS_LIMIT_GLOBAL_MINUTE', 40)) return Math.ceil((MINUTO - ahora % MINUTO) / 1000);
  if (totalDia >= limite('ORS_LIMIT_GLOBAL_DAY', 500)) return Math.ceil((DIA - ahora % DIA) / 1000);
  usuarios.set(id, n + 1); totalMinuto++; totalDia++;
  return 0;
}
async function calcular(req, res) {
  try {
    const entrada = service.validar(req.body);
    if (!req.user?.id) return res.status(401).json({ error: 'Token inválido.' });
    if (!process.env.ORS_API_KEY?.trim()) return res.status(503).json({ error: 'El servicio de rutas no está configurado.' });
    const espera = admitir(String(req.user.id));
    if (espera) return res.set('Retry-After', String(espera)).status(429).json({ error: 'Se alcanzó temporalmente el límite de consultas del servicio de rutas.' });
    return res.json(await service.obtenerRuta(entrada));
  } catch (e) {
    if (e instanceof service.RutaError) return res.status(e.status).json({ error: e.message });
    return res.status(500).json({ error: 'No se pudo calcular la ruta.' });
  }
}
module.exports = { calcular };

// MF-01: pruebas de servicios y repositorios reales con adaptador SQL simulado.
// No se conecta a PostgreSQL. Ejecutar: node --test scripts/mf01-regresion.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const pool = {};
const dbPath = require.resolve('../src/config/db');
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: pool };
const oportunidades = require('../src/repositories/oportunidadRepository');
const inscripciones = require('../src/repositories/inscripcionRepository');
const notificaciones = require('../src/repositories/notificacionRepository');
const push = require('../src/repositories/envioPushRepository');
const recomendaciones = require('../src/repositories/recomendacionRepository');
const voluntarios = require('../src/repositories/voluntarioRepository');
const estadisticas = require('../src/repositories/estadisticaRepository');
const servicio = require('../src/services/oportunidadService');
const servicioIns = require('../src/services/inscripcionService');
const servicioRec = require('../src/services/recomendacionService');
const servicioEst = require('../src/services/estadisticaService');
const OP = '11111111-1111-4111-8111-111111111111';
const ORG = '22222222-2222-4222-8222-222222222222';
const VOL = '33333333-3333-4333-8333-333333333333';
const INS = '44444444-4444-4444-8444-444444444444';
const datos = cupoTotal => ({ idOrganizacion: ORG, idTipoActividad: 1, idUbicacion: null, titulo: 'Campaña', descripcion: 'Ayuda', requisitos: null, cupoTotal, fechaInicio: '2099-01-01T00:00:00Z', fechaFin: '2099-01-02T00:00:00Z', urgencia: 'MEDIA', tipoUbicacion: null, radioKm: null, estado: 'BORRADOR' });
const norm = s => s.trim().replace(/\s+/g, ' ');
const row = r => ({rows: [r]});
function consultaOportunidad(cupo, estado = 'BORRADOR') {
  const calls = [];
  pool.query = async (sql, params) => {
    const q = norm(sql); calls.push(q);
    if (q.startsWith('SELECT id_tipo_actividad')) return row({id_tipo_actividad: 1});
    if (q.startsWith('SELECT o.*')) return row({id_oportunidad: OP, id_organizacion: ORG, estado, cupo_total: cupo, cupo_ilimitado: cupo === null, fecha_fin: datos(cupo).fechaFin});
    if (q.startsWith('INSERT INTO oportunidad')) return row({cupo_total: params[6], cupo_ilimitado: params[6] === null});
    if (q.startsWith('UPDATE oportunidad')) return row({cupo_total: params[5], cupo_ilimitado: params[5] === null});
    throw Error('SQL inesperado: ' + q);
  };
  return calls;
}
test('MF01-01: creación admite null explícito y cupos positivos', async () => {
  for (const cupo of [null, 1, 20]) {
    consultaOportunidad(cupo);
    const r = await servicio.crearOportunidad(datos(cupo));
    assert.equal(r.cupo_total, cupo); assert.equal(r.cupo_ilimitado, cupo === null);
  }
});
test('MF01-02: no convierte omisión o datos inválidos en ilimitados', async () => {
  for (const valor of [undefined, 0, -1, 1.5, '20', '', false, 2147483648]) {
    const calls = consultaOportunidad(valor);
    await assert.rejects(servicio.crearOportunidad(datos(valor)), {status: 400});
    assert.ok(!calls.some(q => q.startsWith('INSERT')));
  }
});
test('MF01-03: edición alterna capacidad solo en BORRADOR', async () => {
  consultaOportunidad(20);
  assert.equal((await servicio.actualizarOportunidad(OP, ORG, datos(null))).cupo_total, null);
  consultaOportunidad(null);
  assert.equal((await servicio.actualizarOportunidad(OP, ORG, datos(7))).cupo_total, 7);
  for (const estado of ['PUBLICADA','CERRADA','FINALIZADA','CANCELADA']) {
    const calls = consultaOportunidad(null, estado);
    await assert.rejects(servicio.actualizarOportunidad(OP, ORG, datos(7)), {status: 409});
    assert.ok(!calls.some(q => q.startsWith('UPDATE')));
  }
});
test('MF01-04: el servicio permite solicitar con capacidad ilimitada, no duplicados ni cupo lleno', async () => {
  const original = {...inscripciones}; const buscarOriginal = oportunidades.buscarOportunidadPorId;
  let cupo = null, duplicada = false, estado = 'PUBLICADA', fin = datos(null).fechaFin;
  oportunidades.buscarOportunidadPorId = async () => ({estado, cupo_total: cupo, fecha_fin: fin});
  inscripciones.buscarPorOportunidadYVoluntario = async () => duplicada ? {id_inscripcion: INS} : null;
  inscripciones.contarAceptadasPorOportunidad = async () => 1000;
  inscripciones.crear = async () => ({estado: 'PENDIENTE'});
  try {
    assert.equal((await servicioIns.inscribirse(OP, VOL)).estado, 'PENDIENTE');
    duplicada = true; await assert.rejects(servicioIns.inscribirse(OP, VOL), {status: 409});
    duplicada = false; cupo = 1; await assert.rejects(servicioIns.inscribirse(OP, VOL), {status: 409});
    cupo = null; estado = 'CERRADA'; await assert.rejects(servicioIns.inscribirse(OP, VOL), {status: 400});
    estado = 'PUBLICADA'; fin = '2000-01-01T00:00:00Z'; await assert.rejects(servicioIns.inscribirse(OP, VOL), {status: 400});
  } finally { Object.assign(inscripciones, original); oportunidades.buscarOportunidadPorId = buscarOriginal; }
});
function transaccion({cupo = null, ocupados = 100, vigente = true, estado = 'PUBLICADA', actualiza = true} = {}) {
  const calls = []; let release = 0;
  const client = {
    async query(sql) {
      const q = norm(sql); calls.push(q);
      if (['BEGIN','COMMIT','ROLLBACK'].includes(q)) return {rows: []};
      if (q.includes('FOR UPDATE OF o, org, usr_org')) return {rows: vigente && estado === 'PUBLICADA' ? [{cupo_total: cupo}] : []};
      if (q.includes('FOR UPDATE OF o')) return row({id_inscripcion: INS, id_oportunidad: OP, estado: 'PENDIENTE', cupo_total: cupo, oportunidad_estado: estado, eliminado_en: null, antes_del_fin: vigente});
      if (q.includes('AS cantidad')) return row({cantidad: ocupados});
      if (q.includes('AS cupos_ocupados')) return row({cupos_ocupados: ocupados});
      if (q.startsWith('INSERT INTO inscripcion')) return {rows: actualiza ? [{estado: 'PENDIENTE'}] : []};
      if (q.startsWith('UPDATE inscripcion')) return {rows: actualiza ? [{estado: 'ACEPTADA'}] : []};
      if (q.startsWith('INSERT INTO notificacion')) return {rows: []};
      throw Error('SQL inesperado: ' + q);
    }, release() { release++; }
  };
  pool.connect = async () => client;
  return {calls, released: () => release};
}
test('MF01-05: repositorio permite crear solicitudes ilimitadas bajo bloqueo', async () => {
  const t = transaccion();
  assert.equal((await inscripciones.crear(OP, VOL)).estado, 'PENDIENTE');
  assert.ok(t.calls.some(q => q.includes('FOR UPDATE OF o, org, usr_org')));
  assert.ok(t.calls.includes('COMMIT')); assert.equal(t.released(), 1);
});
test('MF01-06: repositorio limita capacidad finita, rechaza vencidas y conserva rollback', async () => {
  for (const config of [{cupo: 1}, {vigente: false}, {estado: 'CERRADA'}, {actualiza: false}]) {
    const t = transaccion(config);
    await assert.rejects(inscripciones.crear(OP, VOL), {status: 409});
    assert.ok(t.calls.includes('ROLLBACK')); assert.ok(!t.calls.includes('COMMIT')); assert.equal(t.released(), 1);
  }
});
test('MF01-07: aceptación ilimitada mantiene bloqueo, transacción y notificación', async () => {
  const t = transaccion(); const original = notificaciones.crearPorInscripcionAceptada;
  let avisos = 0;
  notificaciones.crearPorInscripcionAceptada = async () => { avisos++; return []; };
  try {
    assert.equal((await inscripciones.aceptarConControlCupo(INS)).estado, 'ACEPTADA');
    assert.ok(t.calls.some(q => q.includes('FOR UPDATE OF o'))); assert.ok(t.calls.includes('COMMIT')); assert.equal(avisos, 1); assert.equal(t.released(), 1);
  } finally { notificaciones.crearPorInscripcionAceptada = original; }
});
test('MF01-08: aceptación rechaza cupo completo, cierre y vencimiento aunque la capacidad sea ilimitada', async () => {
  for (const config of [{cupo: 1}, {vigente: false}, {estado: 'CERRADA'}, {estado: 'FINALIZADA'}, {estado: 'CANCELADA'}, {actualiza: false}]) {
    const t = transaccion(config);
    await assert.rejects(inscripciones.aceptarConControlCupo(INS), {status: 409});
    assert.ok(t.calls.includes('ROLLBACK')); assert.ok(!t.calls.includes('COMMIT')); assert.equal(t.released(), 1);
  }
});
test('MF01-09: SQL de recomendaciones y avisos conserva vigencia y comprueba NULL antes de comparar', async () => {
  let sql;
  pool.query = async q => { sql = norm(q); return {rows: []}; };
  await recomendaciones.obtenerOportunidadesCandidatas(VOL);
  assert.match(sql, /\(o\.cupo_total IS NULL OR \(/); assert.match(sql, /CASE WHEN o\.cupo_total IS NULL THEN NULL ELSE GREATEST/); assert.match(sql, /o\.fecha_fin > NOW\(\)/);
  await notificaciones.listarPorUsuario(VOL);
  assert.match(sql, /\(o\.cupo_total IS NULL OR \(/); assert.match(sql, /o\.fecha_fin > NOW\(\)/);
  await push.esOportunidadNotificable(OP);
  assert.match(sql, /\(o\.cupo_total IS NULL OR \(/); assert.match(sql, /o\.fecha_fin > NOW\(\)/);
});
test('MF01-10: recomendaciones ilimitadas obtienen igual puntaje de disponibilidad que las limitadas con cupo', async () => {
  const orig = {...recomendaciones}; const origIntereses = voluntarios.obtenerIntereses;
  const base = {id_tipo_actividad: 1, fecha_inicio: datos(null).fechaInicio, urgencia: 'MEDIA', estado: 'PUBLICADA'};
  recomendaciones.obtenerHistorialPorTipo = async () => [];
  voluntarios.obtenerIntereses = async () => [];
  recomendaciones.obtenerOportunidadesCandidatas = async () => [
    {...base, id_oportunidad: 'a', cupo_ilimitado: true, cupo_total: null, cupos_disponibles: null},
    {...base, id_oportunidad: 'b', cupo_ilimitado: false, cupo_total: 20, cupos_disponibles: 2},
  ];
  try { const r = await servicioRec.obtenerRecomendaciones(VOL); assert.equal(r.recomendaciones[0].puntaje,r.recomendaciones[1].puntaje); assert.ok(r.recomendaciones[0].puntaje > 0); }
  finally { Object.assign(recomendaciones,orig); voluntarios.obtenerIntereses=origIntereses; }
});
test('MF01-11: estadísticas no inventan un porcentaje de ocupación cuando no existe un límite', async () => {
  const orig = {...estadisticas}; const fila = {id_oportunidad: OP, titulo: 'Campaña', estado: 'PUBLICADA', cupo_total: null, porcentaje_ocupacion: null, voluntarios_aceptados: 15, total_inscripciones: 17, participaciones_completadas: 0};
  for (const k of ['obtenerResumenOrganizacion','obtenerResumenOportunidades','obtenerMetricasInscripciones','obtenerMetricasDonaciones']) estadisticas[k] = async () => ({});
  for (const k of ['obtenerInscripcionesPorEstado','obtenerDonacionesPorEstado','obtenerDonacionesPorCategoria']) estadisticas[k] = async () => [];
  estadisticas.obtenerTopOportunidades = async () => [fila]; estadisticas.obtenerOcupacionOportunidades = async () => [fila];
  try { const r = await servicioEst.obtenerEstadisticasOrganizacion(ORG); assert.equal(r.oportunidades.topParticipacion[0].cupoTotal,null); assert.equal(r.oportunidades.ocupacion[0].cupoTotal,null); assert.equal(r.oportunidades.ocupacion[0].porcentajeOcupacion,null); assert.equal(r.oportunidades.ocupacion[0].voluntariosAceptados,15); }
  finally { Object.assign(estadisticas,orig); }
});

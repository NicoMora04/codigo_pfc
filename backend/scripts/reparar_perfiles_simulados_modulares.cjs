'use strict';

// Uso desde backend: node scripts/reparar_perfiles_simulados_modulares.cjs
// Por defecto se ejecuta toda la reparación y se revierte (ROLLBACK).
// --apply confirma; --verify solamente comprueba el estado esperado.
const { isDeepStrictEqual } = require('node:util');
const { ORGANIZACIONES } = require('./seed_produccion_simulada.cjs');
const { planificarReparacion, publicarSinImagenes, exigir } = require('./perfiles_simulados_modulares.cjs');

function modoDeArgumentos(args) {
  if (args.length === 0 || (args.length === 1 && args[0] === '--dry-run')) return 'dry-run';
  if (args.length === 1 && args[0] === '--apply') return 'apply';
  if (args.length === 1 && args[0] === '--verify') return 'verify';
  throw new Error('Argumentos permitidos: --dry-run (predeterminado), --apply o --verify');
}

async function referenciasCoherentes(client, id, revisionPublicada, borrador, publicado) {
  const { rows } = await client.query(`SELECT id_recurso,revision_version::text
    FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND
    (revision_version IS NULL OR revision_version=$2)`, [id, revisionPublicada]);
  const ids = documento => documento.imagenes.map(x => x.id_recurso).sort();
  const refs = revision => rows.filter(x => x.revision_version === revision).map(x => x.id_recurso).sort();
  exigir(isDeepStrictEqual(ids(borrador), refs(null)) &&
    isDeepStrictEqual(ids(publicado), refs(revisionPublicada)), 'Referencias del perfil inconsistentes');
}

async function preparar(client) {
  // Lista cerrada de los cinco registros del seed original. No se busca por
  // coincidencia parcial de nombres ni por todo el dominio de simulación.
  const { rows } = await client.query(`SELECT p.id_perfil_publico,p.slug,p.estado_publicacion,
    p.revision_publicada::text,o.cuit,o.razon_social,o.estado_verificacion,u.email,u.rol,u.estado_cuenta
    FROM usuario u JOIN organizacion o USING(id_usuario)
    JOIN perfil_publico_organizacion p USING(id_organizacion)
    WHERE u.email=ANY($1::text[]) ORDER BY p.id_perfil_publico FOR UPDATE OF p,o,u`,
  [ORGANIZACIONES.map(x => x.email)]);
  exigir(rows.length === ORGANIZACIONES.length && new Set(rows.map(x => x.email)).size === ORGANIZACIONES.length,
    'No se encontraron exactamente las cinco organizaciones simuladas; no se modificará ninguna');
  const planes = [];
  for (const p of rows) {
    const item = ORGANIZACIONES.find(x => x.email === p.email);
    try {
      exigir(item && p.slug === item.slug && String(p.cuit) === item.cuit && p.razon_social === item.razon,
        'El correo, CUIT, slug o razón social no coinciden con el seed original');
      exigir(p.rol === 'ORGANIZACION' && p.estado_cuenta === 'ACTIVA' && p.estado_verificacion === 'VERIFICADA',
        'Cuenta desactivada o no verificada');
      exigir(p.revision_publicada, 'Falta revisión publicada');
      const id = p.id_perfil_publico;
      const { rows: [b] } = await client.query('SELECT revision::text,documento FROM perfil_publico_borrador WHERE id_perfil_publico=$1 FOR UPDATE', [id]);
      const { rows: [v] } = await client.query('SELECT revision::text,revision_borrador::text,documento FROM perfil_publico_version WHERE id_perfil_publico=$1 AND revision=$2', [id, p.revision_publicada]);
      const { rows: [l] } = await client.query('SELECT documento_perfil_legacy($1,true) AS visible,documento_perfil_legacy($1,false) AS completo', [id]);
      exigir(b && v && l, 'Falta información versionada');
      const plan = planificarReparacion({ estado: p.estado_publicacion, borrador: b.documento, revisionBorrador: b.revision,
        publicado: v.documento, revisionOrigen: v.revision_borrador, legado: l.visible });
      await referenciasCoherentes(client, id, v.revision, b.documento, v.documento);
      if (plan.accion !== 'YA_MODULAR') {
        // No eliminar de la proyección secciones ocultas u otros datos que no
        // formen parte de la publicación histórica que estamos convirtiendo.
        exigir(isDeepStrictEqual(l.completo, v.documento), 'La proyección completa contiene diferencias o secciones ocultas');
      }
      planes.push({ p, b, v, plan });
    } catch (error) {
      throw new Error(`${item?.clave || 'organización simulada'}: ${error.message}`);
    }
  }
  return planes;
}

async function reparar(client, modo, baseEsperada) {
  exigir(['dry-run', 'apply', 'verify'].includes(modo), 'Modo inválido');
  exigir(typeof baseEsperada === 'string' && baseEsperada.trim(), 'DB_NAME debe estar configurada explícitamente');
  await client.query('BEGIN');
  try {
    await client.query("SET LOCAL lock_timeout = '10s'");
    await client.query('SET LOCAL search_path = public, pg_catalog');
    const { rows: [{ base }] } = await client.query('SELECT current_database() AS base');
    exigir(base === baseEsperada, 'La base conectada no coincide con DB_NAME');
    // Comparte el bloqueo del seed y la limpieza originales.
    await client.query('SELECT pg_advisory_xact_lock($1)', [20261216]);
    const planes = await preparar(client);
    if (modo === 'verify') exigir(planes.every(x => x.plan.accion === 'YA_MODULAR'),
      'Todavía hay perfiles por convertir o publicar');
    const resumen = [];
    // Sólo se escribe una vez que los cinco perfiles superaron el preflight.
    for (const { p, b, v, plan } of planes) {
      let revisionBorrador = b.revision;
      let revisionPublicada = v.revision;
      if (plan.accion === 'CONVERTIR_Y_PUBLICAR') {
        const { rows: [nuevo] } = await client.query(`UPDATE perfil_publico_borrador
          SET documento=$2,revision=revision+1,actualizado_en=now()
          WHERE id_perfil_publico=$1 AND revision=$3 RETURNING revision::text`,
        [p.id_perfil_publico, plan.documento, b.revision]);
        exigir(nuevo, 'Revisión desactualizada');
        revisionBorrador = nuevo.revision;
      }
      if (plan.accion !== 'YA_MODULAR') {
        revisionPublicada = await publicarSinImagenes(client, p.id_perfil_publico, revisionBorrador, plan.documento,
          { retirarSeccionesLegadas: true });
      }
      resumen.push({ perfil: p.slug, accion: plan.accion, borrador: revisionBorrador, publicado: revisionPublicada,
        cambios_pendientes: false });
    }
    // Verificación final sobre las filas reales, no sólo el resultado esperado.
    const finales = await preparar(client);
    exigir(finales.every(x => x.plan.accion === 'YA_MODULAR'), 'La comprobación final detectó perfiles sin sincronizar');
    // También comprueba las FK diferidas en dry-run y antes del COMMIT.
    await client.query('SET CONSTRAINTS ALL IMMEDIATE');
    await client.query(modo === 'apply' ? 'COMMIT' : 'ROLLBACK');
    return { base, modo, resumen };
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch (rollback) { error.rollback = rollback; }
    throw error;
  }
}

async function main() {
  const modo = modoDeArgumentos(process.argv.slice(2));
  require('dotenv').config({ quiet: true });
  const pool = require('../src/config/db');
  let client;
  try {
    client = await pool.connect();
    const resultado = await reparar(client, modo, process.env.DB_NAME);
    console.log(`Base: ${resultado.base} | Modo: ${resultado.modo}`);
    console.table(resultado.resumen);
    if (modo === 'apply') console.log('Corrección confirmada. Las versiones anteriores se conservan.');
    else if (modo === 'verify') console.log('Verificación OK: cinco perfiles modulares sin cambios pendientes; sin escrituras persistidas.');
    else console.log('Prueba OK: los cinco perfiles quedaron correctos dentro de la transacción y se ejecutó ROLLBACK. No se guardaron cambios.');
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

if (require.main === module) main().catch(error => {
  console.error('No se pudo completar la reparación:', error.message);
  if (error.rollback) console.error('No se confirmó el ROLLBACK; comprobar el estado de la conexión/base antes de reintentar.');
  process.exitCode = 1;
});

module.exports = { reparar, modoDeArgumentos };

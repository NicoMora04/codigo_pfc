'use strict';

const { SIM_DOMAIN } = require('./seed_produccion_simulada.cjs');

async function limpiar(client, incluirAdmins = false, adminEmails = []) {
  await client.query('SELECT pg_advisory_xact_lock($1)', [20261216]);
  const dominio = `%@${SIM_DOMAIN}`;

  const { rows: [{ count: cantidad }] } = await client.query(
    'SELECT count(*)::int AS count FROM usuario WHERE email LIKE $1', [dominio]
  );
  if (!cantidad) return { cuentas_simuladas: 0, administradores_eliminados: 0 };

  await client.query(`DELETE FROM notificacion n WHERE
    n.id_usuario IN (SELECT id_usuario FROM usuario WHERE email LIKE $1)
    OR n.id_inscripcion IN (
      SELECT i.id_inscripcion FROM inscripcion i
      JOIN perfil_voluntario v ON v.id_usuario=i.id_voluntario
      JOIN usuario u ON u.id_usuario=v.id_usuario WHERE u.email LIKE $1)
    OR n.id_donacion IN (
      SELECT d.id_donacion FROM donacion d
      JOIN perfil_voluntario v ON v.id_usuario=d.id_voluntario
      JOIN usuario u ON u.id_usuario=v.id_usuario WHERE u.email LIKE $1)
    OR n.id_oportunidad IN (
      SELECT o.id_oportunidad FROM oportunidad o
      JOIN organizacion g ON g.id_organizacion=o.id_organizacion
      JOIN usuario u ON u.id_usuario=g.id_usuario WHERE u.email LIKE $1)`, [dominio]);

  await client.query(`DELETE FROM calificacion WHERE id_inscripcion IN (
    SELECT i.id_inscripcion FROM inscripcion i
    JOIN oportunidad o ON o.id_oportunidad=i.id_oportunidad
    JOIN organizacion g ON g.id_organizacion=o.id_organizacion
    JOIN usuario uo ON uo.id_usuario=g.id_usuario
    JOIN usuario uv ON uv.id_usuario=i.id_voluntario
    WHERE uo.email LIKE $1 OR uv.email LIKE $1)`, [dominio]);
  await client.query(`DELETE FROM inscripcion WHERE id_oportunidad IN (
    SELECT o.id_oportunidad FROM oportunidad o JOIN organizacion g USING(id_organizacion)
    JOIN usuario u ON u.id_usuario=g.id_usuario WHERE u.email LIKE $1)
    OR id_voluntario IN (SELECT id_usuario FROM usuario WHERE email LIKE $1)`, [dominio]);
  await client.query(`DELETE FROM historial_estado_donacion WHERE id_donacion IN (
    SELECT d.id_donacion FROM donacion d
    JOIN organizacion g ON g.id_organizacion=d.id_organizacion
    JOIN usuario uo ON uo.id_usuario=g.id_usuario
    JOIN usuario uv ON uv.id_usuario=d.id_voluntario
    WHERE uo.email LIKE $1 OR uv.email LIKE $1)`, [dominio]);
  await client.query(`DELETE FROM donacion WHERE id_organizacion IN (
    SELECT g.id_organizacion FROM organizacion g JOIN usuario u USING(id_usuario) WHERE u.email LIKE $1)
    OR id_voluntario IN (SELECT id_usuario FROM usuario WHERE email LIKE $1)`, [dominio]);
  await client.query(`DELETE FROM imagen_oportunidad WHERE id_oportunidad IN (
    SELECT o.id_oportunidad FROM oportunidad o JOIN organizacion g USING(id_organizacion)
    JOIN usuario u ON u.id_usuario=g.id_usuario WHERE u.email LIKE $1)`, [dominio]);
  await client.query(`DELETE FROM oportunidad WHERE id_organizacion IN (
    SELECT g.id_organizacion FROM organizacion g JOIN usuario u USING(id_usuario) WHERE u.email LIKE $1)`, [dominio]);

  const { rows: ubicaciones } = await client.query(`SELECT id_ubicacion FROM ubicacion WHERE
    id_ubicacion IN (SELECT id_ubicacion FROM organizacion g JOIN usuario u USING(id_usuario) WHERE u.email LIKE $1)
    OR id_ubicacion IN (SELECT id_ubicacion FROM perfil_voluntario v JOIN usuario u USING(id_usuario) WHERE u.email LIKE $1)`, [dominio]);
  await client.query('DELETE FROM usuario WHERE email LIKE $1', [dominio]);
  if (ubicaciones.length) await client.query('DELETE FROM ubicacion WHERE id_ubicacion=ANY($1::uuid[])', [ubicaciones.map(x => x.id_ubicacion)]);

  let administradoresEliminados = 0;
  if (incluirAdmins) {
    const { rowCount } = await client.query(`DELETE FROM usuario
      WHERE rol='ADMIN' AND lower(email)=ANY($1::text[])`, [adminEmails.map(x => x.toLowerCase())]);
    administradoresEliminados = rowCount;
  }
  return { cuentas_simuladas: cantidad, administradores_eliminados: administradoresEliminados };
}

async function main() {
  require('dotenv').config({ quiet: true });
  const pool = require('../src/config/db');
  const client = await pool.connect();
  const incluirAdmins = process.env.ELIMINAR_ADMINS === 'true';
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim()).filter(Boolean);
  if (incluirAdmins && adminEmails.length !== 2) {
    console.error('Para eliminar administradores se requieren exactamente dos correos en ADMIN_EMAILS.');
    process.exitCode = 1;
    await pool.end();
    return;
  }
  try {
    await client.query('BEGIN');
    const resumen = await limpiar(client, incluirAdmins, adminEmails);
    await client.query('COMMIT');
    console.log('Limpieza simulada confirmada.');
    console.table(resumen);
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch {}
    console.error('No se pudo limpiar la simulación:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) main();

module.exports = { limpiar };

const pool = require('../config/db');

// Lista cerrada: el nombre de columna nunca proviene directamente del usuario.
const COLUMNAS = Object.freeze({ logo: 'foto_perfil_url', portada: 'portada_url' });
const columnaImagen = tipo => Object.hasOwn(COLUMNAS, tipo) ? COLUMNAS[tipo] : null;
const errorHttp = (status, mensaje) => Object.assign(new Error(mensaje), { status });

async function actualizarTelefono(idUsuario, telefono) {
  const resultado = await pool.query(`
    UPDATE organizacion SET telefono = $2, actualizado_en = NOW()
    WHERE id_usuario = $1
    RETURNING id_organizacion, telefono
  `, [idUsuario, telefono]);
  if (!resultado.rows.length) throw errorHttp(404, 'No se encontró tu organización');
  return resultado.rows[0];
}

async function actualizarSitioWeb(idUsuario, url) {
  const resultado = await pool.query(`
    UPDATE organizacion SET sitio_web_externo = $2, actualizado_en = NOW()
    WHERE id_usuario = $1
    RETURNING id_organizacion, sitio_web_externo
  `, [idUsuario, url]);
  if (!resultado.rows.length) throw errorHttp(404, 'No se encontró tu organización');
  return resultado.rows[0];
}

async function actualizarImagen(idUsuario, tipo, url) {
  const columna = columnaImagen(tipo);
  if (!columna) throw Object.assign(errorHttp(400, 'Tipo de imagen institucional inválido'), { imagenNoPersistida: true });
  let cliente;
  let intentoCommit = false;
  let descartarConexion = false;
  try {
    cliente = await pool.connect();
    await cliente.query('BEGIN');
    const anterior = await cliente.query(`
      SELECT ${columna} FROM organizacion WHERE id_usuario = $1 FOR UPDATE
    `, [idUsuario]);
    if (!anterior.rows.length) throw errorHttp(404, 'No se encontró tu organización');
    const resultado = await cliente.query(`
      UPDATE organizacion SET ${columna} = $2, actualizado_en = NOW()
      WHERE id_usuario = $1 RETURNING id_organizacion, ${columna}
    `, [idUsuario, url]);
    if (resultado.rows.length !== 1) throw errorHttp(404, 'No se encontró tu organización');
    intentoCommit = true;
    await cliente.query('COMMIT');
    return { organizacion: resultado.rows[0], imagenAnterior: anterior.rows[0][columna] };
  } catch (error) {
    if (cliente) {
      try { await cliente.query('ROLLBACK'); }
      catch { descartarConexion = true; }
    }
    // Ante un COMMIT de resultado incierto no borrar el archivo nuevo: podría
    // ser el que quedó referenciado por la base de datos.
    if (!intentoCommit) error.imagenNoPersistida = true;
    throw error;
  } finally {
    if (cliente) cliente.release(descartarConexion);
  }
}

module.exports = { columnaImagen, actualizarTelefono, actualizarSitioWeb, actualizarImagen };

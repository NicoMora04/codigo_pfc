const pool = require('../config/db');


// ======================================================
// OBTENER FOTO ACTUAL
// ======================================================

const obtenerFoto = async (idUsuario) => {

  const resultado = await pool.query(
    `
    SELECT
      id_usuario,
      foto_perfil_url
    FROM perfil_voluntario
    WHERE id_usuario = $1
    `,
    [idUsuario]
  );

  return resultado.rows[0] || null;

};


// ======================================================
// ACTUALIZAR O ELIMINAR FOTO
// ======================================================

const actualizarFoto = async (
  idUsuario,
  fotoPerfilUrl
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    const resultadoAnterior = await client.query(
      `
      SELECT foto_perfil_url
      FROM perfil_voluntario
      WHERE id_usuario = $1
      FOR UPDATE
      `,
      [idUsuario]
    );

    if (resultadoAnterior.rows.length === 0) {

      const error = new Error(
        'No se encontró el perfil del voluntario'
      );

      error.status = 404;

      throw error;

    }

    const fotoAnterior =
      resultadoAnterior.rows[0].foto_perfil_url;

    const resultado = await client.query(
      `
      UPDATE perfil_voluntario

      SET
        foto_perfil_url = $1,
        actualizado_en = NOW()

      WHERE id_usuario = $2

      RETURNING
        id_usuario,
        nombre,
        apellido,
        telefono,
        foto_perfil_url
      `,
      [
        fotoPerfilUrl,
        idUsuario
      ]
    );

    await client.query('COMMIT');

    return {
      voluntario: resultado.rows[0],
      fotoAnterior
    };

  } catch (error) {

    await client.query('ROLLBACK');

    throw error;

  } finally {

    client.release();

  }

};


module.exports = {
  obtenerFoto,
  actualizarFoto
};
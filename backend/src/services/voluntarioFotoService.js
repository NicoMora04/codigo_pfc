const fs = require('fs/promises');
const path = require('path');

const voluntarioFotoRepository =
  require('../repositories/voluntarioFotoRepository');


const directorioImagenes = path.join(
  __dirname,
  '../../uploads/perfiles'
);

const prefijoUrl = '/uploads/perfiles/';


// ======================================================
// ELIMINACIÓN SEGURA DE ARCHIVOS
// ======================================================

const eliminarArchivo = async (ruta) => {

  if (
    typeof ruta !== 'string' ||
    !ruta.startsWith(prefijoUrl)
  ) {
    return;
  }

  const nombreArchivo =
    ruta.slice(prefijoUrl.length);

  if (
    !/^perfil-\d+-\d+\.(jpg|jpeg|png)$/i
      .test(nombreArchivo)
  ) {
    return;
  }

  const rutaArchivo = path.join(
    directorioImagenes,
    nombreArchivo
  );

  try {

    await fs.unlink(rutaArchivo);

  } catch (error) {

    if (error.code !== 'ENOENT') {

      console.warn(
        'No se pudo eliminar una foto anterior:',
        error.code
      );

    }

  }

};


// ======================================================
// CARGAR O REEMPLAZAR FOTO
// ======================================================

const guardarFoto = async (
  idUsuario,
  archivo
) => {

  if (!archivo?.filename) {

    const error = new Error(
      'Debe seleccionarse una imagen'
    );

    error.status = 400;

    throw error;

  }

  const nuevaUrl =
    `${prefijoUrl}${archivo.filename}`;

  const resultado =
    await voluntarioFotoRepository
      .actualizarFoto(
        idUsuario,
        nuevaUrl
      );

  if (
    resultado.fotoAnterior &&
    resultado.fotoAnterior !== nuevaUrl
  ) {

    await eliminarArchivo(
      resultado.fotoAnterior
    );

  }

  return resultado.voluntario;

};


// ======================================================
// ELIMINAR FOTO DE PERFIL
// ======================================================

const eliminarFoto = async (idUsuario) => {

  const resultado =
    await voluntarioFotoRepository
      .actualizarFoto(
        idUsuario,
        null
      );

  if (resultado.fotoAnterior) {

    await eliminarArchivo(
      resultado.fotoAnterior
    );

  }

  return resultado.voluntario;

};


module.exports = {
  guardarFoto,
  eliminarFoto
};
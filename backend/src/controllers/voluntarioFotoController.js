const voluntarioFotoService =
  require('../services/voluntarioFotoService');


// ======================================================
// RESPUESTA DE ERROR
// ======================================================

const responderError = (res, error) => {

  console.error(
    'ERROR EN FOTO DE PERFIL DEL VOLUNTARIO:',
    error
  );

  const status =
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500

      ? error.status

      : 500;

  return res.status(status).json({

    error:

      status === 500

        ? 'No se pudo completar la operación'

        : error.message

  });

};


// ======================================================
// GUARDAR FOTO
// ======================================================

const guardarFoto = async (req, res) => {

  try {

    const voluntario =
      await voluntarioFotoService
        .guardarFoto(
          req.user.id,
          req.file
        );

    return res.status(200).json({

      mensaje:
        'Foto de perfil actualizada correctamente',

      voluntario

    });

  } catch (error) {

    return responderError(res, error);

  }

};


// ======================================================
// ELIMINAR FOTO
// ======================================================

const eliminarFoto = async (req, res) => {

  try {

    const voluntario =
      await voluntarioFotoService
        .eliminarFoto(req.user.id);

    return res.status(200).json({

      mensaje:
        'Foto de perfil eliminada correctamente',

      voluntario

    });

  } catch (error) {

    return responderError(res, error);

  }

};


module.exports = {
  guardarFoto,
  eliminarFoto
};
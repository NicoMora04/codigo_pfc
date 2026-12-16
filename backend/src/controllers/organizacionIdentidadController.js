const servicio = require('../services/organizacionIdentidadService');

const responder = async (res, operacion) => {
  try {
    const organizacion = await operacion();
    return res.status(200).json({ organizacion });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error('Error al guardar identidad institucional:', error.code || error.name);
    return res.status(status).json({ error: status === 500 ? 'No se pudo completar el cambio institucional' : error.message });
  }
};

exports.actualizarTelefono = (req, res) => responder(res, () => servicio.actualizarTelefono(req.user.id, req.body?.telefono));
exports.actualizarSitioWeb = (req, res) => responder(res, () => servicio.actualizarSitioWeb(req.user.id, req.body?.sitio_web_externo));
exports.guardarImagen = (req, res) => responder(res, () => servicio.guardarImagen(req.user.id, req.params.tipo, req.file));
exports.eliminarImagen = (req, res) => responder(res, () => servicio.eliminarImagen(req.user.id, req.params.tipo));

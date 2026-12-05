const tipoActividadRepository =
  require('../repositories/tipoActividadRepository');


// ======================================================
// CONSULTAR CATÁLOGO DE TIPOS DE ACTIVIDAD
// ======================================================

exports.listarTiposActividad = async () => {

  const tiposActividad =
    await tipoActividadRepository
      .listarTiposActividad();

  return tiposActividad;

};
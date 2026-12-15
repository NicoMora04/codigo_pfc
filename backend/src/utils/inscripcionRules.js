// ======================================================
// DETERMINAR SI UNA INSCRIPCIÓN PUEDE CANCELARSE
// Solo se permite mientras la oportunidad siga PUBLICADA.
// ======================================================

const puedeCancelarInscripcion = (
  inscripcion,
  ahora = new Date()
) => {

  if (!inscripcion) {
    return false;
  }

  if (!['PENDIENTE', 'ACEPTADA'].includes(inscripcion.estado)) {
    return false;
  }

  if (inscripcion.oportunidad_estado !== 'PUBLICADA') {
    return false;
  }

  if (inscripcion.fecha_fin == null) {
    return false;
  }

  const fechaFin = new Date(inscripcion.fecha_fin).getTime();
  const momentoActual = ahora.getTime();

  if (
    !Number.isFinite(fechaFin) ||
    !Number.isFinite(momentoActual) ||
    fechaFin <= momentoActual
  ) {
    return false;
  }

  return true;

};

module.exports = {
  puedeCancelarInscripcion,
};

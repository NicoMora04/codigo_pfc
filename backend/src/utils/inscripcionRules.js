const HORAS_MINIMAS_BAJA = 24;

const MILISEGUNDOS_POR_HORA =
  60 * 60 * 1000;


// ======================================================
// DETERMINAR SI UNA INSCRIPCIÓN PUEDE CANCELARSE
// F3.C.17
// ======================================================

const puedeCancelarInscripcion = (
  inscripcion,
  ahora = new Date()
) => {

  if (!inscripcion) {

    return false;

  }

  const estadoInscripcion =
    inscripcion.estado;

  const estadoOportunidad =
    inscripcion.oportunidad_estado;


  // Solo solicitudes pendientes o aceptadas.

  if (
    ![
      'PENDIENTE',
      'ACEPTADA'
    ].includes(estadoInscripcion)
  ) {

    return false;

  }


  const fechaFin =
    new Date(inscripcion.fecha_fin).getTime();

  const momentoActual =
    ahora.getTime();


  if (
    !Number.isFinite(fechaFin) ||
    !Number.isFinite(momentoActual) ||
    fechaFin <= momentoActual
  ) {

    return false;

  }


  // Oportunidad publicada y vigente.

  if (estadoOportunidad === 'PUBLICADA') {

    return true;

  }


  // Oportunidad cerrada.
  // Solo las inscripciones aceptadas pueden cancelarse.

  if (
    estadoOportunidad === 'CERRADA' &&
    estadoInscripcion === 'ACEPTADA'
  ) {

    const fechaInicio =
      new Date(
        inscripcion.fecha_inicio
      ).getTime();

    if (!Number.isFinite(fechaInicio)) {

      return false;

    }

    const tiempoRestante =
      fechaInicio - momentoActual;

    const limite =
      HORAS_MINIMAS_BAJA *
      MILISEGUNDOS_POR_HORA;

    return tiempoRestante >= limite;

  }


  return false;

};


module.exports = {

  puedeCancelarInscripcion,

  HORAS_MINIMAS_BAJA,

};
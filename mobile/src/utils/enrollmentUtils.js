// ======================================================
// UTILIDADES DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================


// ======================================================
// FILTROS DISPONIBLES
// ======================================================

export const FILTROS_INSCRIPCIONES = Object.freeze([

  { key: 'TODAS', label: 'Todas' },

  { key: 'PENDIENTE', label: 'Pendientes' },

  { key: 'ACEPTADA', label: 'Aceptadas' },

  { key: 'RECHAZADA', label: 'Rechazadas' },

  {
    key: 'CANCELADA',
    label: 'Inscripciones canceladas',
  },

  {
    key: 'ACTIVIDAD_CANCELADA',
    label: 'Actividades canceladas',
  },

  { key: 'COMPLETADA', label: 'Completadas' },

  { key: 'AUSENTE', label: 'Ausentes' },


]);


// ======================================================
// OBTENER ESTADO VISUAL
// ======================================================

export function obtenerEstadoVisualInscripcion(inscripcion) {

  if (!inscripcion) {

    return null;

  }


  // 1. Cancelación de la actividad por la organización.

  if (inscripcion.oportunidad_estado === 'CANCELADA') {

    return 'ACTIVIDAD_CANCELADA';

  }


  // 2. Conservar los resultados individuales definitivos.

  if (

    [

      'COMPLETADA',

      'AUSENTE',

      'RECHAZADA',

      'CANCELADA',

    ].includes(inscripcion.estado)

  ) {

    return inscripcion.estado;

  }


  // Una actividad finalizada conserva el estado individual de la inscripción.

  return inscripcion.estado ?? null;

}

// ======================================================
// OBTENER ESTADO COMO TEXTO
// ======================================================

const ETIQUETAS_ESTADOS = Object.freeze({

  PENDIENTE: 'Solicitud pendiente',

  ACEPTADA: 'Inscripción aceptada',

  RECHAZADA: 'Inscripción rechazada',

  CANCELADA: 'Inscripción cancelada',

  COMPLETADA: 'Actividad completada',

  AUSENTE: 'Ausente',

  ACTIVIDAD_CANCELADA: 'Actividad cancelada',

  ACTIVIDAD_FINALIZADA: 'Actividad finalizada',

});


export function obtenerEstadoMostrado(inscripcion) {

  const estado =
    obtenerEstadoVisualInscripcion(inscripcion);

  return ETIQUETAS_ESTADOS[estado] ||
    estado ||
    'Estado no disponible';

}


// ======================================================
// FILTRAR INSCRIPCIONES POR ESTADO VISUAL EFECTIVO
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

export function filtrarInscripciones(

  inscripciones = [],

  filtroEstado = 'TODAS'

) {

  if (!Array.isArray(inscripciones)) {

    return [];

  }


  if (filtroEstado === 'TODAS') {

    return inscripciones;

  }


  return inscripciones.filter(inscripcion =>

    obtenerEstadoVisualInscripcion(inscripcion) ===
      filtroEstado

  );

}

// ======================================================
// RESUMEN DE INSCRIPCIONES
// ======================================================

export function obtenerResumenInscripciones(
  inscripciones = []
) {

  const resumen = {

    total: 0,

    pendientes: 0,

    aceptadas: 0,

    completadas: 0,

  };


  if (!Array.isArray(inscripciones)) {

    return resumen;

  }


  resumen.total = inscripciones.length;


  inscripciones.forEach(inscripcion => {

    const estadoVisual =
      obtenerEstadoVisualInscripcion(inscripcion);


    switch (estadoVisual) {

      case 'PENDIENTE':

        resumen.pendientes += 1;

        break;


      case 'ACEPTADA':

        resumen.aceptadas += 1;

        break;


      case 'COMPLETADA':

        resumen.completadas += 1;

        break;


      default:

        break;

    }

  });


  return resumen;

}


// ======================================================
// DETERMINAR SI SE PUEDE CANCELAR
// ======================================================

export function puedeCancelarInscripcion(
  inscripcion,
  ahora = new Date()
) {

  if (!inscripcion) {
    return false;
  }

  const estadoInscripcion =
    inscripcion.estado;

  const estadoOportunidad =
    inscripcion.oportunidad_estado;

  if (
    !['PENDIENTE', 'ACEPTADA']
      .includes(estadoInscripcion)
  ) {
    return false;
  }

  if (
    inscripcion.fecha_fin == null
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
  // Permite retirar solicitudes y cancelar aceptaciones.

  if (estadoOportunidad === 'PUBLICADA') {
    return true;
  }

  // Oportunidad cerrada.
  // Solo aceptadas y hasta 24 horas antes del inicio.

  if (
    estadoOportunidad === 'CERRADA' &&
    estadoInscripcion === 'ACEPTADA'
  ) {

    if (inscripcion.fecha_inicio == null) {
      return false;
    }

    const fechaInicio =
      new Date(inscripcion.fecha_inicio).getTime();

    if (!Number.isFinite(fechaInicio)) {
      return false;
    }

    const horasMinimas = 24;

    const plazoMinimo =
      horasMinimas * 60 * 60 * 1000;

    return (
      fechaInicio - momentoActual >= plazoMinimo
    );

  }

  return false;

}

// ======================================================
// MOTIVO DE CANCELACIÓN NO DISPONIBLE
// F3.C.17
// ======================================================

export function obtenerMotivoCancelacionNoDisponible(
  inscripcion,
  ahora = new Date()
) {

  if (!inscripcion) {
    return null;
  }

  if (
    !['PENDIENTE', 'ACEPTADA']
      .includes(inscripcion.estado)
  ) {
    return null;
  }

  if (
    puedeCancelarInscripcion(inscripcion, ahora)
  ) {
    return null;
  }

  if (
    inscripcion.oportunidad_estado === 'FINALIZADA'
  ) {

    return 'Actividad finalizada.';

  }

  if (
    inscripcion.oportunidad_estado === 'CANCELADA'
  ) {

    return 'Actividad cancelada.';

  }

  if (inscripcion.fecha_fin != null) {

    const fechaFin =
      new Date(inscripcion.fecha_fin).getTime();

    if (
      Number.isFinite(fechaFin) &&
      fechaFin <= ahora.getTime()
    ) {

      return 'La actividad ha terminado.';

    }

  }

  if (
    inscripcion.oportunidad_estado === 'CERRADA' &&
    inscripcion.estado === 'ACEPTADA'
  ) {

    return 'Finalizó el plazo para darte de baja.';

  }

  if (
    inscripcion.oportunidad_estado === 'CERRADA'
  ) {

    return 	'Inscripciones cerradas.';

  }

  return null;

}
// ======================================================
// DETERMINAR SI SE PUEDE QUITAR DEL LISTADO
// ======================================================

export function puedeOcultarInscripcion(inscripcion) {

  if (!inscripcion) {

    return false;

  }


  return (

    inscripcion.estado === 'RECHAZADA' ||

    inscripcion.estado === 'CANCELADA' ||

    inscripcion.oportunidad_estado === 'CANCELADA'

  );

}


// ======================================================
// DETERMINAR SI SE PUEDE CALIFICAR
// ======================================================

export function puedeCalificarInscripcion(inscripcion) {

  return (

    inscripcion?.estado === 'COMPLETADA' &&

    !inscripcion.calificada_por_voluntario

  );

}


// ======================================================
// DETERMINAR SI YA FUE CALIFICADA
// ======================================================

export function inscripcionCalificada(inscripcion) {

  return (

    inscripcion?.estado === 'COMPLETADA' &&

    Boolean(inscripcion.calificada_por_voluntario)

  );

}


// ======================================================
// MENSAJES PERSONALIZADOS DE PARTICIPACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

const MENSAJES_PARTICIPACION = Object.freeze({

  PENDIENTE: {

    breve:
      'Esperando confirmación de la organización.',

    detalle:
      'Tu solicitud fue enviada. La organización deberá revisarla y confirmar tu participación.',

  },

  ACEPTADA: {

    breve:
      'Tu participación está confirmada.',

    detalle:
      'La organización confirmó tu participación. Ya podés prepararte para la actividad.',

  },

  RECHAZADA: {

    breve:
      'Tu solicitud no fue aceptada.',

    detalle:
      'La organización no aceptó tu solicitud de inscripción.',

  },

  CANCELADA: {

    breve:
      'Tu inscripción fue cancelada.',

    detalle:
      'Esta inscripción fue cancelada.',

  },

  COMPLETADA: {

    breve:
      '¡Gracias por tu participación!',

    detalle:
      'Completaste esta actividad. Gracias por contribuir con tu tiempo y compromiso.',

  },

  AUSENTE: {

    breve:
      'La organización registró tu ausencia.',

    detalle:
      'La organización registró tu ausencia en esta actividad.',

  },

  ACTIVIDAD_CANCELADA: {

    breve:
      'Cancelada por la organización.',

    detalle:
      'La organización canceló esta actividad. Ya no será posible participar en ella.',

  },

  ACTIVIDAD_FINALIZADA: {

    breve:
      'Esta actividad ha finalizado.',

    detalle:
      'La actividad ha finalizado.',

  },

});


// ======================================================
// OBTENER MENSAJE PERSONALIZADO
// ======================================================

export function obtenerMensajeParticipacion(

  estado,

  variante = 'detalle'

) {

  const estadoNormalizado =

    typeof estado === 'string'

      ? estado.trim().toUpperCase()

      : '';


  const mensajes =
    MENSAJES_PARTICIPACION[estadoNormalizado];


  return (

    mensajes?.[variante] ||

    mensajes?.detalle ||

    'Consultá el estado actual de tu inscripción.'

  );

}
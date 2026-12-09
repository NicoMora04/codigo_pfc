import { obtenerSituacionTemporal, esOportunidadPublicadaVigente } from '../../utils/opportunityAvailability.js';
import { obtenerInformacionCupos } from '../../utils/capacityUtils.js';
import { formatearFechaCorta, formatearHorario } from '../../utils/dateUtils.js';

// Presentación exclusivamente: no cambia disponibilidad, visibilidad ni permisos.
export function obtenerPresentacionPopup(oportunidad, rol = 'VOLUNTARIO', ahora = new Date()) {
  const o = oportunidad || {};
  const cupos = obtenerInformacionCupos({
    cupoIlimitado: o.cupo_ilimitado,
    cupoTotal: o.cupo_total,
    cuposOcupados: o.cupos_ocupados,
    cuposDisponibles: o.cupos_disponibles,
  });
  const vigente = esOportunidadPublicadaVigente(o, ahora);
  const enCurso = vigente && obtenerSituacionTemporal(o, ahora) === 'EN_CURSO';
  let estado = null;
  let inscripcion = null;

  if (o.estado === 'PUBLICADA') {
    const disponibilidad = !vigente
      ? { label: 'Inscripciones cerradas', variant: 'warning' }
      : cupos.sinCupos
        ? { label: 'Sin cupos disponibles', variant: 'warning' }
        : { label: 'Inscripciones abiertas', variant: 'success' };
    estado = enCurso ? { label: 'En curso', variant: 'info' } : disponibilidad;
    if (enCurso) inscripcion = disponibilidad;
  } else {
    const estados = {
      BORRADOR: { label: 'Borrador', variant: 'neutral' },
      CERRADA: { label: 'Inscripciones cerradas', variant: 'warning' },
      FINALIZADA: { label: 'Actividad finalizada', variant: 'neutral' },
      CANCELADA: { label: 'Actividad cancelada', variant: 'error' },
    };
    estado = Object.prototype.hasOwnProperty.call(estados, o.estado)
      ? estados[o.estado]
      : null;
  }

  const fecha = formatearFechaCorta(o.fecha_inicio);
  const hora = formatearHorario(o.fecha_inicio);
  const fechaTexto = fecha ? (hora ? `${fecha} · ${hora} h` : fecha) : null;
  let cuposTexto = null;
  if (cupos.ilimitado && rol === 'ORGANIZACION' && o.estado !== 'CANCELADA') {
    cuposTexto = cupos.ocupados === null ? 'Cupos ilimitados' : `${cupos.ocupados} / ∞ cupos ocupados`;
  } else if (cupos.ilimitado && vigente) {
    cuposTexto = 'Cupos ilimitados';
  } else if (rol === 'ORGANIZACION' && cupos.datosValidos && o.estado !== 'CANCELADA') {
    cuposTexto = `${cupos.ocupados} de ${cupos.total} cupos ocupados`;
  } else if (vigente && cupos.disponibilidadConfirmada !== null) {
    const n = cupos.disponibilidadConfirmada;
    cuposTexto = `${n} ${n === 1 ? 'cupo disponible' : 'cupos disponibles'}`;
  }

  return { estado, inscripcion, fechaTexto, cuposTexto };
}

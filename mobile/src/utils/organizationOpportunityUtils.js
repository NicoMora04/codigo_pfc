// F3.B: presentation and validation of the existing opportunity contract.
// The backend remains the authority for permissions and transitions.
export const OPPORTUNITY_STATES = Object.freeze([
  { value: 'BORRADOR', label: 'Borrador', plural: 'Borradores', color: '#64748B', background: '#F1F5F9', icon: 'document-text-outline' },
  { value: 'PUBLICADA', label: 'Publicada', plural: 'Publicadas', color: '#1F6F5C', background: '#E6F2EF', icon: 'megaphone-outline' },
  { value: 'CERRADA', label: 'Cerrada', plural: 'Cerradas', color: '#B45309', background: '#FFF6E5', icon: 'lock-closed-outline' },
  { value: 'FINALIZADA', label: 'Finalizada', plural: 'Finalizadas', color: '#367C46', background: '#E6F2EF', icon: 'checkmark-done-outline' },
  { value: 'CANCELADA', label: 'Cancelada', plural: 'Canceladas', color: '#C62828', background: '#FEE2E2', icon: 'close-circle-outline' },
]);
export const NORMAL_LIFECYCLE = OPPORTUNITY_STATES.slice(0, 4);
const UNKNOWN = { label: 'Sin estado informado', color: '#64748B', background: '#F1F5F9', icon: 'help-circle-outline' };
export const opportunityState = value => OPPORTUNITY_STATES.find(s => s.value === value) || UNKNOWN;
export const pendingCount = opportunity => {
  const n = Number(opportunity?.inscripciones_pendientes);
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
};
const ACTIONS_BY_STATE = Object.freeze({
  BORRADOR: ['EDITAR', 'PUBLICAR', 'ELIMINAR'],
  PUBLICADA: ['INSCRIPCIONES', 'CERRAR', 'CANCELAR'],
  CERRADA: ['INSCRIPCIONES', 'FINALIZAR'],
  FINALIZADA: ['INSCRIPCIONES'],
  CANCELADA: ['ELIMINAR'],
});
export const opportunityActions = state => Object.prototype.hasOwnProperty.call(ACTIONS_BY_STATE, state) ? ACTIONS_BY_STATE[state] : [];

// Acción secundaria del menú contextual de cada tarjeta. El menú solo navega;
// las operaciones de negocio se ejecutan dentro de la pantalla de gestión.
const CARD_MANAGEMENT_ACTIONS = Object.freeze({
  BORRADOR: {
    action: 'OPORTUNIDAD',
    label: 'Gestionar oportunidad',
    icon: 'settings-outline',
    description: 'Editar, publicar o eliminar el borrador.',
  },
  PUBLICADA: {
    action: 'INSCRIPCIONES',
    label: 'Gestionar inscripciones',
    icon: 'people-outline',
    description: 'Revisar solicitudes y administrar los participantes de la actividad.',
  },
  CERRADA: {
    action: 'INSCRIPCIONES',
    label: 'Gestionar inscripciones',
    icon: 'people-outline',
    description: 'Consultar las inscripciones y los participantes de la actividad.',
  },
  FINALIZADA: {
    action: 'INSCRIPCIONES',
    label: 'Gestionar participación',
    icon: 'people-outline',
    description: 'Consultar participantes, registrar asistencia y calificar voluntarios.',
  },
  CANCELADA: {
    action: 'OPORTUNIDAD',
    label: 'Gestionar oportunidad',
    icon: 'settings-outline',
    description: 'Consultar la oportunidad y acceder a las opciones para eliminarla.',
  },
});

export const opportunityCardManagementAction = state =>
  CARD_MANAGEMENT_ACTIONS[state] || null;
export function filterOrganizationOpportunities(rows = [], state = 'TODAS', query = '') {
  const search = String(query ?? '').trim().toLowerCase();
  return rows.filter(o => (state === 'TODAS' || (state === 'CON_SOLICITUDES' && pendingCount(o) > 0) || o.estado === state)
    && String(o.titulo ?? '').toLowerCase().includes(search));
}
export function getOrganizationOpportunityFilters(rows = []) {
  return [
    { value: 'TODAS', label: 'Todas', count: rows.length },
    { value: 'CON_SOLICITUDES', label: 'Con solicitudes', count: rows.filter(o => pendingCount(o) > 0).length },
    ...OPPORTUNITY_STATES.map(s => ({ value: s.value, label: s.plural, count: rows.filter(o => o.estado === s.value).length })),
  ];
}
export function opportunityLifecycle(state) {
  // Do not infer history for cancelled or unknown states. This is an illustration of the current state.
  if (state === 'CANCELADA') return [{ ...opportunityState(state), current: true }];
  return NORMAL_LIFECYCLE.map(s => ({ ...s, current: s.value === state }));
}
export function dateOrNull(value) {
  if (value == null || value === '') return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}
export function formatOpportunityDate(value, short = false) {
  const date = dateOrNull(value);
  return date ? (short ? date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : date.toLocaleString('es-AR')) : 'Sin fecha';
}
export function initialOpportunityForm(o = null) {
  return {
    titulo: o?.titulo ?? '', descripcion: o?.descripcion ?? '', requisitos: o?.requisitos ?? '',
    cupoIlimitado: o?.cupo_ilimitado === true || (o != null && o.cupo_total === null),
    cupo: o?.cupo_total == null ? '' : String(o.cupo_total), idTipoActividad: o?.id_tipo_actividad ?? null,
    urgencia: o?.urgencia ?? '', fechaInicio: dateOrNull(o?.fecha_inicio), fechaFin: dateOrNull(o?.fecha_fin),
    tipoUbicacion: o?.tipo_ubicacion ?? '', radioKm: o?.radio_km == null ? '' : String(o.radio_km),
    busquedaUbicacion: o?.id_ubicacion ? (o.direccion || [o.localidad, o.provincia].filter(Boolean).join(', ')) : '',
    ubicacionSeleccionada: o?.id_ubicacion ? {
      idUbicacion: o.id_ubicacion, nombre: o.direccion || o.localidad || 'Ubicación seleccionada',
      detalle: [o.localidad, o.provincia].filter(Boolean).join(', '),
      latitud: o.latitud, longitud: o.longitud, localidad: o.localidad, provincia: o.provincia,
      esAproximada: o.es_aproximada,
    } : null,
  };
}
export function validateOpportunityStep(form, step, forPublish = false) {
  const fail = (field, message) => ({ step, field, message });
  if (step === 1) {
    if (!form.titulo.trim()) return fail('titulo', 'Ingresá un título para la oportunidad.');
    if (form.titulo.trim().length > 150) return fail('titulo', 'El título no puede superar los 150 caracteres.');
    if (!form.descripcion.trim()) return fail('descripcion', 'Ingresá una descripción.');
    if (!form.idTipoActividad) return fail('idTipoActividad', 'Seleccioná un tipo de actividad.');
    if (!form.urgencia) return fail('urgencia', 'Seleccioná el nivel de urgencia.');
  } else if (step === 2) {
    if (!form.cupoIlimitado && (!form.cupo || !Number.isInteger(Number(form.cupo)) || Number(form.cupo) <= 0 || Number(form.cupo) > 2147483647)) return fail('cupo', 'Ingresá un cupo entero mayor a 0.');
  } else if (step === 3) {
    if (!dateOrNull(form.fechaInicio)) return fail('fechaInicio', 'Seleccioná la fecha de inicio.');
    if (!dateOrNull(form.fechaFin)) return fail('fechaFin', 'Seleccioná la fecha de fin.');
    if (new Date(form.fechaFin) <= new Date(form.fechaInicio)) return fail('fechaFin', 'La fecha de fin debe ser posterior a la fecha de inicio.');
    if (forPublish && !form.tipoUbicacion) return fail('tipoUbicacion', 'Seleccioná el tipo de ubicación.');
    if (forPublish && !form.ubicacionSeleccionada) return fail('ubicacionSeleccionada', 'Seleccioná una ubicación.');
    if (form.tipoUbicacion === 'RADIO' && (!form.radioKm || !Number.isFinite(Number(form.radioKm)) || Number(form.radioKm) <= 0 || Number(form.radioKm) > 999.99)) {
      return fail('radioKm', 'Ingresá un radio mayor a 0 y menor o igual a 999,99 km.');
    }
  }
  return null;
}
export function validateOpportunityForm(form, forPublish = false) {
  for (const step of [1, 2, 3]) {
    const error = validateOpportunityStep(form, step, forPublish);
    if (error) return error;
  }
  return null;
}
export function opportunityPayload(form, idUbicacion) {
  return {
    idTipoActividad: form.idTipoActividad, idUbicacion, titulo: form.titulo, descripcion: form.descripcion,
    requisitos: form.requisitos || null, cupoTotal: form.cupoIlimitado ? null : Number(form.cupo),
    fechaInicio: dateOrNull(form.fechaInicio)?.toISOString() ?? null,
    fechaFin: dateOrNull(form.fechaFin)?.toISOString() ?? null,
    urgencia: form.urgencia, tipoUbicacion: form.tipoUbicacion || null,
    radioKm: form.tipoUbicacion === 'RADIO' ? Number(form.radioKm) : null,
  };
}

import { oportunidadPublicaVigente } from './publicOpportunityAvailability.js'

export function oportunidadesPropiasPerfil(lista, ahora = Date.now()) {
  if (!Array.isArray(lista)) throw Error('Respuesta de oportunidades inválida')

  return lista
    .filter(o => o?.estado === 'PUBLICADA' && oportunidadPublicaVigente(o, ahora))
    .map(o => ({
      id_oportunidad: o.id_oportunidad,
      titulo: o.titulo,
      estado: o.estado,
      fecha_inicio: o.fecha_inicio,
      fecha_fin: o.fecha_fin,
      tipo_actividad: o.tipo_actividad,
      imagen_version: o.imagen_version,
      localidad: o.localidad,
      provincia: o.provincia,
      urgencia: o.urgencia,
      cupo_total: o.cupo_total,
      cupo_ilimitado: o.cupo_ilimitado,
      cupos_disponibles: o.cupos_disponibles,
    }))
    .sort((a, b) => Date.parse(a.fecha_inicio) - Date.parse(b.fecha_inicio))
}

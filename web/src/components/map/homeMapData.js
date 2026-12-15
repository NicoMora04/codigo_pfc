import { publicMapLocation } from './publicMapLocation.js'
import { organizationDestination, validOrganization } from '../home/organizationFeatured.js'
import { oportunidadPublicaVigente } from '../../utils/publicOpportunityAvailability.js'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function mapPoints(data, now = Date.now()) {
 if (!Array.isArray(data?.organizaciones) || !Array.isArray(data?.oportunidades)) throw new Error('Respuesta del mapa inválida')
 const seen = new Set(), points = []
 function add(row, kind, id, to, title) {
   const point = publicMapLocation(row.ubicacion_publica), key = `${kind}:${id}`
   if (!point || (kind === 'op' && !to) || seen.has(key) || (kind === 'org' && point.radius !== null)) return
   seen.add(key); points.push({ ...point, key, kind, to, title: String(title || (kind === 'org' ? 'Organización' : 'Oportunidad')), row })
 }
 for (const o of data.organizaciones) if (validOrganization(o)) add(o,'org',o.id_organizacion,organizationDestination(o),o.nombre_visible)
 for (const o of data.oportunidades) if (o && uuid.test(o.id_oportunidad ?? '') && o.estado === 'PUBLICADA' && oportunidadPublicaVigente(o,now) && (o.cupo_ilimitado === true || Number(o.cupos_disponibles) > 0)) add(o,'op',o.id_oportunidad,`/oportunidades/${o.id_oportunidad}`,o.titulo)
 return points
}
export function filterMapPoints(points, filter) { return points.filter(p => filter === 'all' || p.kind === filter) }
// Agrupación por cuadrícula de píxeles a cada zoom, estable respecto del desplazamiento.
export function groupMapPoints(points, project, size = 64) {
 const groups = new Map()
 for (const p of points) {
   const xy = project([p.lat,p.lng]), key = `${Math.floor(xy.x/size)}:${Math.floor(xy.y/size)}`
   if (!groups.has(key)) groups.set(key,[])
   groups.get(key).push(p)
 }
 return [...groups.values()]
}
export function visitorPoint(coords) {
 const lat = coords?.latitude, lng = coords?.longitude
 return typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180 ? [lat,lng] : null
}

import { oportunidadPublicaVigente, oportunidadPublicaSinCupos } from '../../../utils/publicOpportunityAvailability.js'
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
// La configuración controla la selección inicial, no impide consultar el resto de las vigentes.
export function oportunidadesPerfil(oportunidades, contenido, ahora) {
  const ids=new Set()
  const vigentes=(oportunidades||[]).filter(o=>{
    const id=o?.id_oportunidad
    if(!uuid.test(id||'')||ids.has(id)||!oportunidadPublicaVigente(o,ahora))return false
    ids.add(id);return true
  })
  const inicial=vigentes.filter(o=>!contenido.solo_disponibles||!oportunidadPublicaSinCupos(o)).slice(0,contenido.limite)
  return {vigentes,inicial,hayMas:vigentes.length>inicial.length}
}

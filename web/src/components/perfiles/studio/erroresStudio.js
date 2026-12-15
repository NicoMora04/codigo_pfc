import { portadaPrincipal } from '../modular/identidadPortada.js'
import { estructuraDocumento } from './estructuraStudio.js'

export function contextoFoto(objetivo) {
  return { bloque: objetivo.bloque, panel: 'contenido', campo: objetivo.campo === 'item' ? `contenido.items.${objetivo.indice}.imagen` : objetivo.campo === 'galeria' ? 'contenido.imagenes' : 'contenido.imagen', foto: objetivo }
}

export function destinoError(documento, contexto) {
  if (!contexto || typeof contexto !== 'object') return null
  const bloques = estructuraDocumento(documento.bloques).map(x => x.bloque)
  let { bloque, panel, campo } = contexto
  if (campo != null && typeof campo !== 'string') return null
  if (bloque != null && typeof bloque !== 'string') return null
  if (panel === 'identidad' && campo?.startsWith('identidad.')) {
    const portada = portadaPrincipal(documento)
    if (portada) { bloque = portada.id; panel = 'contenido'; campo = campo === 'identidad.nombre_visible' ? 'contenido.titulo' : 'contenido.subtitulo' }
  }
  if (['contacto', 'redes'].includes(panel)) {
    bloque = bloques.find(b => b.tipo === (panel === 'redes' ? 'REDES_SOCIALES' : 'CONTACTO'))?.id
    if (!bloque) return null
    panel = 'contenido'
  }
  if (bloque && !bloques.some(b => b.id === bloque)) return null
  if (!bloque && !['apariencia', 'identidad', 'media'].includes(panel)) return null
  const indice = /^contenido\.items\.(\d+)\./.exec(campo || '')
  return { ...contexto, bloque, panel: bloque ? (panel === 'seccion' ? 'seccion' : 'contenido') : panel, campo, indice: indice ? Number(indice[1]) : contexto.indice }
}

export function errorOperacion(error, contexto = null) {
  if (error?.status === 409) return { mensaje: 'Conflicto o editor no habilitado. No se sobrescribió el borrador. Conservá los cambios y revisá la sesión o la revisión del servidor.', contexto: null }
  return { mensaje: error?.message || 'No se pudo completar la operación', contexto: error?.contexto || (error?.sinContexto || error?.name === 'TypeError' || (error?.status && ![400,413].includes(error.status)) ? null : contexto) }
}

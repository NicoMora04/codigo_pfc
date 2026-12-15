import { catalogo } from '../modular/modelo.js'

// Keep styles attached to their logical item when indices change. No schema changes.
export function operarTarjeta(bloque, tipo, indice) {
  const campos = catalogo.bloques[bloque.tipo]?.campos.items?.lista
  const items = bloque.contenido.items
  if (!campos || !Array.isArray(items)) throw Error('Esta sección no admite tarjetas')
  const orden = items.map((_, i) => i)
  if (tipo === 'agregar') {
    if (items.length >= 30) throw Error('Máximo de 30 elementos')
    items.push(Object.fromEntries(Object.entries(campos).map(([k, regla]) => [k, regla === 'recursoOpcional' ? null : ''])))
    return items.length - 1
  }
  if (!Number.isInteger(indice) || indice < 0 || indice >= items.length) throw Error('Tarjeta no disponible')
  if (tipo === 'duplicar') {
    if (items.length >= 30) throw Error('Máximo de 30 elementos')
    orden.splice(indice + 1, 0, indice)
  } else if (tipo === 'eliminar') orden.splice(indice, 1)
  else if (tipo === 'subir' || tipo === 'bajar') {
    const destino = indice + (tipo === 'subir' ? -1 : 1)
    if (destino < 0 || destino >= items.length) return indice
    ;[orden[indice], orden[destino]] = [orden[destino], orden[indice]]
  } else throw Error('Acción no disponible')
  const nuevosItems = orden.map(i => structuredClone(items[i]))
  const formatos = bloque.estilo.textos
  if (formatos) {
    const nuevos = {}
    for (const [ruta, estilo] of Object.entries(formatos)) {
      const match = /^contenido\.items\.(\d+)\.(.+)$/.exec(ruta)
      if (!match) nuevos[ruta] = estilo
      else orden.forEach((anterior, nuevo) => {
        if (anterior === Number(match[1])) nuevos[`contenido.items.${nuevo}.${match[2]}`] = structuredClone(estilo)
      })
    }
    if (Object.keys(nuevos).length > 160) throw Error('La sección alcanzó el límite de formatos de texto')
    bloque.estilo.textos = nuevos
  }
  if (bloque.estilo.encuadres) {
    const anteriores = bloque.estilo.encuadres
    const nuevos = Object.fromEntries(Object.entries(anteriores).filter(([k]) => !k.startsWith('item.')))
    orden.forEach((anterior, nuevo) => {
      if (anteriores[`item.${anterior}`]) nuevos[`item.${nuevo}`] = structuredClone(anteriores[`item.${anterior}`])
    })
    bloque.estilo.encuadres = nuevos
  }
  bloque.contenido.items = nuevosItems
  return tipo === 'duplicar' ? indice + 1 : tipo === 'subir' ? indice - 1 : tipo === 'bajar' ? indice + 1 : Math.min(indice, orden.length - 1)
}

// Gallery crop keys use the resource ID, so changing order does not move crops.
export function operarFotoGaleria(bloque, tipo, id) {
  if (bloque.tipo !== 'GALERIA') throw Error('Esta sección no es una galería')
  const fotos = bloque.contenido.imagenes
  const indice = fotos.indexOf(id)
  if (indice < 0) throw Error('La fotografía ya no está en esta galería')
  if (tipo === 'eliminar') {
    fotos.splice(indice, 1)
    if (bloque.estilo.encuadres) {
      delete bloque.estilo.encuadres[`galeria.${id}`]
      if (!Object.keys(bloque.estilo.encuadres).length) delete bloque.estilo.encuadres
    }
    return
  }
  if (tipo !== 'subir' && tipo !== 'bajar') throw Error('Acción no disponible')
  const destino = indice + (tipo === 'subir' ? -1 : 1)
  if (destino < 0 || destino >= fotos.length) return
  ;[fotos[indice], fotos[destino]] = [fotos[destino], fotos[indice]]
}

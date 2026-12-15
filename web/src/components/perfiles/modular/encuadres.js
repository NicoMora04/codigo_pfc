export const encuadreInicial = Object.freeze({ x: 50, y: 50, zoom: 100, ajuste: 'cover' })

export function claveEncuadre(objetivo, id) {
  if (!objetivo || !id) return null
  if (objetivo.campo === 'imagen') return 'imagen'
  if (objetivo.campo === 'item') return `item.${objetivo.indice}`
  if (objetivo.campo === 'galeria') return `galeria.${id}`
  return null
}

export function recursoObjetivo(bloque, objetivo) {
  if (!bloque || !objetivo) return null
  const c = bloque.contenido
  if (objetivo.campo === 'imagen') return c.imagen
  if (objetivo.campo === 'item') return c.items?.[objetivo.indice]?.imagen
  if (objetivo.campo === 'galeria') return c.imagenes?.[objetivo.indice]
  return null
}

export function leerEncuadre(bloque, objetivo, id) {
  const clave = claveEncuadre(objetivo, id)
  const e = clave && bloque?.estilo.encuadres?.[clave]
  return e?.recurso === id ? e : null
}

export function estiloEncuadre(e) {
  if (!e) return undefined
  const recorte = e.ajuste === 'contain' ? 0 : 100 * (1 - 100 / e.zoom)
  const left = recorte * e.x / 100
  const top = recorte * e.y / 100
  return {
    objectFit: e.ajuste,
    objectPosition: `${e.x}% ${e.y}%`,
    objectViewBox: recorte === 0 ? 'none' : `inset(${top}% ${recorte - left}% ${recorte - top}% ${left}%)`,
  }
}

// The percentages describe the available overflow, not the frame dimensions.
// The crop and object-position use the same percentages in estiloEncuadre.
export function desbordeEncuadre(medidas, valor, admiteZoom) {
  const { ancho, alto, naturalAncho, naturalAlto } = medidas || {}
  if (valor.ajuste !== 'cover' || ![ancho, alto, naturalAncho, naturalAlto].every(v => Number.isFinite(v) && v > 0)) {
    return { x: 0, y: 0 }
  }

  const zoom = admiteZoom ? valor.zoom / 100 : 1
  const escala = Math.max(ancho / naturalAncho, alto / naturalAlto) * zoom
  const exceso = (total, marco) => total - marco > 0.5 ? total - marco : 0

  return {
    x: exceso(naturalAncho * escala, ancho),
    y: exceso(naturalAlto * escala, alto),
  }
}

export function moverEncuadre(valor, desborde, dx, dy) {
  const mover = (posicion, exceso, delta) => exceso > 0
    ? Math.max(0, Math.min(100, posicion - 100 * delta / exceso))
    : posicion

  return {
    ...valor,
    x: mover(valor.x, desborde.x, dx),
    y: mover(valor.y, desborde.y, dy),
  }
}

// Remove obsolete entries after replacing/removing a resource; gallery identity is by resource.
export function limpiarEncuadres(bloques) {
  for (const b of bloques) {
    if (b.tipo === 'COLUMNAS') b.contenido.columnas.forEach(limpiarEncuadres)
    const mapa = b.estilo.encuadres
    if (!mapa) continue
    for (const [clave, e] of Object.entries(mapa)) {
      const id = clave === 'imagen' ? b.contenido.imagen
        : clave.startsWith('item.') ? b.contenido.items?.[Number(clave.split('.')[1])]?.imagen
          : b.contenido.imagenes?.find(x => clave === `galeria.${x}`)
      if (id !== e.recurso) delete mapa[clave]
    }
    if (!Object.keys(mapa).length) delete b.estilo.encuadres
  }
}

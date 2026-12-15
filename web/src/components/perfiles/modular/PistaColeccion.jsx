import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'

function esCarrusel(diseno) {
  return ['carrusel', 'carrusel_destacado', 'carrusel_inmersivo', 'carrusel_compacto'].includes(diseno)
}

function centrado(diseno) {
  return ['carrusel_destacado', 'carrusel_inmersivo'].includes(diseno)
}

function estadoPista(el, diseno) {
  const maximo = Math.max(0, el.scrollWidth - el.clientWidth)
  const rect = el.getBoundingClientRect()
  const centro = centrado(diseno)
  const punto = centro ? rect.left + rect.width / 2 : rect.left
  let indice = 0, distancia = Infinity
  Array.from(el.children).forEach((n, i) => {
    const r = n.getBoundingClientRect()
    const d = Math.abs(r.left + (centro ? r.width / 2 : 0) - punto)
    if (d < distancia) { indice = i; distancia = d }
  })
  const anterior = el.scrollLeft > 2
  const siguiente = el.scrollLeft < maximo - 2
  if (!centro && !anterior) indice = 0
  if (!centro && !siguiente && anterior) indice = Math.max(0, el.children.length - 1)
  return { indice, anterior, siguiente, desplazable: maximo > 2 }
}

// Grid and carousel use exactly the same cards and document content.
export default function PistaColeccion({ diseno, className, children, id, estilo }) {
  const pista = useRef(null)
  const [estado, setEstado] = useState({ diseno, indice: 0, anterior: false, siguiente: false, desplazable: false })
  const total = Children.count(children)
  const carrusel = esCarrusel(diseno)
  const actual = Math.min(estado.diseno === diseno ? estado.indice : 0, Math.max(0, total - 1))
  const flechas = total > 1 && estilo?.carrusel?.flechas !== false
  const indicador = estilo?.carrusel?.indicador !== false

  useEffect(() => {
    const el = pista.current
    if (!el || !carrusel) return
    el.scrollLeft = 0
    const medir = () => setEstado({ diseno, ...estadoPista(el, diseno) })
    const frame = requestAnimationFrame(medir)
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null
    obs?.observe(el)
    return () => { cancelAnimationFrame(frame); obs?.disconnect() }
  }, [diseno, total, carrusel, estilo?.columnas, estilo?.carrusel?.separacion, flechas])

  function navegar(delta) {
    const el = pista.current
    if (!el || !el.children.length) return
    const actualPista = estadoPista(el, diseno)
    const rect = el.getBoundingClientRect()
    const maximo = Math.max(0, el.scrollWidth - el.clientWidth)
    let destino
    if (centrado(diseno)) {
      const i = Math.min(total - 1, Math.max(0, actualPista.indice + delta))
      const r = el.children[i]?.getBoundingClientRect()
      if (!r) return
      destino = el.scrollLeft + r.left - rect.left - (rect.width - r.width) / 2
      // If the closest card cannot advance, still allow reaching the actual edge.
      if (Math.abs(destino - el.scrollLeft) <= 2) destino = delta > 0 ? maximo : 0
    } else {
      // Move by one card, including when the final viewport contains multiple cards.
      // Using the last active index here would leave Previous stuck at the right edge.
      const primera = el.children[0].getBoundingClientRect()
      const segunda = el.children[1]?.getBoundingClientRect()
      const paso = segunda ? Math.abs(segunda.left - primera.left) : primera.width
      destino = el.scrollLeft + delta * Math.max(1, paso)
    }
    destino = Math.max(0, Math.min(maximo, destino))
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth'
    if (typeof el.scrollTo === 'function') el.scrollTo({ left: destino, behavior })
    else el.scrollLeft = destino
    setEstado({ diseno, ...estadoPista(el, diseno) })
  }

  if (!carrusel) return <div id={id} className={className}>{children}</div>
  return (
    <div className={`mp-carousel mp-carousel-${diseno}`} data-active={actual} data-atenuar={estilo?.carrusel?.saturacion !== false}
      style={{ '--mp-carousel-cols': estilo?.columnas || 3, '--mp-carousel-gap': `${estilo?.carrusel?.separacion ?? 16}px` }} role="region" aria-label="Carrusel de contenido">
      <div className="mp-carousel-stage" data-flechas={flechas}>
        {flechas && estado.desplazable && <button type="button" className="mp-carousel-arrow mp-carousel-prev" aria-label="Anterior en carrusel" disabled={!estado.anterior} onClick={e => { e.stopPropagation(); navegar(-1) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>}
        <div id={id} ref={pista} className={`${className} mp-carousel-track`} onScroll={e => setEstado({ diseno, ...estadoPista(e.currentTarget, diseno) })} tabIndex={0} aria-label="Contenido desplazable" onKeyDown={e => {
          if (e.target !== e.currentTarget) return
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); navegar(e.key === 'ArrowRight' ? 1 : -1) }
        }}>
          {diseno === 'carrusel_inmersivo' ? Children.map(children, (child, i) => isValidElement(child) ? cloneElement(child, { 'data-carousel-current': i === actual ? 'true' : 'false' }) : child) : children}
        </div>
        {flechas && estado.desplazable && <button type="button" className="mp-carousel-arrow mp-carousel-next" aria-label="Siguiente en carrusel" disabled={!estado.siguiente} onClick={e => { e.stopPropagation(); navegar(1) }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>}
      </div>
      {total > 1 && estado.desplazable && indicador && <div className="mp-carousel-nav"><span aria-live="polite">{actual + 1} / {total}</span></div>}
    </div>
  )
}

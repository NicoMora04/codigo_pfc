import { useCallback, useEffect, useRef, useState } from 'react'
import { desbordeEncuadre, encuadreInicial, estiloEncuadre, moverEncuadre } from '../modular/encuadres.js'

const limitar = (v, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v)))

export default function EncuadreStudio({ url, inicial, proporcion, aplicar, avanzado = false }) {
  const [valor, setValor] = useState(() => ({ ...encuadreInicial, ...inicial }))
  const [medidas, setMedidas] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)
  const marcoRef = useRef(null)
  const fotoRef = useRef(null)
  const arrastre = useRef(null)
  const admiteZoom = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('object-view-box', 'inset(10%)')
  const ratio = Number.isFinite(proporcion) ? Math.max(.45, Math.min(4, proporcion)) : 1.6
  const zoomDesactivado = !admiteZoom || valor.ajuste === 'contain'

  const medir = useCallback(() => {
    const marco = marcoRef.current
    const foto = fotoRef.current
    if (!marco || !foto) return null

    const { width, height } = marco.getBoundingClientRect()
    return {
      ancho: width,
      alto: height,
      naturalAncho: foto.naturalWidth,
      naturalAlto: foto.naturalHeight,
    }
  }, [])

  const actualizarMedidas = useCallback(() => {
    const nuevas = medir()
    if (!nuevas) return
    setMedidas(previas => previas && Object.keys(nuevas).every(k => previas[k] === nuevas[k]) ? previas : nuevas)
  }, [medir])

  useEffect(() => {
    const marco = marcoRef.current
    if (!marco || typeof ResizeObserver === 'undefined') return
    const observador = new ResizeObserver(actualizarMedidas)
    observador.observe(marco)
    return () => observador.disconnect()
  }, [actualizarMedidas])

  const disponible = desbordeEncuadre(medidas, valor, admiteZoom)
  const puedePanear = disponible.x > 0 || disponible.y > 0
  const cambiar = (k, v) => setValor(e => ({ ...e, [k]: v, ...(k === 'ajuste' && v === 'contain' ? { zoom: 100 } : {}) }))

  const impedirArrastreNativo = e => {
    e.preventDefault()
    e.stopPropagation()
  }

  const iniciarPaneo = e => {
    if (e.button !== 0 || e.isPrimary === false || arrastre.current) return
    // Cancel native image/text dragging before Chrome can initiate it.
    impedirArrastreNativo(e)
    e.currentTarget.focus({ preventScroll: true })

    const dimensiones = desbordeEncuadre(medir(), valor, admiteZoom)
    if (!dimensiones.x && !dimensiones.y) return

    arrastre.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setArrastrando(true)
  }

  const finalizarPaneo = e => {
    if (arrastre.current?.id !== e.pointerId) return
    arrastre.current = null
    setArrastrando(false)
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const desplazarPaneo = e => {
    const a = arrastre.current
    if (!a || a.id !== e.pointerId) return
    impedirArrastreNativo(e)
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
      finalizarPaneo(e)
      return
    }

    const dx = e.clientX - a.x
    const dy = e.clientY - a.y
    a.x = e.clientX
    a.y = e.clientY
    const dimensiones = medir()
    // Incremental deltas allow an immediate change of direction at either edge.
    setValor(v => moverEncuadre(v, desbordeEncuadre(dimensiones, v, admiteZoom), dx, dy))
  }

  const moverConTeclado = e => {
    const direcciones = { ArrowLeft: ['x', 1], ArrowRight: ['x', -1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] }
    const direccion = direcciones[e.key]
    if (!direccion) return
    e.preventDefault()
    e.stopPropagation()

    const [eje, signo] = direccion
    const paso = e.shiftKey ? 10 : 2
    const dimensiones = medir()
    setValor(v => {
      const desborde = desbordeEncuadre(dimensiones, v, admiteZoom)
      if (!desborde[eje]) return v
      return { ...v, [eje]: Math.max(0, Math.min(100, v[eje] + signo * paso)) }
    })
  }

  const aplicarEncuadre = () => aplicar({ ...valor, x: limitar(valor.x), y: limitar(valor.y) })

  return (
    <section className="gvs-crop-editor" aria-label="Encuadre de fotografía">
      <p className="gvs-hint">Arrastrá la foto para acomodarla dentro del recuadro. Si no hay recorte, aumentá el zoom.</p>
      <div
        ref={marcoRef}
        className="gvs-crop-preview"
        style={{ aspectRatio: ratio, width: `min(100%, ${220 * ratio}px)` }}
        role="group"
        aria-label="Posicionar fotografía con el mouse, el dedo o las flechas del teclado"
        tabIndex={0}
        draggable={false}
        data-paneo={puedePanear}
        data-arrastrando={arrastrando}
        onDragStartCapture={impedirArrastreNativo}
        onKeyDown={moverConTeclado}
        onPointerDown={iniciarPaneo}
        onPointerMove={desplazarPaneo}
        onPointerUp={finalizarPaneo}
        onPointerCancel={finalizarPaneo}
        onLostPointerCapture={finalizarPaneo}
      >
        <img
          ref={fotoRef}
          src={url}
          alt="Vista del encuadre"
          draggable={false}
          onLoad={actualizarMedidas}
          onError={actualizarMedidas}
          style={estiloEncuadre(valor)}
        />
      </div>
      <div className="gvs-crop-fit" role="group" aria-label="Ajuste">
        <button type="button" className="gvs-button" aria-pressed={valor.ajuste === 'cover'} onClick={() => cambiar('ajuste', 'cover')}>Rellenar</button>
        <button type="button" className="gvs-button" aria-pressed={valor.ajuste === 'contain'} onClick={() => cambiar('ajuste', 'contain')}>Imagen completa</button>
      </div>
      <label className="gvb-range">Zoom (%) <span>{valor.zoom}%</span>
        <input type="range" disabled={zoomDesactivado} min={100} max={250} value={valor.zoom} onChange={e => cambiar('zoom', Number(e.target.value))} />
      </label>
      {!admiteZoom && <p className="gvs-hint">El navegador no admite zoom de encuadre; podés ajustar la posición.</p>}
      {avanzado && <label className="gvs-field">Zoom exacto (%)
        <input type="number" disabled={zoomDesactivado} min={100} max={250} value={valor.zoom}
          onChange={e => { if (e.target.value !== '') cambiar('zoom', limitar(Number(e.target.value), 100, 250)) }} />
      </label>}
      <div className="gvs-crop-actions">
        <button type="button" className="gvs-button" onClick={() => setValor(v => ({ ...v, x: 50, y: 50 }))}>Centrar</button>
        <button type="button" className="gvs-button" onClick={() => setValor({ ...encuadreInicial })}>Restablecer</button>
        <button type="button" className="gvs-button gvs-primary" onClick={aplicarEncuadre}>Aplicar encuadre</button>
      </div>
    </section>
  )
}

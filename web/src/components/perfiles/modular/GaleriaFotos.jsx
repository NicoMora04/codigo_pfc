import { cloneElement, useEffect, useRef, useState } from 'react'
import PistaColeccion from './PistaColeccion.jsx'
import { disenoBloque } from './disenos.js'
import { AccionesElemento } from './TextoBasico.jsx'

// Native touch and the mouse used in Studio's device simulation share the gesture.
function useDeslizar(mover, habilitado = true) {
  const gesto = useRef(null)
  const bloquearClic = useRef(false)
  return {
    onPointerDown: e => {
      bloquearClic.current = false
      if (!habilitado || !e.isPrimary || e.button !== 0 || e.target.closest('.mp-album-arrow, .mp-lightbox-close, .mp-element-actions')) return
      const simulado = !!e.currentTarget.closest('[data-touch-preview="true"]')
      if (e.pointerType === 'mouse' && !simulado) return
      e.stopPropagation()
      gesto.current = { id: e.pointerId, x: e.clientX, y: e.clientY, eje: null, scroll: simulado ? e.currentTarget.closest('.gvb-scroll') : null, inicio: simulado ? e.currentTarget.closest('.gvb-scroll')?.scrollTop : 0 }
    },
    onPointerMove: e => {
      const g = gesto.current
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.x, dy = e.clientY - g.y
      if (!g.eje && Math.max(Math.abs(dx), Math.abs(dy)) >= 9) {
        g.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (g.eje === 'x' || g.scroll) e.currentTarget.setPointerCapture?.(e.pointerId)
      }
      if (g.eje === 'x' || (g.eje === 'y' && g.scroll)) {
        e.stopPropagation()
        bloquearClic.current = true
        if (g.eje === 'y') g.scroll.scrollTop = g.inicio - dy
      }
    },
    onPointerUp: e => {
      const g = gesto.current
      if (!g || e.pointerId !== g.id) return
      gesto.current = null
      const dx = e.clientX - g.x
      if (g.eje === 'x' && Math.abs(dx) >= 35) mover(dx < 0 ? 1 : -1)
      if (g.eje) e.stopPropagation()
    },
    onPointerCancel: () => { gesto.current = null },
    onLostPointerCapture: () => { gesto.current = null },
    onDragStart: e => e.preventDefault(),
    onClickCapture: e => {
      if (bloquearClic.current && e.detail !== 0) {
        bloquearClic.current = false
        e.preventDefault()
        e.stopPropagation()
      }
    },
  }
}

function Flechas({ mover, className = '' }) {
  return <>
    <button type="button" className={`mp-album-arrow mp-album-prev ${className}`} aria-label="Anterior" onClick={e => { e.stopPropagation(); mover(-1) }}>‹</button>
    <button type="button" className={`mp-album-arrow mp-album-next ${className}`} aria-label="Siguiente" onClick={e => { e.stopPropagation(); mover(1) }}>›</button>
  </>
}

function Visor({ id, ctx, Foto, cerrar, mover, multiple }) {
  const ref = useRef(null)
  const gesto = useDeslizar(mover, multiple)
  useEffect(() => {
    const dialogo = ref.current
    if (typeof dialogo.showModal === 'function') dialogo.showModal()
    else dialogo.setAttribute('open', '') // DOM test environments
    dialogo.querySelector('.mp-lightbox-close')?.focus()
    return () => { if (dialogo.open && typeof dialogo.close === 'function') dialogo.close() }
  }, [])
  return <dialog ref={ref} className="mp-lightbox" aria-label="Fotografía ampliada" aria-modal="true" onCancel={e => { e.preventDefault(); cerrar() }}
    onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) cerrar() }}
    onKeyDown={e => {
      e.stopPropagation()
      if (e.key === 'Escape') { e.preventDefault(); cerrar() }
      else if (multiple && ['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); mover(e.key === 'ArrowLeft' ? -1 : 1) }
    }}>
    <div className="mp-lightbox-frame" {...gesto}>
      <button type="button" className="mp-lightbox-close" aria-label="Cerrar fotografía" onClick={cerrar}>×</button>
      <Foto id={id} ctx={ctx} draggable={false} />
      {multiple && <Flechas mover={mover} />}
    </div>
  </dialog>
}

export default function GaleriaFotos({ b, ctx, titulo, Foto }) {
  const ids = b.contenido.imagenes.filter(id => ctx.documento.imagenes.some(i => i.id_recurso === id && i.visible))
  const [frente, setFrente] = useState(null)
  const [activo, setActivo] = useState(null)
  const origen = useRef(null)
  const frenteActual = ids.includes(frente) ? frente : ids[0]
  const edicion = ctx.modo === 'edicion'
  const diseno = disenoBloque(b, ctx.documento.plantilla.codigo)
  const album = diseno === 'album'
  const vecino = (id, delta) => ids[(Math.max(0, ids.indexOf(id)) + delta + ids.length) % ids.length]
  const moverAlbum = delta => { if (ids.length > 1) setFrente(vecino(frenteActual, delta)) }
  const gesto = useDeslizar(moverAlbum, !edicion && ids.length > 1)
  const abrir = (id, e) => {
    origen.current = e.currentTarget
    if (edicion) ctx.onSeleccionar?.(b.id)
    setFrente(id)
    setActivo(id)
  }
  const cerrar = () => {
    setActivo(null)
    // The album's front may have changed; restore focus to an available photo.
    const anterior = origen.current
    requestAnimationFrame(() => {
      if (anterior?.isConnected) anterior.focus()
      else document.getElementById(`mp-${b.id}`)?.querySelector('.mp-photo-button')?.focus()
    })
  }
  function foto(id, posterior = false) {
    const indice = b.contenido.imagenes.indexOf(id)
    const objetivo = { bloque: b.id, campo: 'galeria', indice, anterior: id }
    const etiqueta = `fotografía ${indice + 1}`
    const operar = tipo => () => ctx.edicionBasica.operarGaleria(b.id, tipo, id)
    const miniatura = (
      <button type="button" className="mp-photo-button" aria-label={`Ampliar ${etiqueta}`}
        onClick={e => { e.stopPropagation(); abrir(id, e) }}>
        <Foto id={id} ctx={{ ...ctx, onFoto: undefined }} loading="lazy" draggable={false} objetivo={objetivo} />
      </button>
    )
    if (!edicion || posterior) return miniatura
    const editar = ctx.onFoto && (e => {
      const r = e.currentTarget.closest('.mp-gallery-edit-photo')?.querySelector('img')?.getBoundingClientRect()
      ctx.onFoto({ ...objetivo, proporcion: r?.height ? r.width / r.height : undefined })
    })
    return <div className="mp-gallery-edit-photo">
      {miniatura}
      {(editar || ctx.edicionBasica?.operarGaleria) && <AccionesElemento etiqueta={etiqueta} ocupado={ctx.edicionBasica?.ocupado}
        editar={editar} seleccionado={ctx.seleccion === b.id}
        anterior={ctx.edicionBasica?.operarGaleria && indice > 0 && operar('subir')}
        siguiente={ctx.edicionBasica?.operarGaleria && indice < b.contenido.imagenes.length - 1 && operar('bajar')}
        eliminar={ctx.edicionBasica?.operarGaleria && operar('eliminar')} />}
    </div>
  }
  const posteriores = Array.from({ length: Math.min(2, Math.max(0, ids.length - 1)) }, (_, i) => vecino(frenteActual, i + 1))
  return <>
    <h2>{titulo}</h2>
    {album && ids.length > 0 ? <div className="mp-album" {...gesto} onKeyDown={e => {
      if (ids.length > 1 && ['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); moverAlbum(e.key === 'ArrowLeft' ? -1 : 1) }
    }}>
      <div className="mp-album-stack" data-multiple={posteriores.length > 0}>
        {posteriores.map((id, i) => <div key={id} className="mp-album-back" style={{ '--mp-album-depth': i + 1 }}>{foto(id, true)}</div>)}
        <div key={frenteActual} className="mp-album-front">{foto(frenteActual)}</div>
      </div>
      {ids.length > 1 && <Flechas mover={moverAlbum} />}
    </div> : <PistaColeccion diseno={diseno} estilo={b.estilo} className={`mp-grid mp-photo-grid mp-gallery-${diseno}`}>
      {ids.map(id => cloneElement(foto(id), { key: id }))}
    </PistaColeccion>}
    {edicion && ctx.onFoto && b.contenido.imagenes.length < 32 && <button type="button" className="mp-add-photo" onClick={e => { e.stopPropagation(); ctx.onFoto({ bloque: b.id, campo: 'galeria' }) }}>＋ Añadir fotografía a la galería</button>}
    {ids.includes(activo) && <Visor id={activo} ctx={ctx} Foto={Foto} cerrar={cerrar} multiple={ids.length > 1}
      mover={delta => { const id = vecino(activo, delta); setActivo(id); setFrente(id) }} />}
  </>
}


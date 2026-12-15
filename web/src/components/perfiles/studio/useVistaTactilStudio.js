import { useRef } from 'react'

// Only the desktop mouse in the mobile or tablet preview emulates a finger.
// Native touch, wheel and keyboard keep their normal browser behavior.
export function useVistaTactilStudio(habilitada) {
  const gesto = useRef(null)
  const cancelarClic = useRef(false)

  function terminar() {
    const g = gesto.current
    if (g?.pista) g.pista.removeAttribute('data-studio-arrastre')
    gesto.current = null
  }

  return {
    onPointerDown: e => {
      cancelarClic.current = false
      if (!habilitada || e.pointerType !== 'mouse' || e.button !== 0) return
      terminar()
      if (e.target.closest('input, textarea, select, video, [contenteditable=true]')) return
      const pista = e.target.closest('.mp-carousel-track')
      const scroll = e.currentTarget.closest('.gvb-scroll')
      gesto.current = {
        id: e.pointerId, x: e.clientX, y: e.clientY, pista, scroll,
        inicioX: pista?.scrollLeft ?? 0, inicioY: scroll?.scrollTop ?? 0, eje: null,
      }
    },
    onPointerMove: e => {
      const g = gesto.current
      if (!habilitada || !g || g.id !== e.pointerId) return
      if (!(e.buttons & 1)) { terminar(); return }
      const dx = e.clientX - g.x, dy = e.clientY - g.y
      if (!g.eje) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return
        g.eje = g.pista && g.pista.scrollWidth > g.pista.clientWidth + 2 && Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (g.eje === 'x') g.pista.setAttribute('data-studio-arrastre', 'true')
        cancelarClic.current = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }
      e.preventDefault()
      if (g.eje === 'x') g.pista.scrollLeft = g.inicioX - dx
      else if (g.scroll) g.scroll.scrollTop = g.inicioY - dy
    },
    onPointerUp: terminar,
    onPointerCancel: terminar,
    onLostPointerCapture: terminar,
    onPointerLeave: () => { if (!gesto.current?.eje) terminar() },
    onDragStart: e => { if (habilitada) e.preventDefault() },
    onClickCapture: e => {
      if (habilitada && cancelarClic.current && e.detail !== 0) {
        cancelarClic.current = false
        e.preventDefault()
        e.stopPropagation()
      }
    },
  }
}

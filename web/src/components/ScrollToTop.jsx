import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { portalScrollTarget, savePortalPosition } from '../utils/portalScroll.js'

// Preserve the position of each history entry, never reuse another page's footer.
export default function ScrollToTop() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const previous = useRef(null)
  useLayoutEffect(() => {
    if (!('scrollRestoration' in window.history)) return
    const original = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = original }
  }, [])
  useLayoutEffect(() => {
    const target = portalScrollTarget(location, previous.current, navigationType, window)
    previous.current = location
    let observer, timer, frame, restoring = target != null && target > 0
    const remember = () => { if (!restoring) savePortalPosition(location, window.scrollY, window) }
    const stop = () => {
      restoring = false
      observer?.disconnect()
      clearTimeout(timer)
      if (frame != null) window.cancelAnimationFrame(frame)
    }
    const align = () => {
      window.scrollTo({ top: target, left: 0, behavior: 'instant' })
      if (Math.abs(window.scrollY - target) < 2) stop()
    }
    const interrupt = () => { stop(); remember() }
    if (target != null) {
      align()
      // A list may not have its final height until the API responds.
      if (restoring) {
        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(() => {
            if (!restoring) return
            if (frame != null) window.cancelAnimationFrame(frame)
            frame = window.requestAnimationFrame(align)
          })
          observer.observe(document.body)
        }
        timer = setTimeout(interrupt, 4000)
      }
    }
    if (!location.hash && !restoring) remember()
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('pagehide', remember)
    for (const event of events) window.addEventListener(event, interrupt, { passive: true })
    return () => {
      stop()
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pagehide', remember)
      for (const event of events) window.removeEventListener(event, interrupt)
    }
  }, [location, navigationType])
  return null
}

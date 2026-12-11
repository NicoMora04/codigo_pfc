// Progressive enhancement: prepare offscreen elements before paint, never re-hide a revealed node.
const TITLE = '.gv-home-ambient .gv-section-header :is(h2,h3), .gv-home-ambient .gv-home-final h2'
const SUBTITLE = '.gv-home-ambient .gv-section-header p, .gv-home-ambient .gv-home-final p'
const ACTION = '.gv-home-ambient .gv-section-header > a, .gv-home-ambient .gv-final-actions'
const EYEBROW = '.gv-home-ambient :is(.gv-home-map-eyebrow,.gv-how-eyebrow,.gv-home-app-eyebrow,.gv-home-faq-eyebrow)'
export const REVEAL_SELECTOR = [TITLE, SUBTITLE, ACTION, EYEBROW,
  '.gv-home-ambient .gv-help-card', '.gv-home-ambient .gv-cause-card',
  '.gv-home-ambient .gv-featured-grid .gv-opportunity-link',
  '.gv-home-ambient .gv-organizations-grid .gv-organization-link',
  '.gv-home-ambient .gv-map-trigger', '.gv-home-ambient .gv-how-trigger',
  '.gv-home-ambient .gv-app-trigger', '.gv-home-ambient .gv-faq-trigger',
  '.gv-home-ambient .gv-final-symbol', '.gv-directory .results-list .org-card',
].join(', ')
// Survives effect restarts and DOM reparenting; garbage collected with each element.
const revealed = new WeakSet()

// One introductory visit per route and browser-tab session. The in-memory set
// also works when storage is disabled. No user identifiers are stored.
const visitedRoutes = new Set()
export function allowPortalReveal(location, visitRef, environment = globalThis) {
  const { pathname, hash = '', search = '', key = '' } = location
  const visit = JSON.stringify([pathname, hash, search, key])
  // React StrictMode can replay the layout effect for the same committed visit.
  if (visitRef.current?.visit === visit) return visitRef.current.allowed
  let allowed = false
  if (pathname === '/' || pathname === '/organizaciones') {
    const storageKey = `gv:portal-reveal:v1:${pathname}`
    let seen = visitedRoutes.has(pathname)
    try { seen = seen || environment.sessionStorage?.getItem(storageKey) === '1' } catch { /* storage unavailable */ }
    visitedRoutes.add(pathname)
    try { environment.sessionStorage?.setItem(storageKey, '1') } catch { /* memory fallback */ }
    allowed = !seen && !hash
  }
  visitRef.current = { visit, allowed }
  return allowed
}

export function revealDelay(el) {
  if (el.matches(TITLE) || el.matches(EYEBROW) || el.matches('.gv-final-symbol')) return 0
  if (el.matches(SUBTITLE)) return 160
  if (el.matches(ACTION)) return 320
  const siblings = Array.from(el.parentElement?.children || []).filter(child => child.matches(REVEAL_SELECTOR))
  return 320 + Math.min(Math.max(0, siblings.indexOf(el)), 3) * 150
}
export function observePortalReveal(root, { skipVisible = true, environment = globalThis } = {}) {
  if (!root || typeof environment.IntersectionObserver !== 'function' ||
      typeof environment.MutationObserver !== 'function') return undefined
  const motion = environment.matchMedia?.('(prefers-reduced-motion: reduce)')
  if (motion?.matches) return undefined
  const pending = new Set(), animated = new Set()
  let stopped = false, frame = null
  const viewport = () => environment.innerHeight || root.ownerDocument?.documentElement?.clientHeight || 0
  const inset = Math.min(110, Math.round(viewport() * .14))
  function clear(el) {
    if (pending.delete(el)) observer.unobserve(el)
    animated.delete(el)
    el.removeAttribute('data-gv-reveal')
    el.style.removeProperty('--gv-reveal-delay')
  }
  function show(el, animate = true) {
    if (!pending.has(el)) return
    pending.delete(el); observer.unobserve(el); revealed.add(el)
    if (!animate || !root.contains(el) || el.contains(root.ownerDocument?.activeElement)) { clear(el); return }
    el.style.setProperty('--gv-reveal-delay', `${revealDelay(el)}ms`)
    el.setAttribute('data-gv-reveal', 'entering')
    animated.add(el)
  }
  const observer = new environment.IntersectionObserver(entries => {
    if (stopped) return
    for (const entry of entries) {
      if (entry.isIntersecting && pending.has(entry.target)) show(entry.target)
    }
  }, { threshold: 0, rootMargin: `0px 0px -${inset}px 0px` })
  function register(el, initial = false) {
    if (!root.contains(el) || revealed.has(el) || pending.has(el) || animated.has(el)) return
    const bounds = el.getBoundingClientRect()
    // Existing visible/above-fold content stays visible. New results below the fold
    // are prepared immediately in the mutation microtask, before the next paint.
    if ((initial && skipVisible && bounds.top < viewport()) || bounds.bottom <= 0 || el.contains(root.ownerDocument?.activeElement)) {
      revealed.add(el); return
    }
    pending.add(el)
    el.setAttribute('data-gv-reveal', 'pending')
    observer.observe(el)
  }
  function scanPassed() {
    frame = null
    if (stopped) return
    // A fast jump can skip the intersection entirely. Do not leave a blank section
    // above the viewport when the visitor scrolls back.
    for (const el of pending) if (el.getBoundingClientRect().bottom <= 0) show(el, false)
  }
  function onScroll() {
    if (frame == null && environment.requestAnimationFrame) frame = environment.requestAnimationFrame(scanPassed)
  }
  const mutation = new environment.MutationObserver(records => {
    if (stopped) return
    for (const el of pending) if (!root.contains(el)) clear(el)
    for (const el of animated) if (!root.contains(el)) clear(el)
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue
      if (node.matches(REVEAL_SELECTOR)) register(node)
      for (const el of node.querySelectorAll(REVEAL_SELECTOR)) register(el)
    }
  })
  mutation.observe(root, { childList: true, subtree: true })
  function onAnimationEnd(event) { if (event.animationName === 'gv-scroll-reveal' && animated.has(event.target)) clear(event.target) }
  function onFocus(event) {
    for (const el of pending) if (el.contains(event.target)) show(el, false)
    for (const el of animated) if (el.contains(event.target)) clear(el)
  }
  root.addEventListener('animationend', onAnimationEnd)
  root.addEventListener('animationcancel', onAnimationEnd)
  root.addEventListener('focusin', onFocus)
  environment.addEventListener?.('scroll', onScroll, { passive: true })
  function stop() {
    if (stopped) return
    stopped = true; observer.disconnect(); mutation.disconnect()
    if (frame != null) environment.cancelAnimationFrame?.(frame)
    for (const el of pending) clear(el)
    for (const el of animated) clear(el)
    motion?.removeEventListener?.('change', onMotion)
    root.removeEventListener('animationend', onAnimationEnd)
    root.removeEventListener('animationcancel', onAnimationEnd)
    root.removeEventListener('focusin', onFocus)
    environment.removeEventListener?.('scroll', onScroll)
  }
  function onMotion(event) { if (event.matches) stop() }
  motion?.addEventListener?.('change', onMotion)
  for (const el of root.querySelectorAll(REVEAL_SELECTOR)) register(el, true)
  return stop
}

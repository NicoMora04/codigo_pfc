// Per-history-entry scroll positions, independent of animation state.
const positions = new Map()
const anchors = new Set()
const identity = location => `${location.key || 'default'}:${location.pathname}${location.search || ''}${location.hash || ''}`
const storageKey = (kind, location) => `gv-scroll-v1:${kind}:${identity(location)}`
function read(kind, location, environment) {
  try { return environment.sessionStorage?.getItem(storageKey(kind, location)) } catch { return null }
}
function write(kind, location, value, environment) {
  try { environment.sessionStorage?.setItem(storageKey(kind, location), value) } catch { /* in-memory fallback */ }
}
export function savePortalPosition(location, top, environment = globalThis) {
  if (!Number.isFinite(top) || top < 0) return
  positions.set(identity(location), top)
  write('position', location, String(top), environment)
}
export function getPortalPosition(location, environment = globalThis) {
  const value = positions.get(identity(location)) ?? read('position', location, environment)
  if (value == null || value === '') return null
  const top = Number(value)
  return Number.isFinite(top) && top >= 0 ? top : null
}
export function shouldAlignPortalAnchor(location, navigationType, environment = globalThis) {
  if (!location.hash) return false
  if (navigationType !== 'POP') return true
  return !anchors.has(identity(location)) && read('anchor', location, environment) !== '1' && getPortalPosition(location, environment) == null
}
export function markPortalAnchor(location, environment = globalThis) {
  anchors.add(identity(location))
  write('anchor', location, '1', environment)
}
export function portalScrollTarget(location, previous, navigationType, environment = globalThis) {
  if (navigationType === 'POP') {
    const saved = getPortalPosition(location, environment)
    if (saved != null) return saved
    if (shouldAlignPortalAnchor(location, navigationType, environment)) return null
    return 0
  }
  if (location.hash) return null
  return previous && (previous.pathname !== location.pathname || previous.hash) ? 0 : null
}

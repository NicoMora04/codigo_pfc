import { useSyncExternalStore } from 'react'

const listeners = new Set()
const refreshInterval = 30_000
let snapshot = Date.now()
let timer = null

function refreshClock() {
  const next = Date.now()
  if (next === snapshot) return

  snapshot = next
  for (const listener of listeners) listener()
}

function subscribe(listener) {
  listeners.add(listener)

  if (listeners.size === 1) {
    refreshClock()
    timer = setInterval(refreshClock, refreshInterval)
    window.addEventListener('focus', refreshClock)
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = null
      window.removeEventListener('focus', refreshClock)
    }
  }
}

function getSnapshot() {
  return snapshot
}

function subscribeFixed() {
  return () => {}
}

function getFixedSnapshot() {
  return null
}

// Un instante explícito (por ejemplo, en una prueba) no necesita un reloj activo.
export function usePublicClock(fixedTime) {
  const dynamic = fixedTime === undefined
  const readSnapshot = dynamic ? getSnapshot : getFixedSnapshot
  const current = useSyncExternalStore(
    dynamic ? subscribe : subscribeFixed,
    readSnapshot,
    readSnapshot,
  )

  return fixedTime === undefined ? current : fixedTime
}

// Encuadra solo los puntos públicos suministrados por el componente consumidor.
// Cada objetivo tiene center: [lat, lng] y, opcionalmente, bounds de su área.
export function framePublicMap(map, targets, createBounds) {
  if (!map || !targets.length) return false
  const options = { padding: [24, 24], maxZoom: 15, animate: false }
  map.stop?.()
  if (targets.length === 1) {
    const { center, bounds } = targets[0]
    if (bounds) map.fitBounds(bounds, options)
    else map.setView(center, 15, { animate: false })
    return true
  }
  const bounds = createBounds([])
  for (const target of targets) bounds.extend(target.bounds ?? target.center)
  map.fitBounds(bounds, options)
  return true
}

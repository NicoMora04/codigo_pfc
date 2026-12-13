import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { publicMapLocation } from './publicMapLocation.js'
import './public-location-map.css'
import PublicMapFrameControl from './PublicMapFrameControl.jsx'
import { framePublicMap } from './publicMapFrame.js'

export default function PublicLocationMap({ location, contexto = 'actividad' }) {
  const point = publicMapLocation(location)
  const lat = point?.lat, lng = point?.lng, radius = point?.radius
  const ref = useRef(null)
  const frameRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (lat === undefined || lng === undefined || !ref.current) return
    let map, observer, active = true
    setError('')
    setReady(false)
    frameRef.current = null
    try {
      map = L.map(ref.current, { scrollWheelZoom: false, keyboard: true, attributionControl: true, zoomControl: true })
      map.setView([lat, lng], 15)
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map)
      tiles.on('tileerror', () => { if (active) setError('No se pudieron cargar algunas teselas del mapa.') })
      tiles.on('tileload', () => { if (active) setError('') })
      const icon = L.divIcon({ className: 'gv-public-map-pin', html: '<svg viewBox="0 0 36 46" width="36" height="46" aria-hidden="true"><path d="M18 44C14 36 2 26 2 18a16 16 0 1 1 32 0c0 8-12 18-16 26Z" fill="#1F6F5C" stroke="white" stroke-width="2"/><circle cx="18" cy="18" r="5" fill="white"/></svg>', iconSize: [36,46], iconAnchor: [18,44] })
      const target = { center: [lat, lng] }
      if (radius !== null) {
        const circle = L.circle([lat,lng], { radius, color: '#1F6F5C', weight: 2, fillColor: '#369B7C', fillOpacity: .20, dashArray: '5 4', interactive: false }).addTo(map)
        target.bounds = circle.getBounds()
        framePublicMap(map, [target], L.latLngBounds)
      }
      L.marker([lat,lng], { icon, title: radius === null ? (contexto === 'organizacion' ? 'Ubicación institucional' : 'Ubicación de la actividad') : 'Centro del área aproximada', keyboard: false }).addTo(map)
      frameRef.current = () => {
        map.invalidateSize({ pan: false })
        framePublicMap(map, [target], L.latLngBounds)
      }
      setReady(true)
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => map?.invalidateSize({ pan: false }))
        observer.observe(ref.current)
      }
    } catch {
      if (active) setError('No pudimos inicializar el mapa.')
      frameRef.current = null
      setReady(false)
      map?.remove(); map = null
    }
    return () => { active = false; frameRef.current = null; observer?.disconnect(); map?.remove() }
  }, [lat,lng,radius,attempt,contexto])
  if (!point) return <p className="gv-od-muted">No hay coordenadas públicas disponibles para {contexto === 'organizacion' ? 'esta organización' : 'esta actividad'}.</p>
  const approximate = radius !== null
  return <div className="gv-public-map">
    <p className="gv-public-map-mode"><strong>{approximate ? 'Ubicación aproximada' : 'Ubicación exacta'}</strong>{approximate && <> · Radio de referencia: {(radius / 1000).toLocaleString('es-AR', { maximumFractionDigits: 3 })} km</>}</p>
    {approximate && <p className="gv-od-muted">El pin indica el centro de referencia, no necesariamente el punto exacto de la actividad.</p>}
    <div className="gv-public-map-shell">
      <div ref={ref} className="gv-public-map-canvas" role="region" aria-label={approximate ? 'Mapa de ubicación aproximada' : 'Mapa de ubicación exacta'} />
      <PublicMapFrameControl disabled={!ready} onFrame={() => frameRef.current?.()} />
    </div>
    {error && <div className="gv-public-map-error" role="status">{error} <button type="button" className="gv-button gv-button--secondary" onClick={() => setAttempt(v => v + 1)}>Reintentar mapa</button></div>}
  </div>
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './public-location-map.css'
import './home-discovery-map.css'
import { oportunidadPublicaEnCurso } from '../../utils/publicOpportunityAvailability.js'
import { getCategoryVisual } from '../ui/categoryVisuals.js'
import { publicLocation } from '../ui/portalPresentation.js'
import { mapIcons } from './homeMapIcons.js'
import { groupMapPoints } from './homeMapData.js'
import { framePublicMap } from './publicMapFrame.js'
import PublicMapFrameControl from './PublicMapFrameControl.jsx'

function markerIcon(p) {
 const visual = p.kind === 'org' ? {icon:'business-outline',iconColor:'#164C40'} : getCategoryVisual(p.row.tipo_actividad)
 return L.divIcon({className:'gv-discovery-pin',html:`<svg width="38" height="46" viewBox="0 0 38 46" aria-hidden="true"><path d="M19 44C14 36 2 26 2 18a17 17 0 0 1 34 0c0 8-12 18-17 26Z" fill="${visual.iconColor}" stroke="white" stroke-width="2"/><svg x="8" y="7" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${mapIcons[visual.icon] || mapIcons['grid-outline']}</svg></svg>`,iconSize:[38,46],iconAnchor:[19,44],popupAnchor:[0,-38]})
}
function popupContent(group,navigate) {
 const root=document.createElement('div');root.className='gv-discovery-popup'
 for(const p of group){
   const item=document.createElement('div');item.className='gv-discovery-popup-item'
   const line=(tag,text,icon)=>{const el=document.createElement(tag);if(icon){el.className='gv-discovery-meta';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('aria-hidden','true');svg.innerHTML=mapIcons[icon]||mapIcons['grid-outline'];el.append(svg)}const span=document.createElement('span');span.textContent=text;el.append(span);item.append(el);return el}
   if(p.kind==='op' && p.row.tipo_actividad){const visual=getCategoryVisual(p.row.tipo_actividad);const badge=line('p',p.row.tipo_actividad,visual.icon);badge.classList.add('gv-discovery-category');badge.style.backgroundColor=visual.backgroundColor;badge.style.color=visual.iconColor}
   line('strong',p.title)
   if(p.kind==='org') {line('p','Organización verificada','checkmark-circle-outline'); if(Array.isArray(p.row.tipos_actividad)) line('p',p.row.tipos_actividad.join(' · '),'grid-outline')}
   else {if(p.row.organizacion)line('p',p.row.organizacion,'business-outline');const date=new Date(p.row.fecha_inicio);if(p.row.fecha_inicio&&Number.isFinite(date.getTime()))line('p',date.toLocaleDateString('es-AR',{timeZone:'America/Argentina/Buenos_Aires'}),'calendar-outline');line('p',p.row.cupo_ilimitado===true?'Cupos ilimitados':`${p.row.cupos_disponibles} cupos disponibles`,'people-outline');line('p',oportunidadPublicaEnCurso(p.row)?'En curso':'Inscripciones abiertas','checkmark-circle-outline').classList.add('gv-discovery-status')}
   const loc=publicLocation(p.row);if(loc)line('p',loc,'location-outline')
   if(p.radius!==null)line('p',`Área aproximada · Radio ${(p.radius/1000).toLocaleString('es-AR')} km`,'information-circle-outline')
   if (p.to) {
     const a = document.createElement('a')
     a.href = p.to
     a.textContent = p.kind === 'org' ? 'Ver página web' : 'Ver oportunidad'
     a.className = 'gv-discovery-link'
     a.addEventListener('click', e => {
       if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
         e.preventDefault()
         navigate(p.to)
       }
     })
     item.append(a)
   } else if (p.kind === 'org') {
     line('p', 'Esta organización todavía no tiene una página personalizada publicada.')
   }
   root.append(item)
 }
 return root
}
export default function HomeDiscoveryMap({points,visitor}) {
 const mapRef = useRef(null)
 const frameRef = useRef(null)
 const navigate = useNavigate()
 const navigateRef = useRef(navigate)
 const [ready, setReady] = useState(false)
 const [error, setError] = useState('')
 const [attempt, setAttempt] = useState(0)

 useEffect(() => {
  navigateRef.current = navigate
 }, [navigate])

 // Leaflet pertenece al nodo del mapa. React 19 ejecuta esta limpieza al reemplazarlo.
 const attachCanvas = useCallback((node) => {
  if (!node) return

  let map, observer
  let active = true
  setReady(false)
  setError('')
  mapRef.current = null

  try {
   map = L.map(node, {
    scrollWheelZoom: false,
    keyboard: true,
    zoomControl: true,
   })
   map.setView([-38, -64], 4)
   mapRef.current = map

   const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    referrerPolicy: 'strict-origin-when-cross-origin',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
   }).addTo(map)
   tiles.on('tileerror', () => {
    if (active) setError('No se pudieron cargar algunas teselas del mapa.')
   })
   tiles.on('tileload', () => {
    if (active) setError('')
   })

   if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => map?.invalidateSize({ pan: false }))
    observer.observe(node)
   }
   setReady(true)
  } catch {
   active = false
   observer?.disconnect()
   map?.remove()
   map = null
   mapRef.current = null
   setError('No pudimos inicializar el mapa.')
  }

  return () => {
   active = false
   observer?.disconnect()
   map?.remove()
   mapRef.current = null
   frameRef.current = null
  }
 }, [])
 useEffect(()=>{
  const map=mapRef.current;if(!ready||!map)return
  const markers=L.layerGroup().addTo(map),circles=L.layerGroup().addTo(map)
  const targets=points.map(p=>{const center=[p.lat,p.lng];const circle=p.radius===null?null:L.circle(center,{radius:p.radius,color:getCategoryVisual(p.row.tipo_actividad).iconColor,weight:2,fillOpacity:.12,dashArray:'5 4',interactive:false}).addTo(circles);return {center,bounds:circle?.getBounds()}})
  const render=()=>{
   markers.clearLayers()
   for(const group of groupMapPoints(points,xy=>map.project(xy,map.getZoom()))){
    const p=group[0]
    if(group.length===1){L.marker([p.lat,p.lng],{icon:markerIcon(p),title:p.title,alt:p.title}).bindPopup(()=>popupContent(group,navigateRef.current)).addTo(markers);continue}
    const bounds=L.latLngBounds(group.map(v=>[v.lat,v.lng])),count=group.length
    const marker=L.marker(bounds.getCenter(),{title:`${count} resultados`,alt:`${count} resultados`,icon:L.divIcon({className:'gv-discovery-cluster',html:`<span>${count}</span>`,iconSize:[40,40]})}).addTo(markers)
    marker.on('click',()=>{if(map.getZoom()<17 && !bounds.getSouthWest().equals(bounds.getNorthEast())){map.fitBounds(bounds,{padding:[40,40],maxZoom:Math.min(17,map.getZoom()+3),animate:false})}else marker.bindPopup(()=>popupContent(group,navigateRef.current)).openPopup()})
   }
  }
  frameRef.current=()=>{map.invalidateSize({pan:false});if(!framePublicMap(map,targets,L.latLngBounds))map.setView([-38,-64],4,{animate:false})}
  frameRef.current();render();map.on('zoomend',render)
  return()=>{map.off('zoomend',render);map.removeLayer(markers);map.removeLayer(circles);frameRef.current=null}
 },[points,ready,attempt])
 useEffect(()=>{
  const map=mapRef.current;if(!ready||!map||!visitor)return
  const marker=L.circleMarker(visitor,{radius:8,color:'#fff',weight:3,fillColor:'#2563EB',fillOpacity:1}).bindTooltip('Tu ubicación').addTo(map)
  map.setView(visitor,14,{animate:false});return()=>{map.removeLayer(marker)}
 },[visitor,ready,attempt])
 return <div className="gv-public-map"><div className="gv-public-map-shell"><div key={attempt} ref={attachCanvas} className="gv-public-map-canvas gv-discovery-canvas" role="region" aria-label="Mapa de organizaciones y oportunidades"/><PublicMapFrameControl multiple disabled={!ready||!points.length} onFrame={()=>frameRef.current?.()}/></div>{error&&<div role="status" className="gv-public-map-error">{error}<button type="button" className="gv-button gv-button--secondary" onClick={() => setAttempt(value => value + 1)}>Reintentar mapa</button></div>}</div>
}

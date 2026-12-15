import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch } from '../../services/apiClient.js'
import { Button, SectionHeader, ErrorState, EmptyState } from '../ui/PortalUI.jsx'
import { mapPoints, filterMapPoints, visitorPoint } from '../map/homeMapData.js'
import './home-map.css'
const DiscoveryMap=lazy(()=>import('../map/HomeDiscoveryMap.jsx'))
class MapBoundary extends Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<p role="status">No pudimos cargar el mapa interactivo. Recargá la página para reintentar.</p>:this.props.children}
}
const filters=[['all','Todos'],['org','Organizaciones'],['op','Oportunidades']]
function HomeMapContent(){
 const geoTicket=useRef(0)
 const [attempt, setAttempt] = useState(0)
 const [state, setState] = useState({ loading: true, points: [], error: false })
 const [filter, setFilter] = useState('all')
 const [visitor, setVisitor] = useState(null)
 const [geoStatus, setGeoStatus] = useState('')
 const [locating, setLocating] = useState(false)

 function retry() {
  setState({ loading: true, points: [], error: false })
  setAttempt(value => value + 1)
 }

 useEffect(() => {
  const controller = new AbortController()
  let active = true

  async function load() {
   try {
    const response = await apiFetch('/public/mapa', {
     signal: controller.signal,
     cache: 'no-store',
    })
    if (!response.ok) throw Error('Mapa no disponible')
    const points = mapPoints(await response.json())
    if (active) setState({ loading: false, points, error: false })
   } catch {
    if (active) setState({ loading: false, points: [], error: true })
   }
  }

  void load()
  return () => {
   active = false
   controller.abort()
  }
 }, [attempt])

 useEffect(()=>()=>{geoTicket.current++},[])
 const points=useMemo(()=>filterMapPoints(state.points,filter),[state.points,filter])
 function locate(){
  if(!navigator.geolocation){setGeoStatus('Tu navegador no permite acceder a la ubicación.');return}
  const ticket=++geoTicket.current;setLocating(true);setGeoStatus('Buscando tu ubicación…')
  navigator.geolocation.getCurrentPosition(result=>{if(ticket!==geoTicket.current)return;setLocating(false);const point=visitorPoint(result.coords);if(point){setVisitor(point);setGeoStatus('Ubicación mostrada en este mapa.')}else setGeoStatus('No se pudo obtener una ubicación válida.')},()=>{if(ticket!==geoTicket.current)return;setLocating(false);setGeoStatus('No pudimos acceder a tu ubicación. Podés seguir explorando el mapa.')},{enableHighAccuracy:false,timeout:12000,maximumAge:60000})
 }
 return <>{state.loading?<div className="gv-home-map-placeholder" role="status">Cargando mapa…</div>:state.error?<ErrorState title="No pudimos cargar los resultados del mapa" onRetry={retry}/>:<>
  <div className="gv-home-map-filters" role="group" aria-label="Filtrar mapa">{filters.map(([key,label])=><Button key={key} variant={filter===key?'primary':'secondary'} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label} ({filterMapPoints(state.points,key).length})</Button>)}</div>
  {points.length===0?<EmptyState title="No hay resultados con ubicación pública" description="Probá otra categoría del mapa." actionLabel="Ver todos" onAction={filter==='all'?undefined:()=>setFilter('all')}/>:<MapBoundary><Suspense fallback={<div className="gv-home-map-placeholder" role="status">Cargando mapa interactivo…</div>}><DiscoveryMap points={points} visitor={visitor}/></Suspense></MapBoundary>}
  <div className="gv-home-map-legend"><span><i className="gv-map-dot gv-map-dot-org"/> Organizaciones</span><span><i className="gv-map-dot gv-map-dot-op"/> Oportunidades (color por categoría)</span><span><i className="gv-map-dot gv-map-dot-area"/> Área aproximada</span></div>
  <div className="gv-home-map-actions"><Button variant="secondary" disabled={locating||!points.length} onClick={locate}>{locating?'Buscando ubicación…':'Usar mi ubicación'}</Button>{visitor&&<Button variant="secondary" onClick={()=>{geoTicket.current++;setLocating(false);setVisitor(null);setGeoStatus('Ubicación retirada del mapa.')}}>Quitar mi ubicación</Button>}</div>
  {geoStatus&&<p role="status">{geoStatus}</p>}<p className="gv-home-map-note">Tu ubicación es opcional y no se guarda ni se envía al servidor de GeoVoluntario. El proveedor de mapas recibe solicitudes de teselas del área visualizada.</p>
  </>}
 </>
}

export default function HomeMap(){
 const [open,setOpen]=useState(true)
 const [near,setNear]=useState(()=>typeof IntersectionObserver==='undefined')
 const panelRef=useRef(null)
 useEffect(()=>{
  if(near||!open)return
  if(typeof IntersectionObserver==='undefined')return
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setNear(true);observer.disconnect()}},{rootMargin:'350px'})
  if(panelRef.current)observer.observe(panelRef.current)
  return()=>observer.disconnect()
 },[near,open])
 return <section className="gv-home-map" aria-labelledby="gv-home-map-title"><div className="site-container">
  <p className="gv-home-map-eyebrow">Encontrá cómo colaborar cerca tuyo</p><SectionHeader title={<span id="gv-home-map-title">Descubrí la solidaridad en tu comunidad</span>} description="Explorá organizaciones y oportunidades de voluntariado con ubicación pública."/>
  <button type="button" id="gv-home-map-toggle" className="gv-map-trigger" aria-expanded={open} aria-controls="gv-home-map-panel" onClick={()=>setOpen(current=>!current)}>
   <span className="gv-map-trigger-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></svg></span>
   <span className="gv-map-trigger-label">{open?'Ocultar mapa interactivo':'Ver mapa interactivo'}</span>
   <svg className="gv-map-trigger-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div ref={panelRef} id="gv-home-map-panel" role="region" aria-labelledby="gv-home-map-toggle" hidden={!open}>{open&&(near?<HomeMapContent/>:<div className="gv-home-map-placeholder" role="status">Cargando mapa…</div>)}</div>
 </div></section>
}

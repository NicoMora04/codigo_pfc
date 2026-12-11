import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { obtenerFichaPublica } from '../services/publicPortalService.js'
import { Button, CategoryChip, EmptyState, ErrorState, SectionHeader, Skeleton, StatusBadge } from '../components/ui/PortalUI.jsx'
import { publicLocation } from '../components/ui/portalPresentation.js'
import { organizationDestination } from '../components/home/organizationFeatured.js'

export default function FichaOrganizacionPage() {
  const { id } = useParams()
  return <Ficha key={id} id={id} />
}
function Ficha({ id }) {
  const [state, setState] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    let busy = false
    async function load() {
      if (!active || busy) return
      busy = true
      try {
        const item = await obtenerFichaPublica(id, { signal: controller.signal })
        if (active) setState(item?.id_organizacion === id ? { item } : { missing: true })
      } catch (error) {
        if (active) setState([400,403,404,410].includes(error.status) ? { missing: true } : { error: true })
      } finally { busy = false }
    }
    const refresh = () => { if (document.visibilityState !== 'hidden') void load() }
    void load()
    const timer = window.setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => { active = false; controller.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [id, attempt])
  const o = state.item
  const location = publicLocation(o?.ubicacion_aproximada)
  const target = organizationDestination(o)
  const categories = [...new Set((Array.isArray(o?.tipos_actividad) ? o.tipos_actividad : []).map(c => typeof c === 'string' ? c : c?.nombre).filter(c => typeof c === 'string' && c.trim()))]
  return <main className="site-container" style={{paddingBlock:'2.5rem'}}>
    <Button to="/organizaciones" variant="secondary">← Volver al directorio</Button>
    <div style={{marginTop:'1.5rem'}}>
      {state.loading ? <Skeleton label="Cargando organización" count={1} /> : state.missing ? <EmptyState title="Organización no disponible" description="No se puede consultar esta organización." /> : state.error ? <ErrorState title="No pudimos cargar la organización" onRetry={() => {setState({loading:true}); setAttempt(a=>a+1)}} /> : <article className="gv-card"><div className="gv-card-body">
        <SectionHeader as="h1" title={o.nombre_visible || o.razon_social || 'Organización'} />
        <StatusBadge tone="success">Verificada</StatusBadge>
        {location && <p className="gv-card-meta">{location}</p>}
        {(o.descripcion_publica || o.descripcion_institucional) && <p>{o.descripcion_publica || o.descripcion_institucional}</p>}
        {categories.length > 0 && <div className="gv-chips">{categories.map(c => <CategoryChip key={c}>{c}</CategoryChip>)}</div>}
        {target && !target.startsWith('/organizaciones/id/') ? <Button to={target}>Ver página web</Button> : <p className="gv-card-meta">Esta organización todavía no tiene una página personalizada publicada.</p>}
      </div></article>}
    </div>
  </main>
}

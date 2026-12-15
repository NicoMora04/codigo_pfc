import { useEffect, useState } from 'react'
import { BACKEND_URL } from '../../config/env.js'
import { listarDestacadas } from '../../services/publicOpportunityService.js'
import { OpportunityCard, SectionHeader, Skeleton, EmptyState, ErrorState } from '../ui/PortalUI.jsx'
import { publicLocation } from '../ui/portalPresentation.js'
import { oportunidadPublicaVigente, oportunidadPublicaSinCupos } from '../../utils/publicOpportunityAvailability.js'
import { opportunityImage } from './opportunityImages.js'
import './home-opportunities.css'

export default function HomeOpportunities() {
  const [state, setState] = useState({ loading: true, items: [], error: false })
  const [attempt, setAttempt] = useState(0)
  function retry() {
    setState({ loading: true, items: [], error: false })
    setAttempt(a => a + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    listarDestacadas({ signal: controller.signal }).then(items => {
      if (active) setState({ loading: false, items, error: false })
    }).catch(() => {
      if (active) setState({ loading: false, items: [], error: true })
    })
    return () => { active = false; controller.abort() }
  }, [attempt])
  const items = state.items.filter(o => oportunidadPublicaVigente(o) && !oportunidadPublicaSinCupos(o) && (o.cupo_ilimitado === true || Number(o.cupos_disponibles) > 0))
  return <section className="gv-home-opportunities" aria-labelledby="gv-opportunities-title">
    <div className="site-container">
      <SectionHeader title={<span id="gv-opportunities-title">Oportunidades para hacer la diferencia</span>} description="Descubrí actividades solidarias y encontrá una forma de participar en tu comunidad." />
      {state.loading ? <Skeleton label="Cargando oportunidades" /> : state.error ? <ErrorState title="No pudimos cargar las oportunidades" onRetry={retry} /> : items.length === 0 ? <EmptyState title="Por ahora no hay oportunidades disponibles" description="Volvé pronto para descubrir nuevas actividades solidarias." /> : <div className="gv-featured-grid">{items.map(o => <OpportunityCard key={o.id_oportunidad} opportunity={o} to={`/oportunidades/${encodeURIComponent(o.id_oportunidad)}`} organizationName={o.organizacion} category={o.tipo_actividad} location={publicLocation(o)} image={opportunityImage(o)} backendUrl={BACKEND_URL} />)}</div>}
    </div>
  </section>
}

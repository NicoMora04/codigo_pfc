import { useEffect, useState } from 'react'
import { BACKEND_URL } from '../../config/env.js'
import { listarOrganizaciones } from '../../services/publicPortalService.js'
import { Button, OrganizationCard, SectionHeader, Skeleton, EmptyState, ErrorState } from '../ui/PortalUI.jsx'
import { featuredOrganizations, organizationDestination } from './organizationFeatured.js'
import './home-organizations.css'

export default function HomeOrganizations() {
  const [state, setState] = useState({ loading: true, items: [], error: false })
  const [attempt, setAttempt] = useState(0)
  function retry() {
    setState({ loading: true, items: [], error: false })
    setAttempt(a => a + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    async function load() {
      try {
        const items = featuredOrganizations(await listarOrganizaciones({ destacadas: true }, { signal: controller.signal }))
        if (active) setState({ loading: false, items, error: false })
      } catch {
        if (active) setState({ loading: false, items: [], error: true })
      }
    }
    void load()
    return () => { active = false; controller.abort() }
  }, [attempt])
  return <section className="gv-home-organizations" aria-labelledby="gv-organizations-title">
    <div className="site-container">
      <p className="gv-organizations-eyebrow">Conocé a quienes generan el cambio</p>
      <SectionHeader title={<span id="gv-organizations-title">Organizaciones que transforman comunidades</span>} description="Descubrí organizaciones comprometidas con distintas causas y encontrá nuevas formas de colaborar." />
      {state.loading ? <Skeleton label="Cargando organizaciones" /> : state.error ? <ErrorState title="No pudimos cargar las organizaciones" onRetry={retry} /> : state.items.length === 0 ? <EmptyState title="Por ahora no hay organizaciones disponibles" description="Volvé pronto para conocer nuevas organizaciones." /> : <div className="gv-organizations-grid">{state.items.map(o => <OrganizationCard key={o.id_organizacion} organization={o} to={organizationDestination(o)} wholeCard backendUrl={BACKEND_URL} />)}</div>}
      <div className="gv-organizations-action"><Button to="/organizaciones" variant="secondary">Ver todas las organizaciones</Button></div>
    </div>
  </section>
}

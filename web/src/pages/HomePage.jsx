import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import HomeFaq from '../components/home/HomeFaq.jsx'
import HomeFinalCta from '../components/home/HomeFinalCta.jsx'
import HomeAppPresentation from '../components/home/HomeAppPresentation.jsx'
import HomeHowItWorks from '../components/home/HomeHowItWorks.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import HomeMap from '../components/home/HomeMap.jsx'
import HomeOrganizations from '../components/home/HomeOrganizations.jsx'
import HomeOpportunities from '../components/home/HomeOpportunities.jsx'
import HomeCollaboration from '../components/home/HomeCollaboration.jsx'

import { listarTiposActividad } from '../services/publicPortalService.js'

function HomeContent({ hash }) {

  const [tiposActividad, setTiposActividad] =
    useState([])

  const [cargandoTipos, setCargandoTipos] =
    useState(true)
  const [errorTipos, setErrorTipos] = useState('')

  async function cargarTipos() {
      try {
        setCargandoTipos(true)
        setErrorTipos('')

        const tipos =
          await listarTiposActividad()

        setTiposActividad(tipos)
      } catch {
        setErrorTipos(
          'No se pudieron cargar las categorías.'
        )
      } finally {
        setCargandoTipos(false)
      }
    }

  useEffect(() => {
    cargarTipos()
  }, [])

  return (
    <main>
      <HomeHero tiposActividad={tiposActividad} cargandoTipos={cargandoTipos} errorTipos={errorTipos} />

      <HomeCollaboration tiposActividad={tiposActividad} cargandoTipos={cargandoTipos} errorTipos={errorTipos} onRetry={cargarTipos} />

      <HomeOpportunities />

      <HomeOrganizations />

      <HomeMap />

      <HomeHowItWorks />

      <HomeAppPresentation openFromLink={hash === '#gv-home-app'} />

      <HomeFaq openFromLink={hash === '#gv-home-faq'} />
      <HomeFinalCta />
    </main>
  )
}

export default function HomePage() {
  const { hash } = useLocation()
  return hash === '#registro-voluntario' ? <Navigate to="/registro-voluntario" replace /> : <HomeContent hash={hash} />
}

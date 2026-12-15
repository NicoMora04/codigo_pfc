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

  const [tiposActividad, setTiposActividad] = useState([])
  const [cargandoTipos, setCargandoTipos] = useState(true)
  const [errorTipos, setErrorTipos] = useState('')
  const [intentoTipos, setIntentoTipos] = useState(0)

  function reintentarTipos() {
    setCargandoTipos(true)
    setErrorTipos('')
    setIntentoTipos(value => value + 1)
  }

  useEffect(() => {
    let activo = true

    async function cargarTipos() {
      try {
        const tipos = await listarTiposActividad()
        if (activo) setTiposActividad(tipos)
      } catch {
        if (activo) setErrorTipos('No se pudieron cargar las categorías.')
      } finally {
        if (activo) setCargandoTipos(false)
      }
    }

    void cargarTipos()
    return () => {
      activo = false
    }
  }, [intentoTipos])

  return (
    <main>
      <HomeHero tiposActividad={tiposActividad} cargandoTipos={cargandoTipos} errorTipos={errorTipos} />

      <HomeCollaboration tiposActividad={tiposActividad} cargandoTipos={cargandoTipos} errorTipos={errorTipos} onRetry={reintentarTipos} />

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

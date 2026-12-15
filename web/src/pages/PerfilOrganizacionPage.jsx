import './perfil-publico-page.css'
import RenderizadorModular from '../components/perfiles/modular/RenderizadorModular.jsx'
import PublicShare from '../components/ui/PublicShare.jsx'
import { oportunidadPublicaVigente } from '../utils/publicOpportunityAvailability.js'

import {
  useEffect,
  useState,
} from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import {
  obtenerPerfilOrganizacion,
} from '../services/publicPortalService.js'

import PlantillaClasica
  from '../components/perfiles/PlantillaClasica.jsx'

import PlantillaComunidad
  from '../components/perfiles/PlantillaComunidad.jsx'


function PerfilOrganizacionPage() {
  const { slug } = useParams()
  return <PerfilPorSlug key={slug} slug={slug} />
}

function PerfilPorSlug({ slug }) {
  const [ahora, setAhora] = useState(Date.now)


  const [
    perfil,
    setPerfil,
  ] = useState(null)


  const [
    oportunidades,
    setOportunidades,
  ] = useState([])


  const [
    loading,
    setLoading,
  ] = useState(true)


  const [
    error,
    setError,
  ] = useState('')


  useEffect(() => {
    let activo = true
    let consultando = false
    let primeraConsulta = true
    const controlador = new AbortController()

    const cargarPerfil = async () => {
      if (!activo || consultando) return
      consultando = true
      const inicial = primeraConsulta
      try {
        const data = await obtenerPerfilOrganizacion(slug, {
          signal: controlador.signal,
        })
        if (!activo) return
        const perfilRecibido = data?.perfil || data
        if (!perfilRecibido) {
          setPerfil(null)
          setOportunidades([])
          setError('El perfil solicitado no está disponible')
          return
        }
        const lista = perfilRecibido.oportunidades || data.oportunidades
        if (!Array.isArray(lista)) {
          throw new Error('Respuesta de oportunidades no válida')
        }
        setPerfil(perfilRecibido)
        setOportunidades(lista)
        setError('')
        setAhora(Date.now())
      } catch (error) {
        if (!activo) return
        // Un perfil retirado no debe seguir mostrándose.
        if (inicial || [403, 404, 410].includes(error.status)) {
          setPerfil(null)
          setOportunidades([])
          setError(error.message || 'No se pudo cargar el perfil de la organización')
        }
        // Los errores transitorios no eliminan el último perfil válido.
      } finally {
        consultando = false
        primeraConsulta = false
        if (activo && inicial) setLoading(false)
      }
    }

    const actualizarVisible = () => {
      if (document.visibilityState === 'hidden') return
      setAhora(Date.now())
      void cargarPerfil()
    }

    void cargarPerfil()
    const intervalo = window.setInterval(actualizarVisible, 60000)
    const reloj = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') setAhora(Date.now())
    }, 15000)
    document.addEventListener('visibilitychange', actualizarVisible)
    window.addEventListener('online', actualizarVisible)

    return () => {
      activo = false
      controlador.abort()
      window.clearInterval(intervalo)
      window.clearInterval(reloj)
      document.removeEventListener('visibilitychange', actualizarVisible)
      window.removeEventListener('online', actualizarVisible)
    }
  }, [slug])

  const oportunidadesVigentes = oportunidades.filter(
    oportunidad => oportunidadPublicaVigente(oportunidad, ahora)
  )

  if (loading) {
    return (
      <main className="gv-public-profile-page">
        <div className="site-container">
          <div className="loading-state" style={{ marginTop: '3rem' }}>
            Cargando perfil...
          </div>
        </div>
      </main>
    )
  }

  if (error || !perfil) {
    return (
      <main className="gv-public-profile-page">
        <div className="site-container gv-profile-error">
          <div className="error-state">
            {error || 'El perfil solicitado no está disponible'}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Link to="/organizaciones" className="gv-profile-back">
              Volver al directorio
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const codigoPlantilla = perfil.plantilla?.codigo || 'clasica'

  return (
    <main className="gv-public-profile-page">
      <div className="site-container gv-profile-toolbar">
        <Link to="/organizaciones" className="gv-profile-back">
          Volver al directorio
        </Link>

        <PublicShare
          kind="organizacion"
          identifier={slug}
          title={perfil.nombre_visible || 'GeoVoluntario'}
          label="Compartir organización"
          compact
        />
      </div>

      {perfil.documento_modular ? (
        <div className="mp-public-shell">
          <RenderizadorModular
            documento={perfil.documento_modular}
            datos={{
              verificada: true,
              oportunidades: oportunidadesVigentes,
              tiposActividad: perfil.tipos_actividad,
              ubicacionInstitucional: perfil.ubicacion_institucional,
            }}
            ahora={ahora}
          />
        </div>
      ) : codigoPlantilla === 'comunidad' ? (
        <PlantillaComunidad
          perfil={perfil}
          oportunidades={oportunidadesVigentes}
          ahora={ahora}
        />
      ) : (
        <PlantillaClasica
          perfil={perfil}
          oportunidades={oportunidadesVigentes}
          ahora={ahora}
        />
      )}
    </main>
  )
}

export default PerfilOrganizacionPage

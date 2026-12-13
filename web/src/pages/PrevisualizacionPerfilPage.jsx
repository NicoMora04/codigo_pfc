import { useOportunidadesPerfil } from '../hooks/useOportunidadesPerfil.js'
import RenderizadorModular from '../components/perfiles/modular/RenderizadorModular.jsx'
import { esRecursoPrivado } from '../services/perfilVersionadoWebService.js'
import { useBorradorMediaEstado } from '../hooks/useBorradorMedia.js'
import {
  useEffect,
  useState,
} from 'react'

import {
  Link,
} from 'react-router-dom'

import {
  obtenerMiPerfilOrganizacion,
} from '../services/publicPortalService.js'

import PlantillaClasica
  from '../components/perfiles/PlantillaClasica.jsx'

import PlantillaComunidad
  from '../components/perfiles/PlantillaComunidad.jsx'


function PrevisualizacionPerfilPage() {

  const [
    perfil,
    setPerfil,
  ] = useState(null)
  const oportunidadesStudio=useOportunidadesPerfil(perfil?.slug,!!perfil?.documento_modular&&perfil.estado_publicacion==='PUBLICADO')
  const { urls: imagenesPrivadas, cargando: cargandoMedia, fallos: fallosMedia, reintentar } = useBorradorMediaEstado(perfil)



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
    const cargarPerfil =
      async () => {

        try {

          setLoading(true)

          setError('')


          const data =
            await obtenerMiPerfilOrganizacion()


          if (activo) setPerfil(data)

        }
        catch (error) {

          if (activo) setError(
            error.message ||
            'No se pudo cargar la previsualización'
          )

        }
        finally {

          if (activo) setLoading(false)

        }

      }


    cargarPerfil()
    return () => { activo = false }

  }, [])


  if (loading) {

    return (

      <main className="site-container">

        <div
          className="loading-state"
          style={{
            marginTop: '3rem',
          }}
        >
          Cargando previsualización...
        </div>

      </main>

    )

  }


  if (error) {

    return (

      <main
        className="site-container"
        style={{
          padding: '3rem 0',
        }}
      >

        <div className="error-state">
          {error}
        </div>

      </main>

    )

  }


  if (!perfil) {

    return (

      <main
        className="site-container"
        style={{
          padding: '3rem 0',
        }}
      >

        <div className="empty-result">

          <strong>
            Todavía no existe un perfil
          </strong>

          <p>
            Primero creá el perfil institucional
            para poder previsualizarlo.
          </p>

        </div>

      </main>

    )

  }


  const perfilVista = { ...perfil, imagenes: (perfil.imagenes || []).filter(i => !esRecursoPrivado(i.url) || imagenesPrivadas[i.url]).map(i => esRecursoPrivado(i.url) ? { ...i, url: imagenesPrivadas[i.url] } : i),
    secciones: (perfil.secciones || []).map(s => s.tipo_seccion === 'ACTUALIDAD' && Array.isArray(s.contenido?.items) ? { ...s, contenido: { ...s.contenido, items: s.contenido.items.map(i=>esRecursoPrivado(i.imagen)?{...i,imagen:imagenesPrivadas[i.imagen]||''}:i) } } : s) }

  const codigoPlantilla =
    perfil.plantilla?.codigo ||
    'clasica'


  const oportunidades =
    perfil.oportunidades ||
    []


  return (

    <div className="private-preview">

      {/* ================================================= */}
      {/* BARRA DE PREVISUALIZACIÓN PRIVADA */}
      {/* ================================================= */}

      <div
        className="private-preview-toolbar"
      >

        <div
          className="site-container private-preview-toolbar__content"
        >

          <div
            className="private-preview-toolbar__info"
          >

            <strong>
              Previsualización privada
            </strong>


            <span>
              Estás viendo la plantilla
              {' '}
              <strong>
                {
                  perfil.plantilla?.nombre ||
                  'Clásica'
                }
              </strong>
              .
              {' '}

{perfil.estado_publicacion === 'OCULTO'

  ? 'El perfil se encuentra oculto administrativamente. Esta vista previa es privada y no implica su publicación.'

  : 'Este perfil todavía puede modificarse antes de publicarlo.'

}
            </span>

          </div>


          <div
            className="private-preview-toolbar__actions"
          >

            <span
              className="private-preview-status"
            >
              {
                perfil.estado_publicacion
              }
            </span>


            <Link
              to="/mi-perfil"
              className="secondary-button"
            >
              ← Volver al editor
            </Link>

          </div>

        </div>

      </div>


      {/* ================================================= */}
      {/* PLANTILLA SELECCIONADA */}
      {/* ================================================= */}

      {cargandoMedia ? (
        <main className="site-container loading-state" role="status">Cargando imágenes de la previsualización...</main>
      ) : (<>
      {fallosMedia > 0 && (
        <div className="site-container" role="status">
          No se pudieron cargar {fallosMedia} imágenes.
          {' '}<button type="button" className="secondary-button" onClick={reintentar}>Reintentar imágenes</button>
        </div>
      )}
      {perfil.documento_modular ? (
        <div className="mp-public-shell"><RenderizadorModular documento={perfil.documento_modular} modo="preview" datos={{ oportunidades:oportunidadesStudio.lista, oportunidadesDisponibles:oportunidadesStudio.disponibles, verificada: true, ubicacionInstitucional: perfil.ubicacion_institucional }} resolverImagen={id => imagenesPrivadas[`/api/organizaciones/mi-perfil/versionado/recursos/${id}`]} /></div>
      ) : codigoPlantilla ===
        'comunidad' ? (

        <PlantillaComunidad
          perfil={perfilVista}
          privada={true}
          oportunidades={
            oportunidades
          }
        />

      ) : (

        <PlantillaClasica
          perfil={perfilVista}
          privada={true}
          oportunidades={
            oportunidades
          }
        />

      )}
      </>)}

    </div>

  )

}


export default PrevisualizacionPerfilPage
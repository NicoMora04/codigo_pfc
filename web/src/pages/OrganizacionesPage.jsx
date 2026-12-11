import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { organizationSearchParams, organizationSearchUrl, readOrganizationSearch } from '../components/home/homeSearch.js'

import {
  listarOrganizaciones,
  listarTiposActividad,
} from '../services/publicPortalService.js'

import {
  BACKEND_URL,
} from '../config/env.js'

function obtenerUrlImagen(url) {
  if (!url) {
    return null
  }

  if (
    url.startsWith('http://') ||
    url.startsWith('https://')
  ) {
    return url
  }

  return `${BACKEND_URL}${url}`
}

function obtenerIniciales(nombre = '') {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palabra => palabra[0])
    .join('')
    .toUpperCase()
}

function obtenerUbicacion(organizacion) {
  const ubicacion =
    organizacion.ubicacion_aproximada

  if (!ubicacion) {
    return null
  }

  if (
    ubicacion.localidad &&
    ubicacion.provincia
  ) {
    return `${ubicacion.localidad}, ${ubicacion.provincia}`
  }

  return (
    ubicacion.localidad ||
    ubicacion.provincia ||
    null
  )
}

function OrganizacionesPage() {
  const location = useLocation()
  // Cada entrada de historial restaura los filtros aplicados de esa URL.
  return <Directorio key={`${location.key}:${location.search}`} search={location.search} />
}

function Directorio({ search }) {
  const navigate = useNavigate()
  const { nombre: nombreInicial, idTipoActividad: tipoInicial, ubicacion: ubicacionInicial } = readOrganizationSearch(search)

  const [organizaciones, setOrganizaciones] =
    useState([])

  const [tiposActividad, setTiposActividad] =
    useState([])

  const [nombre, setNombre] =
    useState(nombreInicial)

  const [
    idTipoActividad,
    setIdTipoActividad,
  ] = useState(tipoInicial)

  const [ubicacion, setUbicacion] =
    useState(ubicacionInicial)

  const [revision, setRevision] = useState(0)

  const [cargando, setCargando] =
    useState(true)

  const [error, setError] =
    useState('')

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError('')
    Promise.all([
      listarOrganizaciones({ nombre: nombreInicial, idTipoActividad: tipoInicial, ubicacion: ubicacionInicial }),
      listarTiposActividad(),
    ]).then(([organizacionesObtenidas, tiposObtenidos]) => {
      if (!activo) return
      setOrganizaciones(organizacionesObtenidas)
      setTiposActividad(tiposObtenidos)
    }).catch(errorCarga => {
      if (activo) setError(errorCarga.message || 'No se pudo cargar el directorio')
    }).finally(() => {
      if (activo) setCargando(false)
    })
    return () => { activo = false }
  }, [nombreInicial, tipoInicial, ubicacionInicial, revision])

  const filtrosAplicados = organizationSearchParams({ nombre: nombreInicial, idTipoActividad: tipoInicial, ubicacion: ubicacionInicial }).toString()
  const filtrosEditados = organizationSearchParams({ nombre, idTipoActividad, ubicacion }).toString()
  const cambiosPendientes = filtrosEditados !== filtrosAplicados

  function aplicarFiltros(filtros) {
    const params = organizationSearchParams(filtros)
    if (params.toString() === filtrosAplicados) {
      const normalizados = readOrganizationSearch(params)
      setNombre(normalizados.nombre)
      setIdTipoActividad(normalizados.idTipoActividad)
      setUbicacion(normalizados.ubicacion)
      setRevision(v => v + 1)
    } else {
      navigate(organizationSearchUrl(filtros), { replace: false })
    }
  }

  function manejarFiltros(event) {
    event.preventDefault()
    aplicarFiltros({ nombre, idTipoActividad, ubicacion })
  }

  function limpiarFiltros() {
    setNombre('')
    setIdTipoActividad('')
    setUbicacion('')
    aplicarFiltros({})
  }

  return (
    <main>
      <header className="page-head">
        <div className="site-container">
          <p className="breadcrumb">
            Inicio / Organizaciones
          </p>

          <h1>Organizaciones</h1>

          <p>
            Encontrá perfiles activos,
            verificados y publicados.
          </p>
        </div>
      </header>

      <div className="site-container directory-layout">
        <aside className="panel filters">
          <h2>Filtrar resultados</h2>

          <form onSubmit={manejarFiltros}>
            <div className="field">
              <label htmlFor="nombre">
                Nombre
              </label>

              <input
                id="nombre"
                type="search"
                value={nombre}
                onChange={event =>
                  setNombre(event.target.value)
                }
                placeholder="Buscar organización"
              />
            </div>

            <div className="field">
              <label htmlFor="tipoActividad">
                Tipo de actividad
              </label>

              <select
                id="tipoActividad"
                value={idTipoActividad}
                onChange={event =>
                  setIdTipoActividad(
                    event.target.value
                  )
                }
              >
                <option value="">
                  Todas
                </option>

                {tiposActividad.map(
                  tipo => (
                    <option
                      key={
                        tipo.id_tipo_actividad
                      }
                      value={
                        tipo.id_tipo_actividad
                      }
                    >
                      {tipo.nombre}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="field">
              <label htmlFor="ubicacion">
                Ubicación aproximada
              </label>

              <input
                id="ubicacion"
                type="search"
                value={ubicacion}
                onChange={event =>
                  setUbicacion(
                    event.target.value
                  )
                }
                placeholder="Ej. Santa Fe"
              />
            </div>

            <p role="status" style={{ fontSize: '.85rem', margin: '.5rem 0', color: '#496057' }}>
              {cambiosPendientes
                ? 'Tenés cambios sin aplicar. Presioná Aplicar filtros para guardar la búsqueda.'
                : 'Los filtros aplicados se conservan al recargar o volver atrás.'}
            </p>

            <div className="filter-actions">
              <button
                type="submit"
                className="primary-button"
              >
                Aplicar filtros
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={limpiarFiltros}
              >
                Limpiar
              </button>
            </div>
          </form>
        </aside>

        <section
          className="directory-results"
          aria-live="polite"
        >
          {cargando && (
            <div className="loading-state">
              Cargando organizaciones...
            </div>
          )}

          {error && (
            <div
              className="error-state"
              role="alert"
            >
              {error}
            </div>
          )}

          {!cargando && !error && (
            <>
              <div className="results-head">
                <strong>
                  {organizaciones.length}{' '}
                  {organizaciones.length === 1
                    ? 'organización encontrada'
                    : 'organizaciones encontradas'}
                </strong>
              </div>

              {organizaciones.length === 0 ? (
                <div className="empty-result">
                  <span className="empty-result__icon">
                    ⌕
                  </span>

                  <strong>
                    No encontramos resultados
                  </strong>

                  <span>
                    Probá con otros criterios
                    de búsqueda.
                  </span>
                </div>
              ) : (
                <div className="results-list">
                  {organizaciones.map(
                    organizacion => {
                      const ubicacionOrg =
                        obtenerUbicacion(
                          organizacion
                        )

                      return (
                        <article
                          className="org-card"
                          key={organizacion.id_organizacion}
                        >
                          <div
                            className="org-cover"
                            style={
                              organizacion.portada?.url
                                ? {
                                    backgroundImage:
                                      `url("${obtenerUrlImagen(
                                        organizacion.portada.url
                                      )}")`,
                                  }
                                : undefined
                            }
                          >
                            <div className="org-logo">

                              {organizacion.logo?.url ? (

                                <img
                                  src={
                                    obtenerUrlImagen(
                                      organizacion.logo.url
                                    )
                                  }
                                  alt={
                                    organizacion.logo
                                      .texto_alternativo ||
                                    `Logo de ${organizacion.nombre_visible}`
                                  }
                                />

                              ) : (

                                obtenerIniciales(
                                  organizacion.nombre_visible
                                )

                              )}

                            </div>
                          </div>

                          <div className="org-body">
                            <div className="org-title">
                              <h2>
                                {
                                  organizacion.nombre_visible
                                }
                              </h2>

                              <span className="verified-badge">
                                ✓ Verificada
                              </span>
                            </div>

                            <p>
                              {organizacion.descripcion_publica ||
                                'Organización con perfil público disponible.'}
                            </p>

                            <div className="meta-row">
                              {ubicacionOrg && (
                                <span className="chip">
                                  {ubicacionOrg}
                                </span>
                              )}

                              {organizacion.tipos_actividad.map(
                                tipo => (
                                  <span
                                    className="chip"
                                    key={tipo}
                                  >
                                    {tipo}
                                  </span>
                                )
                              )}
                            </div>

                            <div className="card-footer">
                              <span>
                                Perfil publicado
                              </span>

                              <Link
                                to={`/organizaciones/${organizacion.slug}`}
                                className="mini-primary"
                              >
                                Ver perfil
                              </Link>
                            </div>
                          </div>
                        </article>
                      )
                    }
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default OrganizacionesPage
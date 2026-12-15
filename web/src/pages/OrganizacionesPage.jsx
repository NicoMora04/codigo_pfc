import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  appliedChips,
  DIRECTORY_ORDERS,
  directoryApiFilters,
  directoryParams,
  directoryUrl,
  normalizeTypeIds,
  readDirectorySearch,
} from '../components/directory/directoryFilters.js'
import { organizationDestination } from '../components/home/organizationFeatured.js'
import { OrganizationCard, EmptyState, ErrorState, Skeleton } from '../components/ui/PortalUI.jsx'
import OpportunityCategoryCover from '../components/ui/OpportunityCategoryCover.jsx'
import './organizaciones-directory.css'

import {
  listarOrganizaciones,
  listarTiposActividad,
} from '../services/publicPortalService.js'

import {
  BACKEND_URL,
} from '../config/env.js'

function ordenarOrganizacionesLocalmente(organizaciones, orden) {
  const items = [...organizaciones]
  const compararNombre = (a, b) =>
    (a.nombre_visible || '').localeCompare(b.nombre_visible || '', 'es', {
      sensitivity: 'base',
      numeric: true,
    })

  if (orden === 'nombre_desc') {
    return items.sort((a, b) => compararNombre(b, a))
  }

  if (orden === 'nombre_asc') {
    return items.sort((a, b) => compararNombre(a, b))
  }

  return items
}

function OrganizacionesPage() {
  const location = useLocation()
  return <Directorio key={`${location.key}:${location.search}`} search={location.search} />
}

function Directorio({ search }) {
  const navigate = useNavigate()
  const aplicados = readDirectorySearch(search)
  const {
    nombre: nombreInicial,
    idTipoActividad: tiposIniciales,
    ubicacion: ubicacionInicial,
    orden,
  } = aplicados

  const [organizaciones, setOrganizaciones] = useState([])
  const [tiposActividad, setTiposActividad] = useState([])
  const [nombre, setNombre] = useState(nombreInicial)
  const [ubicacion, setUbicacion] = useState(ubicacionInicial)
  const [tiposSeleccionados, setTiposSeleccionados] = useState(tiposIniciales)
  const [categoriasAbiertas, setCategoriasAbiertas] = useState(tiposIniciales.length > 0)
  const [revision, setRevision] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    Promise.all([
      listarOrganizaciones(directoryApiFilters(readDirectorySearch(search))),
      listarTiposActividad(),
    ])
      .then(([organizacionesObtenidas, tiposObtenidos]) => {
        if (!activo) return
        setOrganizaciones(organizacionesObtenidas)
        setTiposActividad(tiposObtenidos)
      })
      .catch(errorCarga => {
        if (activo) setError(errorCarga.message || 'No se pudo cargar el directorio')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [search, revision])

  const organizacionesOrdenadas = ordenarOrganizacionesLocalmente(organizaciones, orden)

  function reintentar() {
    setCargando(true)
    setError('')
    setRevision(v => v + 1)
  }

  function aplicarFiltros(filtros) {
    const normalizados = {
      nombre: filtros.nombre ?? '',
      idTipoActividad: normalizeTypeIds(filtros.idTipoActividad),
      ubicacion: filtros.ubicacion ?? '',
      orden: filtros.orden ?? orden,
    }

    const params = directoryParams(normalizados)
    const actual = directoryParams(aplicados)

    if (params.toString() === actual.toString()) {
      setNombre(normalizados.nombre)
      setUbicacion(normalizados.ubicacion)
      setTiposSeleccionados(normalizados.idTipoActividad)
      reintentar()
    } else {
      navigate(directoryUrl(normalizados), { replace: false })
    }
  }

  function manejarFiltros(event) {
    event.preventDefault()
    aplicarFiltros({ nombre, idTipoActividad: tiposSeleccionados, ubicacion, orden })
  }

  function limpiarFiltros() {
    setNombre('')
    setUbicacion('')
    setTiposSeleccionados([])
    aplicarFiltros({ nombre: '', idTipoActividad: [], ubicacion: '', orden })
  }

  function alternarTipo(idTipoActividad) {
    const siguientes = tiposSeleccionados.includes(idTipoActividad)
      ? tiposSeleccionados.filter(id => id !== idTipoActividad)
      : [...tiposSeleccionados, idTipoActividad]

    setTiposSeleccionados(siguientes)
    aplicarFiltros({ nombre, idTipoActividad: siguientes, ubicacion, orden })
  }

  function quitarChip(chip) {
    if (chip.key === 'idTipoActividad') {
      const siguientes = tiposSeleccionados.filter(id => id !== chip.value)
      setTiposSeleccionados(siguientes)
      aplicarFiltros({ nombre, idTipoActividad: siguientes, ubicacion, orden })
      return
    }

    const siguientes = {
      nombre: chip.key === 'nombre' ? '' : nombreInicial,
      idTipoActividad: tiposIniciales,
      ubicacion: chip.key === 'ubicacion' ? '' : ubicacionInicial,
      orden,
    }

    if (chip.key === 'nombre') setNombre('')
    if (chip.key === 'ubicacion') setUbicacion('')
    aplicarFiltros(siguientes)
  }

  return (
    <main className="gv-directory-page">
      <header className="gv-directory-hero">
        <div className="site-container">
          <div className="gv-directory-hero__content">
            <div className="gv-directory-hero__copy">
              <span className="gv-directory-hero__eyebrow">Directorio solidario</span>
              <h1>Organizaciones</h1>
              <p>Encontrá organizaciones verificadas y nuevas formas de colaborar cerca tuyo.</p>
            </div>
            <div className="gv-directory-hero__photo" aria-hidden="true">
              <img src="/images/hero-voluntariado-costanera.webp" alt="" width="1536" height="1024" />
            </div>
          </div>
        </div>
      </header>

      <div className="site-container directory-layout gv-directory-layout">
        <section className="gv-directory-filters" aria-label="Búsqueda de organizaciones">
          <form onSubmit={manejarFiltros}>
            <div className="gv-directory-search">
              <div className="field">
                <label htmlFor="nombre">Nombre de organización</label>
                <div className="gv-directory-input">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
                  <input
                    id="nombre"
                    type="search"
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    placeholder="Buscar organización"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="ubicacion">Ubicación</label>
                <div className="gv-directory-input">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
                  <input
                    id="ubicacion"
                    type="search"
                    value={ubicacion}
                    onChange={e => setUbicacion(e.target.value)}
                    placeholder="Localidad o provincia"
                  />
                </div>
              </div>
              <button type="submit" className="gv-directory-search-button">Buscar</button>
            </div>

            <div className="gv-directory-tag-filter">
              <div className="gv-directory-filter-actions">
              <button
                type="button"
                className="gv-directory-tag-filter__toggle"
                aria-expanded={categoriasAbiertas}
                aria-controls="gv-directory-tags-panel"
                onClick={() => setCategoriasAbiertas(abiertas => !abiertas)}
              >
                <span>Categorías de actividad</span>
                <span className="gv-directory-tag-filter__summary">
                  {tiposSeleccionados.length > 0
                    ? `${tiposSeleccionados.length} seleccionada${tiposSeleccionados.length === 1 ? '' : 's'}`
                    : ''}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </span>
              </button>

              <button type="button" className="gv-directory-clear" onClick={limpiarFiltros}>Limpiar filtros</button>
              </div>

              {categoriasAbiertas && (
                <div id="gv-directory-tags-panel" className="gv-directory-categories" role="group" aria-label="Etiquetas de actividad">
                  {tiposActividad.map(tipo => {
                    const id = String(tipo.id_tipo_actividad)
                    const activa = tiposSeleccionados.includes(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={activa}
                        className={activa ? 'is-active' : ''}
                        onClick={() => alternarTipo(id)}
                      >
                        <span className="gv-directory-category-icon"><OpportunityCategoryCover category={tipo.nombre} /></span>
                        <span>{tipo.nombre}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="gv-directory-applied" aria-label="Filtros activos">
              {appliedChips(aplicados, tiposActividad).map(chip => (
                <button
                  key={`${chip.key}-${chip.value || chip.label}`}
                  type="button"
                  aria-label={`Quitar ${chip.label}`}
                  onClick={() => quitarChip(chip)}
                >
                  {chip.key === 'idTipoActividad' && tiposActividad.some(tipo => String(tipo.id_tipo_actividad) === chip.value) && (
                    <span className="gv-directory-category-icon"><OpportunityCategoryCover category={tiposActividad.find(tipo => String(tipo.id_tipo_actividad) === chip.value).nombre} /></span>
                  )}
                  {chip.key === 'idTipoActividad' ? chip.label.replace(/^Etiqueta: /, '') : chip.label} <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </form>
        </section>

        <section className="directory-results" aria-label="Resultados de organizaciones" aria-busy={cargando}>
          <div className="gv-directory-results-bar">
            <div className="results-head" role="status">
              {!cargando && !error && <strong>{organizacionesOrdenadas.length} {organizacionesOrdenadas.length === 1 ? 'organización encontrada' : 'organizaciones encontradas'}</strong>}
            </div>
          <div className="gv-directory-order">
            <label htmlFor="gv-directory-order">Ordenar por</label>
            <select id="gv-directory-order" value={orden} onChange={e => aplicarFiltros({ ...aplicados, orden: e.target.value })}>
              {DIRECTORY_ORDERS.map(item => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          </div>

          {cargando && <Skeleton label="Cargando organizaciones" />}

          {error && <ErrorState title="No pudimos cargar las organizaciones" onRetry={reintentar} />}

          {!cargando && !error && (
            <>
              {organizacionesOrdenadas.length === 0 ? (
                <EmptyState title="No encontramos resultados" description="Probá con otros criterios de búsqueda." onAction={limpiarFiltros} />
              ) : (
                <div className="gv-directory-card-grid">
                  {organizacionesOrdenadas.map(organizacion => (
                    <OrganizationCard
                      key={organizacion.id_organizacion}
                      organization={organizacion}
                      to={organizationDestination(organizacion)}
                      backendUrl={BACKEND_URL}
                      wholeCard
                    />
                  ))}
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

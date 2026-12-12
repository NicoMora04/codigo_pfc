import { useEffect, useMemo, useState } from 'react'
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
import { OrganizationCard, EmptyState, ErrorState } from '../components/ui/PortalUI.jsx'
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
  const tiposInicialesKey = tiposIniciales.join(',')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    setCargando(true)
    setError('')
    Promise.all([
      listarOrganizaciones(directoryApiFilters({
        nombre: nombreInicial,
        idTipoActividad: tiposIniciales,
        ubicacion: ubicacionInicial,
        orden,
      })),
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
  }, [nombreInicial, tiposInicialesKey, ubicacionInicial, orden, revision])

  const organizacionesOrdenadas = useMemo(
    () => ordenarOrganizacionesLocalmente(organizaciones, orden),
    [organizaciones, orden],
  )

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
      setRevision(v => v + 1)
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
              <img src="/images/hero-voluntariado.webp" alt="" width="1289" height="860" />
            </div>
          </div>
        </div>
      </header>

      <div className="site-container directory-layout gv-directory-layout">
        <section className="panel filters gv-directory-filters" aria-label="Búsqueda de organizaciones">
          <form onSubmit={manejarFiltros}>
            <div className="gv-directory-search">
              <div className="field">
                <label htmlFor="nombre">Nombre</label>
                <input
                  id="nombre"
                  type="search"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder="Buscar organización"
                />
              </div>
              <div className="field">
                <label htmlFor="ubicacion">Ubicación aproximada</label>
                <input
                  id="ubicacion"
                  type="search"
                  value={ubicacion}
                  onChange={e => setUbicacion(e.target.value)}
                  placeholder="Localidad o provincia"
                />
              </div>
              <button type="submit" className="gv-directory-search-button">Aplicar filtros</button>
            </div>

            <div className="gv-directory-tag-filter">
              <button
                type="button"
                className="gv-directory-tag-filter__toggle"
                aria-expanded={categoriasAbiertas}
                aria-controls="gv-directory-tags-panel"
                onClick={() => setCategoriasAbiertas(abiertas => !abiertas)}
              >
                <span>Etiquetas</span>
                <span className="gv-directory-tag-filter__summary">
                  {tiposSeleccionados.length > 0
                    ? `${tiposSeleccionados.length} seleccionada${tiposSeleccionados.length === 1 ? '' : 's'}`
                    : 'Elegí una o más'}
                </span>
              </button>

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
                        {tipo.nombre}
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
                  {chip.label} <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="secondary-button" onClick={limpiarFiltros}>Limpiar</button>
            </div>
          </form>
        </section>

        <section className="directory-results" aria-label="Resultados de organizaciones" aria-busy={cargando}>
          <div className="gv-directory-order">
            <label htmlFor="gv-directory-order">Ordenar por</label>
            <select id="gv-directory-order" value={orden} onChange={e => aplicarFiltros({ ...aplicados, orden: e.target.value })}>
              {DIRECTORY_ORDERS.map(item => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          {cargando && <div className="loading-state" role="status">Cargando organizaciones...</div>}

          {error && <ErrorState title="No pudimos cargar las organizaciones" onRetry={() => setRevision(v => v + 1)} />}

          {!cargando && !error && (
            <>
              <div className="results-head" role="status">
                <strong>
                  {organizacionesOrdenadas.length} {organizacionesOrdenadas.length === 1 ? 'organización encontrada' : 'organizaciones encontradas'}
                </strong>
              </div>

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
                      verified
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

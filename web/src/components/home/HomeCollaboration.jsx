import { Link } from 'react-router-dom'
import { SectionHeader, EmptyState, ErrorState } from '../ui/PortalUI.jsx'
import { organizationSearchUrl } from './homeSearch.js'
import OpportunityCategoryCover from '../ui/OpportunityCategoryCover.jsx'
import AuthIcon from '../auth/AuthIcon.jsx'
import './home-collaboration.css'

function BuildingIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-5h4v5M9 9h1m4 0h1m-6 4h1m4 0h1" />
    </svg>
  )
}

export default function HomeCollaboration({
  tiposActividad = [],
  cargandoTipos = false,
  errorTipos = '',
  onRetry,
}) {
  return (
    <>
      <section className="gv-home-help" aria-labelledby="gv-help-title">
        <div className="gv-help-inner">
          <SectionHeader
            title={<span id="gv-help-title">Hay muchas maneras de ayudar</span>}
            description="Cada aporte cuenta. Elegí cómo querés involucrarte con tu comunidad."
          />
          <div className="gv-help-grid">
            <Link
              className="gv-help-card gv-help-card--volunteer"
              to="/registro-voluntario"
              aria-label="Registrarme como voluntario"
            >
              <span className="gv-help-icon">
                <AuthIcon name="person" size={32} strokeWidth={1.7} />
              </span>
              <h3>Ser voluntario</h3>
              <p>Compartí tu tiempo y tus habilidades. Creá tu cuenta y participá desde la aplicación móvil.</p>
              <span className="gv-help-link">Registrarme como voluntario</span>
            </Link>
            <Link
              className="gv-help-card gv-help-card--organization"
              to="/acceso-organizacion"
              aria-label="Acceso institucional"
            >
              <span className="gv-help-icon">
                <BuildingIcon />
              </span>
              <h3>Sumar una organización</h3>
              <p>Registrá tu organización desde la aplicación móvil. Si ya tenés cuenta, accedé a tu espacio institucional.</p>
              <span className="gv-help-link">Acceso institucional</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="gv-home-causes" aria-labelledby="gv-causes-title">
        <div className="gv-help-inner">
          <SectionHeader
            title={<span id="gv-causes-title">Elegí una causa que te inspire</span>}
            description="Explorá organizaciones según las actividades que realizan."
            action={
              !tiposActividad.length && !cargandoTipos && !errorTipos ? (
                <Link className="gv-help-link" to="/organizaciones">Ver todas las organizaciones</Link>
              ) : undefined
            }
          />
          {cargandoTipos ? (
            <div role="status" className="gv-cause-grid">
              <span className="gv-sr-only">Cargando categorías...</span>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} className="gv-cause-placeholder" aria-hidden="true" />
              ))}
            </div>
          ) : errorTipos ? (
            <ErrorState
              title="No pudimos cargar las categorías"
              description={errorTipos}
              onRetry={onRetry}
            />
          ) : tiposActividad.length === 0 ? (
            <EmptyState
              title="No hay categorías disponibles"
              description="Podés consultar el directorio completo."
            />
          ) : (
            <div className="gv-cause-grid">
              {tiposActividad.map(tipo => (
                <Link
                  key={tipo.id_tipo_actividad}
                  className="gv-cause-card"
                  to={organizationSearchUrl({ idTipoActividad: tipo.id_tipo_actividad })}
                >
                  <span className="gv-cause-icon">
                    <OpportunityCategoryCover category={tipo.nombre} />
                  </span>
                  <span>{tipo.nombre}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

import {
  oportunidadPublicaEnCurso,
  oportunidadPublicaSinCupos,
} from '../../utils/publicOpportunityAvailability.js'

export default function OportunidadPublicaBadges({ oportunidad, ahora }) {
  const enCurso = oportunidadPublicaEnCurso(oportunidad, ahora)
  const sinCupos = oportunidadPublicaSinCupos(oportunidad)

  const ilimitado = oportunidad?.cupo_ilimitado === true
  if (!enCurso && !sinCupos && !ilimitado) return null

  return (
    <div className="public-opportunity-badges">
      {enCurso && <span className="public-opportunity-badge public-opportunity-badge--active">En curso</span>}
      {ilimitado && <span className="public-opportunity-badge public-opportunity-badge--active">Cupos ilimitados</span>}
      {sinCupos && <span className="public-opportunity-badge public-opportunity-badge--full">Sin cupos</span>}
    </div>
  )
}

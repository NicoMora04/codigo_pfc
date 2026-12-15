import { CategoryIcon } from './OpportunityCategoryCover.jsx'
import { getCategoryVisual } from './categoryVisuals.js'
import './etiquetas-institucionales.css'

export function EtiquetaInstitucional({ nombre }) {
  const visual = getCategoryVisual(nombre)
  return <span className="gv-institution-tag" style={{ backgroundColor: visual.backgroundColor, color: visual.iconColor }}>
    <CategoryIcon category={nombre} />
    <span>{nombre}</span>
  </span>
}

export default function EtiquetasInstitucionales({ tipos = [] }) {
  const nombres = [...new Set((Array.isArray(tipos) ? tipos : [])
    .map(t => typeof t === 'string' ? t : t?.nombre)
    .filter(n => typeof n === 'string' && n.trim())
    .map(n => n.trim()))]
  if (!nombres.length) return null

  return <div className="gv-institution-tags" role="group" aria-label="Tipos de actividad de la organización">
    {nombres.map(nombre => <EtiquetaInstitucional key={nombre} nombre={nombre} />)}
  </div>
}

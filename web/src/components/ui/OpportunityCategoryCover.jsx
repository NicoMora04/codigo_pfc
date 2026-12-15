import { getCategoryVisual } from './categoryVisuals.js'
import './opportunity-category-cover.css'
// Geometrías SVG reutilizadas de mobile/src/components/map/mapIcons.js.
const shapes = {
  'people-outline': <><circle cx="9" cy="8" r="3"/>
    <path d="M3 20v-2a6 6 0 0 1 12 0v2"/>
    <path d="M16 5a3 3 0 0 1 0 6"/>
    <path d="M17 14a5 5 0 0 1 4 5v1"/></>,
  'book-outline': <><path d="M12 6C9 3 5 3 2 4v15
      c4-1 7 0 10 2
      c3-2 6-3 10-2V4
      c-3-1-7-1-10 2z"/>
    <path d="M12 6v15"/></>,
  'medkit-outline': <><rect x="3" y="7" width="18"
      height="14" rx="3"/>
    <path d="M8 7V5a2 2 0 0 1 2-2h4
      a2 2 0 0 1 2 2v2"/>
    <path d="M12 11v6"/>
    <path d="M9 14h6"/></>,
  'leaf-outline': <><path d="M20 3C9 3 4 8 4 15
      a5 5 0 0 0 5 5C16 20 20 12 20 3z"/>
    <path d="M3 22L15 10"/></>,
  'paw-outline': <><ellipse cx="5" cy="10" rx="2" ry="3"
      transform="rotate(-25 5 10)"/>
    <ellipse cx="10" cy="6" rx="2" ry="3"/>
    <ellipse cx="15" cy="6" rx="2" ry="3"/>
    <ellipse cx="20" cy="10" rx="2" ry="3"
      transform="rotate(25 20 10)"/>
    <path d="M12 13c-3 0-3 3-6 5
      -2 2 0 4 3 3l3-1 3 1
      c3 1 5-1 3-3-3-2-3-5-6-5z"/></>,
  'calendar-outline': <><rect x="3" y="5" width="18"
      height="16" rx="3"/>
    <path d="M7 3v4"/>
    <path d="M17 3v4"/>
    <path d="M3 10h18"/>
    <path d="M8 14h2"/>
    <path d="M14 14h2"/>
    <path d="M8 18h2"/></>,
  'basket-outline': <><path d="M3 10h18l-2 10H5z"/>
    <path d="M7 10l5-7 5 7"/>
    <path d="M9 14v3"/>
    <path d="M15 14v3"/></>,
  'grid-outline': <><rect x="3" y="3" width="7"
      height="7" rx="1.5"/>
    <rect x="14" y="3" width="7"
      height="7" rx="1.5"/>
    <rect x="3" y="14" width="7"
      height="7" rx="1.5"/>
    <rect x="14" y="14" width="7"
      height="7" rx="1.5"/></>,
}
export function CategoryIcon({ category }) {
  const visual = getCategoryVisual(category)
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" focusable="false" aria-hidden="true">{shapes[visual.icon] || shapes['grid-outline']}</svg>
}

export default function OpportunityCategoryCover({ category }) {
  const visual = getCategoryVisual(category)
  return <span className="gv-category-cover" aria-hidden="true" data-category-icon={visual.icon} style={{ backgroundColor: visual.backgroundColor, color: visual.iconColor }}>
    <CategoryIcon category={category} />
  </span>
}

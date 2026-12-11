import { MediaImage } from './PortalUI.jsx'
import OpportunityCategoryCover from './OpportunityCategoryCover.jsx'
import { opportunityImage } from '../home/opportunityImages.js'
export default function PublicOpportunityCover({ oportunidad }) {
  const image = opportunityImage(oportunidad)
  return <MediaImage src={image?.url} alt={image?.texto_alternativo || ''} className="gv-card-cover" fallback={<OpportunityCategoryCover category={oportunidad.tipo_actividad} />} />
}

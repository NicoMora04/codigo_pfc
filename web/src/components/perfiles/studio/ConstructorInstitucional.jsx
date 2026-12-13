import ConstructorStudio from './ConstructorStudio.jsx'
import DatosInstitucionalesStudio from './DatosInstitucionalesStudio.jsx'

// Única entrada diferida para el editor institucional. Mantiene el mismo árbol,
// propiedades y callbacks de F.5.5; no modifica el modelo ni la persistencia.
export default function ConstructorInstitucional({datosInstitucionales, ...props}) {
  return <ConstructorStudio {...props} institucional={<DatosInstitucionalesStudio {...datosInstitucionales} />} />
}

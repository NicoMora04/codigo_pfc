import { useId, useState } from 'react'
import { Button, SectionHeader } from '../ui/PortalUI.jsx'
import './home-how-it-works.css'

const paths = {
  heart: <path d="M20.8 8.6c0 4-8.8 9.4-8.8 9.4S3.2 12.6 3.2 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z" />,
  building: <path d="M3 21h18M5 21V7l7-4 7 4v14M10 21v-5h4v5M9 9h1m4 0h1m-6 4h1m4 0h1" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  phone: <><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></>,
  megaphone: <path d="M3 10v4h4l12 5V5L7 10H3Zm4 4 2 7h4l-2-5"/>,
  people: <><circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
}
function Icon({ name, className }) {
  return <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>
}
const journeys = [
  { key: 'voluntario', title: 'Quiero colaborar', icon: 'heart', steps: [
    ['search', 'Encontrá tu causa', 'Explorá organizaciones y oportunidades según tus intereses y ubicación.'],
    ['phone', 'Sumate desde la app', 'Creá tu cuenta desde la web o la aplicación móvil. Ingresá en la app y solicitá participar en las actividades que te interesen.'],
    ['heart', 'Hacé la diferencia', 'Participá en actividades solidarias y contribuí al bienestar de tu comunidad.'],
  ] },
  { key: 'organizacion', title: 'Soy una organización', icon: 'building', steps: [
    ['building', 'Registrá tu organización', 'Creá una cuenta institucional desde la aplicación móvil y solicitá su verificación.'],
    ['megaphone', 'Compartí tus iniciativas', 'Publicá oportunidades de voluntariado desde la app y gestioná las solicitudes de participación.'],
    ['people', 'Construí comunidad', 'Conectá con voluntarios y difundí tus actividades mediante tu perfil público.'],
  ] },
]

export default function HomeHowItWorks() {
  const [open, setOpen] = useState(null)
  const id = useId()
  return <section className="gv-home-how" aria-labelledby={`${id}-title`}>
    <div className="site-container">
      <p className="gv-how-eyebrow">Cada acción cuenta</p>
      <SectionHeader title={<span id={`${id}-title`}>¿Cómo funciona GeoVoluntario?</span>} description="Elegí tu recorrido para descubrir cómo participar." />
      <div className="gv-how-options">
        {journeys.map(journey => <button key={journey.key} type="button" id={`${id}-${journey.key}-trigger`} className="gv-how-trigger" aria-expanded={open === journey.key} aria-controls={`${id}-${journey.key}-panel`} onClick={() => setOpen(current => current === journey.key ? null : journey.key)}>
          <span className="gv-how-icon"><Icon name={journey.icon}/></span>
          <span className="gv-how-label">{journey.title}</span>
          <Icon name="chevron" className="gv-how-chevron"/>
        </button>)}
      </div>
      {journeys.map(journey => <div key={journey.key} id={`${id}-${journey.key}-panel`} role="region" aria-labelledby={`${id}-${journey.key}-trigger`} hidden={open !== journey.key} className="gv-how-panel">
        {open === journey.key && <>
          <ol className="gv-how-steps">
            {journey.steps.map(([icon, title, description], index) => <li key={title} className="gv-how-step">
              <div className="gv-how-step-top"><span className="gv-how-icon"><Icon name={icon}/></span><span className="gv-how-step-number">Paso {String(index + 1).padStart(2, '0')}</span></div>
              <h3>{title}</h3><p>{description}</p>
            </li>)}
          </ol>
          <div className="gv-how-actions">
            {journey.key === 'voluntario' ? <><Button to="/organizaciones" variant="secondary">Explorar organizaciones</Button><Button to="/registro-voluntario">Crear cuenta de voluntario</Button></> : <Button to="/acceso-organizacion" variant="secondary">Acceso institucional</Button>}
          </div>
        </>}
      </div>)}
    </div>
  </section>
}

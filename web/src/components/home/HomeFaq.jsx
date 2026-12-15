import { useId, useState } from 'react'
import { SectionHeader, CategoryChip } from '../ui/PortalUI.jsx'
import './home-faq.css'

const categories = [['all','Todas'],['general','Generales'],['vol','Voluntarios'],['org','Organizaciones']]
const questions = [
  ['general','¿Qué es GeoVoluntario?','Es una plataforma que conecta a personas interesadas en colaborar con organizaciones sociales, facilitando el descubrimiento de oportunidades de voluntariado mediante herramientas de geolocalización.'],
  ['vol','¿Qué puedo hacer como voluntario en GeoVoluntario?','Podés descubrir oportunidades de voluntariado cerca tuyo, inscribirte en actividades solidarias, realizar donaciones materiales a organizaciones y recibir recomendaciones según tus intereses.'],
  ['org','¿Qué beneficios ofrece GeoVoluntario a mi organización?','GeoVoluntario permite dar visibilidad a tu organización, publicar oportunidades de voluntariado, gestionar inscripciones y participantes, recibir ofrecimientos de donaciones materiales y contar con un perfil público para difundir tus actividades.'],
  ['vol','¿Cómo puedo participar como voluntario?','Creá tu cuenta desde el portal o la aplicación móvil. Completá tu perfil e ingresá en la app para buscar oportunidades y solicitar participar.'],
  ['general','¿Necesito descargar la aplicación para participar?','Podés explorar organizaciones y oportunidades desde el portal web. Para gestionar tus inscripciones y participar en las actividades, necesitás utilizar la aplicación móvil.'],
  ['org','¿Cómo registro mi organización?','Registrá una cuenta institucional desde la aplicación móvil y solicitá la verificación de tu organización.'],
  ['org','¿Cómo se verifican las organizaciones?','Las organizaciones solicitan su verificación y un administrador evalúa la información institucional antes de habilitar las funcionalidades correspondientes.'],
  ['vol','¿Puedo elegir las actividades en las que quiero colaborar?','Sí. Podés explorar las oportunidades según tus intereses, categorías y ubicación, y solicitar participar en aquellas que te interesen.'],
  ['vol','¿Mi inscripción se acepta automáticamente?','No necesariamente. La organización responsable gestiona las solicitudes de participación. Podés consultar su estado desde la aplicación.'],
  ['general','¿Es obligatorio compartir mi ubicación?','No. La autorización de ubicación en el portal es opcional. Podés explorar las organizaciones y oportunidades sin compartirla.'],
  ['org','¿Mi organización puede tener una página pública?','Sí. Las organizaciones habilitadas pueden configurar una página pública para presentar su identidad, actividades e información institucional.'],
  ['general','¿La aplicación está disponible para iPhone?','GeoVoluntario está disponible para dispositivos Android. Por el momento, la aplicación no está disponible para iOS.'],
].map(([category,question,answer],index)=>({id:index+1,category,question,answer}))

function FaqContent({id}) {
  const [category,setCategory] = useState('all')
  const [expanded,setExpanded] = useState(null)
  return <>
    <div className="gv-faq-filters" role="group" aria-label="Categorías de preguntas frecuentes">
      {categories.map(([key,label])=><CategoryChip key={key} selected={category===key} onClick={()=>{setCategory(key);setExpanded(null)}}>{label}</CategoryChip>)}
    </div>
    <div className="gv-faq-list">
      {questions.filter(q=>category==='all'||q.category===category).map(q=><div className="gv-faq-item" key={q.id}>
        <h3><button type="button" id={`${id}-question-${q.id}`} aria-expanded={expanded===q.id} aria-controls={`${id}-answer-${q.id}`} onClick={()=>setExpanded(current=>current===q.id?null:q.id)}>{q.question}<span aria-hidden="true">{expanded===q.id?'−':'+'}</span></button></h3>
        <div id={`${id}-answer-${q.id}`} hidden={expanded!==q.id} className="gv-faq-answer" aria-labelledby={`${id}-question-${q.id}`}>{expanded===q.id&&<p>{q.answer}</p>}</div>
      </div>)}
    </div>
  </>
}
export default function HomeFaq({ openFromLink = false } = {}){
  const [open, setOpen] = useState(openFromLink)
  const [previousOpenFromLink, setPreviousOpenFromLink] = useState(openFromLink)
  const id = useId()

  if (previousOpenFromLink !== openFromLink) {
    setPreviousOpenFromLink(openFromLink)
    if (openFromLink) setOpen(true)
  }

  return <section id="gv-home-faq" className="gv-home-faq" aria-labelledby={`${id}-title`}><div className="site-container">
    <p className="gv-faq-eyebrow">Estamos para ayudarte</p>
    <SectionHeader title={<span id={`${id}-title`}>Preguntas frecuentes</span>} description="Encontrá respuestas a las consultas más comunes sobre GeoVoluntario."/>
    <button type="button" id={`${id}-toggle`} className="gv-faq-trigger" aria-expanded={open} aria-controls={`${id}-panel`} onClick={()=>setOpen(v=>!v)}>
      <span className="gv-faq-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11a9 9 0 0 1-9 9 9 9 0 0 1-4-.9L3 21l1.9-5A9 9 0 1 1 21 11Z"/><path d="M9.5 8.5a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2.5m0 3h.01"/></svg></span>
      <span className="gv-faq-label">{open?'Ocultar preguntas frecuentes':'Ver preguntas frecuentes'}</span><svg className="gv-faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-toggle`} hidden={!open} className="gv-faq-panel">{open&&<FaqContent id={id}/>}</div>
  </div></section>
}

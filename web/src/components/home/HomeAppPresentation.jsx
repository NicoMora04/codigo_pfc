import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { SectionHeader } from '../ui/PortalUI.jsx'
import { appDownloadConfig } from '../../utils/appDownload.js'
import './home-app-presentation.css'

const benefits = [
  ['pin','Oportunidades cerca tuyo.'], ['heart','Participá en causas solidarias.'],
  ['calendar','Gestioná tus inscripciones.'], ['bell','Recibí novedades de tus actividades.'],
]
const paths = {
  phone: 'M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3ZM9 5h6M10 19h4',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  heart: 'M12 21 3 12C-3 4 8 0 12 7c4-7 15-3 9 5Z',
  calendar: 'M3 5h18v16H3ZM7 2v6M17 2v6M3 10h18m-14 6 3 3 6-6',
  bell: 'M4 17h16l-3-5V8a5 5 0 0 0-10 0v4ZM10 20a2 2 0 0 0 4 0',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
}
function Icon({name}) { return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg> }
function Phone() {
  const [real,setReal] = useState(true)
  return <figure className="gv-app-device-area"><div className="gv-app-halo" aria-hidden="true"/><div className="gv-app-ring" aria-hidden="true"/><div className="gv-app-ring gv-app-ring-outer" aria-hidden="true"/>
    <div className="gv-app-phone-enter"><div className="gv-app-phone"><img width={real?720:260} height={real?1440:520} src={real?'/images/geovoluntario-app-real.webp':'/images/geovoluntario-app-preview.svg'} alt={real?'Captura de la aplicación GeoVoluntario':'Ilustración de la interfaz móvil de GeoVoluntario'} onError={real?()=>setReal(false):undefined}/></div></div>
    <figcaption>{real?'Vista de la aplicación':'Vista ilustrativa de la aplicación'}</figcaption>
  </figure>
}
export default function HomeAppPresentation({ config = appDownloadConfig(import.meta.env), openFromLink = false }) {
  const [open, setOpen] = useState(openFromLink)
  const [mounted, setMounted] = useState(openFromLink)
  const [previousOpenFromLink, setPreviousOpenFromLink] = useState(openFromLink)

  // Una entrada nueva por enlace abre el panel sin impedir que el usuario lo cierre.
  if (previousOpenFromLink !== openFromLink) {
    setPreviousOpenFromLink(openFromLink)
    if (openFromLink) {
      setMounted(true)
      setOpen(true)
    }
  }

  useEffect(() => {
    if (open || !mounted) return

    const timer = setTimeout(() => setMounted(false), 360)
    return () => clearTimeout(timer)
  }, [open, mounted])

  function toggle() {
    if (open) {
      setOpen(false)
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setMounted(false)
      }
    } else {
      setMounted(true)
      setOpen(true)
    }
  }
  return <section id="gv-home-app" className="gv-home-app" aria-labelledby="gv-home-app-title"><div className="site-container">
    <p className="gv-home-app-eyebrow">Llevá la solidaridad con vos</p>
    <SectionHeader title={<span id="gv-home-app-title">GeoVoluntario en tu celular</span>} description="Descubrí cómo participar en actividades solidarias desde nuestra aplicación móvil."/>
    <button type="button" id="gv-home-app-toggle" className="gv-app-trigger" aria-expanded={open} aria-controls="gv-home-app-panel" onClick={toggle}>
      <span className="gv-app-trigger-icon"><Icon name="phone"/></span><span className="gv-app-trigger-label">{open?'Ocultar información de la aplicación':'Conocé nuestra aplicación móvil'}</span><svg className="gv-app-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div id="gv-home-app-panel" role="region" aria-labelledby="gv-home-app-toggle" hidden={!mounted} inert={!open} className={open?'gv-app-fold is-open':'gv-app-fold is-closing'}>
      {mounted&&<div className="gv-app-inner"><div className="gv-app-banner"><div className="gv-app-copy">
        <img className="gv-app-brand" src="/geovoluntario-logo.svg" alt="" width="44" height="44"/><span className="gv-app-brand-name">GeoVoluntario</span>
        <h3>Pequeñas acciones, grandes cambios.</h3><p>Conectá con organizaciones y encontrá nuevas formas de colaborar.</p>
        <ul className="gv-app-benefits">{benefits.map(([icon,label],index)=><li key={icon} style={{'--i':index}}><Icon name={icon}/>{label}</li>)}</ul>
        {config.downloadUrl?<div className="gv-app-download"><a className="gv-app-download-link" href={config.downloadUrl}><Icon name="download"/> Descargar para Android</a><p>Aplicación móvil · Android</p>{config.pageUrl&&<div className="gv-app-qr"><QRCodeSVG value={config.pageUrl} size={100} marginSize={4} fgColor="#164c40" title="Código QR de la página pública de descarga"/><span>Escaneá para abrir la página de descarga en tu celular.</span></div>}</div>:<div className="gv-app-download"><strong>Próximamente para Android</strong><p>Descarga disponible cuando se publique la versión definitiva.</p></div>}
      </div><Phone/></div></div>}
    </div>
  </div></section>
}

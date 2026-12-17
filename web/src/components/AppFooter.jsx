import { Link } from 'react-router-dom'
import {LegalLinks} from './legal/LegalConsent.jsx'
import { QRCodeSVG } from 'qrcode.react'
import BrandLogo from './branding/BrandLogo.jsx'
import { appDownloadConfig } from '../utils/appDownload.js'
const { downloadUrl: appDownloadUrl, pageUrl } = appDownloadConfig(import.meta.env)

export default function AppFooter() {
  return <footer className="site-footer">
    <div className="site-container footer-grid">
      <div className="footer-brand">
        <Link to="/" className="gv-footer-brand"><span className="gv-footer-logo"><BrandLogo size={42} decorative /></span><h2>GeoVoluntario</h2></Link>
        <p>Pequeñas acciones, grandes cambios.</p>
        <p>Conectamos personas con organizaciones y oportunidades de participación.</p>
      </div>
      <div className="footer-column"><h3>Explorar</h3><Link to="/">Inicio</Link><Link to="/organizaciones">Organizaciones</Link><Link to="/registro-voluntario">Ser voluntario</Link></div>
      <div className="footer-column"><h3>Organizaciones</h3><Link to="/acceso-organizacion">Acceso institucional</Link><span>Consulta pública de organizaciones</span></div>
      <div className="footer-column" id="gv-app-download"><h3>Aplicación Android</h3>
        {appDownloadUrl ? <><a href={appDownloadUrl} target="_blank" rel="noopener noreferrer">Descargar la app</a>{pageUrl && <><span>Escaneá el código QR desde tu celular.</span><div className="footer-qr"><QRCodeSVG value={pageUrl} size={110} bgColor="#ffffff" fgColor="#164C40" level="M" marginSize={4}/></div></>}</> : <span>Descarga próximamente disponible</span>}
      </div>
    </div>
    <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} GeoVoluntario. Todos los derechos reservados.</span><LegalLinks/></div>
  </footer>
}

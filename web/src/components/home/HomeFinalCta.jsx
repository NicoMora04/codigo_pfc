import { Link } from 'react-router-dom'
import './home-faq.css'
export default function HomeFinalCta(){
  return <section className="gv-home-final" aria-labelledby="gv-final-cta-title"><div className="site-container"><div className="gv-final-banner">
    <svg className="gv-final-symbol" viewBox="0 0 80 80" width="68" height="68" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#ffffff12"/><circle cx="40" cy="40" r="29" fill="#ffffff12"/><path d="M40 58 22 40c-14-14 6-29 18-14 12-15 32 0 18 14Z" stroke="#a8d5c5" fill="none" strokeWidth="2.5" strokeLinejoin="round"/><path d="M11 21v8m-4-4h8m51 25v8m-4-4h8" stroke="#f4b942" strokeWidth="2" strokeLinecap="round"/></svg>
    <h2 id="gv-final-cta-title">El cambio comienza con vos.</h2>
    <p>Cada persona puede hacer la diferencia. Encontrá tu manera de colaborar y formá parte de una comunidad solidaria.</p>
    <div className="gv-final-actions"><Link className="gv-final-primary" to="/registro-voluntario">Quiero ser voluntario</Link><Link className="gv-final-secondary" to="/acceso-organizacion">Soy una organización</Link></div>
  </div></div></section>
}

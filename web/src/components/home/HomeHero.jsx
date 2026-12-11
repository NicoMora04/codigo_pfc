import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/PortalUI.jsx'
import { organizationSearchUrl } from './homeSearch.js'
import './home-hero.css'

export default function HomeHero({ tiposActividad = [], cargandoTipos = false, errorTipos = '' }) {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [idTipoActividad, setIdTipoActividad] = useState('')
  function submit(event) {
    event.preventDefault()
    navigate(organizationSearchUrl({ nombre, ubicacion, idTipoActividad }))
  }
  return (
    <section className="gv-home-hero" aria-labelledby="gv-home-title">
      <div className="gv-hero-inner">
        <div className="gv-hero-editorial">
          <div className="gv-hero-copy">
            <span className="gv-hero-eyebrow">Pequeñas acciones, grandes cambios</span>
            <h1 id="gv-home-title">El cambio comienza <em>cerca tuyo.</em></h1>
            <p>Conectá con organizaciones solidarias y descubrí distintas maneras de transformar tu comunidad.</p>
          </div>
          <figure className="gv-hero-photo">
            <img src="/images/hero-voluntariado.webp" alt="Personas voluntarias clasificando ropa y donaciones en comunidad" fetchPriority="high" width="1289" height="860" />
          </figure>
        </div>
        <form className="gv-hero-search" role="search" aria-label="Buscar organizaciones" onSubmit={submit}>
          <div className="gv-hero-field">
            <label htmlFor="homeSearch">¿Cómo querés ayudar?</label>
            <input id="homeSearch" type="search" placeholder="Nombre de organización" value={nombre} onChange={e => setNombre(e.target.value)} />
          </div>
          <div className="gv-hero-field">
            <label htmlFor="homeActivity">Causa o actividad</label>
            <select id="homeActivity" value={idTipoActividad} onChange={e => setIdTipoActividad(e.target.value)} disabled={cargandoTipos || !!errorTipos}>
              <option value="">{cargandoTipos ? 'Cargando categorías…' : errorTipos ? 'Categorías no disponibles' : 'Todas las actividades'}</option>
              {tiposActividad.map(tipo => <option key={tipo.id_tipo_actividad} value={tipo.id_tipo_actividad}>{tipo.nombre}</option>)}
            </select>
          </div>
          <div className="gv-hero-field">
            <label htmlFor="homeLocation">¿Dónde?</label>
            <input id="homeLocation" type="search" placeholder="Ciudad o localidad" value={ubicacion} onChange={e => setUbicacion(e.target.value)} />
          </div>
          <Button type="submit" className="gv-hero-submit">Explorar organizaciones <span aria-hidden="true">→</span></Button>
        </form>
        <p className="gv-hero-trust">Organizaciones verificadas <span aria-hidden="true">·</span> Consulta pública sin registrarte</p>
      </div>
    </section>
  )
}

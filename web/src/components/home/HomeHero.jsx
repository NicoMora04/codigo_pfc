import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/PortalUI.jsx'
import { organizationSearchUrl } from './homeSearch.js'
import './home-hero.css'
import HomeActivityPicker from './HomeActivityPicker.jsx'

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
            <img src="/images/hero-voluntariado-costanera.webp" alt="Personas voluntarias preparando donaciones de alimentos junto al río" fetchPriority="high" width="1536" height="1024" />
          </figure>
        </div>
        <form className="gv-hero-search" role="search" aria-label="Buscar organizaciones" onSubmit={submit}>
          <div className="gv-hero-field">
            <label htmlFor="homeSearch">Organización</label>
            <input id="homeSearch" type="search" placeholder="Buscar por nombre" value={nombre} onChange={e => setNombre(e.target.value)} />
          </div>
          <div className="gv-hero-field">
            <label id="homeActivityLabel" htmlFor="homeActivity">Causa o actividad</label>
            <HomeActivityPicker value={idTipoActividad} onChange={setIdTipoActividad} types={tiposActividad} loading={cargandoTipos} error={errorTipos}/>
          
          </div>
          <div className="gv-hero-field">
            <label htmlFor="homeLocation">Ubicación</label>
            <input id="homeLocation" type="search" placeholder="Ciudad o localidad" value={ubicacion} onChange={e => setUbicacion(e.target.value)} />
          </div>
          <Button type="submit" className="gv-hero-submit">Explorar organizaciones</Button>
        </form>
        <p className="gv-hero-trust">Organizaciones verificadas <span aria-hidden="true">·</span> Consulta pública sin registrarte</p>
      </div>
    </section>
  )
}

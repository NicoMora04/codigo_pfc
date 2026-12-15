import { useState } from 'react'
import { catalogo } from '../modular/modelo.js'
import RenderizadorModular from '../modular/RenderizadorModular.jsx'
import { fotos, documentoMuestra } from './datosMuestrasStudio.js'

const descripciones = {
  comunidad: 'Conectá con las personas y compartí tus actividades.',
  impacto: 'Destacá tus proyectos, actividades y resultados.',
  institucional: 'Presentá la identidad y trayectoria de tu organización.',
  libre: 'Construí tu página desde cero.',
}

const titulosMuestra = {
  comunidad: 'Juntos podemos',
  impacto: 'Acciones que transforman',
  institucional: 'Compromiso social',
}

export function PlantillasStudio({
  actual,
  onElegir,
  urls,
  trasladarInicial = true,
  hayContenido = true,
  demo = false,
}) {
  const [ejemplo, setEjemplo] = useState(null)
  const [doc, setDoc] = useState(null)
  const [trasladar, setTrasladar] = useState(trasladarInicial && hayContenido)

  function aplicar(id) {
    onElegir(id, trasladar)
  }

  function abrirEjemplo(id) {
    setEjemplo(id)
    setDoc(documentoMuestra(id))
  }

  return (
    <>
      {hayContenido && (
        <label className="gvs-transfer">
          <input
            type="checkbox"
            checked={trasladar}
            onChange={event => setTrasladar(event.target.checked)}
          />
          <span>
            <strong>Conservar mi contenido al cambiar de diseño</strong>
            <small>
              Mantené tus textos, imágenes y secciones. Se adaptarán al nuevo diseño y sus colores.
            </small>
          </span>
        </label>
      )}

      {!trasladar && (
        <p className="gvs-design-note">
          {demo
            ? 'Podés explorar un diseño con contenido de ejemplo.'
            : hayContenido
              ? 'Si elegís otro diseño sin conservar tu contenido, se reemplazarán las secciones actuales.'
              : 'Empezá con un diseño listo para completar con tus propios datos.'}
        </p>
      )}

      {ejemplo && doc ? (
        <section className="gvs-example">
          <div className="gvs-example-header">
            <button type="button" className="gvs-button" onClick={() => setEjemplo(null)}>
              Volver a diseños
            </button>
            <strong>{catalogo.plantillas[ejemplo].nombre} · Ejemplo</strong>
            <button type="button" className="gvs-button gvs-primary" onClick={() => aplicar(ejemplo)}>
              Aplicar {catalogo.plantillas[ejemplo].nombre} a mi página
            </button>
          </div>
          <p className="gvs-example-note">Este ejemplo no modifica tu página hasta que elijas aplicarlo.</p>
          <div inert>
            <RenderizadorModular
              documento={doc}
              modo="preview"
              datos={{ demo: true }}
              resolverImagen={id => urls[id]}
            />
          </div>
        </section>
      ) : (
        <div className="gvs-template-cards">
          {Object.entries(catalogo.plantillas).map(([id, plantilla]) => (
            <article key={id} className="gvs-design-card" data-active={actual === id}>
              <div className={`gvs-design-preview gvs-design-${id}`} aria-hidden="true">
                {id !== 'libre' ? (
                  <>
                    <div className="gvs-design-hero">
                      <span>{titulosMuestra[id]}</span>
                      <img alt="" src={fotos[id === 'impacto' ? 'nature' : 'hero']} />
                    </div>
                    <div className="gvs-design-sub"><i /><i /><i /></div>
                  </>
                ) : (
                  <span>＋ Lienzo vacío</span>
                )}
              </div>
              <div className="gvs-design-info">
                <h3>
                  {plantilla.nombre}
                  {actual === id && <small className="gvs-current-design">Actual</small>}
                </h3>
                <p>{descripciones[id] || plantilla.descripcion}</p>
                <div className="gvs-design-actions">
                  <button type="button" className="gvs-button gvs-primary" onClick={() => aplicar(id)}>
                    Usar {plantilla.nombre}
                  </button>
                  {id !== 'libre' && (
                    <button type="button" className="gvs-button" onClick={() => abrirEjemplo(id)}>
                      Ver ejemplo de {plantilla.nombre}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

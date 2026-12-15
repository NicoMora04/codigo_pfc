import { useState } from 'react'
import EncuadreStudio from './EncuadreStudio.jsx'

export default function DialogoFotoStudio({ modalRef, url, idActual, inicial, proporcion, avanzado, imagenes, resolverImagen, elegir, cargar, aplicar, quitar, cerrar }) {
  const [mostrarGaleria, setMostrarGaleria] = useState(!url)
  return (
    <div className="gvs-modal-backdrop">
      <section role="dialog" aria-modal="true" aria-label="Elegir fotografía" className="gvs-modal gvs-photo-dialog" ref={modalRef}>
        <header className="gvs-photo-heading">
          <h2>{url ? 'Editar fotografía' : 'Elegir fotografía'}</h2>
          <button type="button" className="gvs-button" aria-label="Cancelar" onClick={cerrar}>×</button>
        </header>
        <div className="gvs-photo-sources">
          {url && <button type="button" className="gvs-button" aria-pressed={!mostrarGaleria} onClick={() => setMostrarGaleria(false)}>Encuadre</button>}
          <button type="button" className="gvs-button" aria-pressed={mostrarGaleria} onClick={() => setMostrarGaleria(true)}>Mis imágenes ({imagenes.length})</button>
          <button type="button" className="gvs-button gvs-primary" onClick={cargar}>Cargar nueva fotografía</button>
        </div>
        {idActual && quitar && (
          <button type="button" className="gvs-button gvs-photo-remove" onClick={quitar}>
            Quitar imagen
          </button>
        )}
        {url && <div hidden={mostrarGaleria}>
          <EncuadreStudio url={url} inicial={inicial} proporcion={proporcion} avanzado={avanzado} aplicar={aplicar} />
        </div>}
        {mostrarGaleria && <section aria-label="Imágenes guardadas">
          <p className="gvs-hint">Elegí una imagen que ya cargaste. No es necesario volver a subirla.</p>
          <div className="gvs-foto-grid">
            {imagenes.map((im, i) => (
              <button type="button" key={im.id_recurso} className="gvs-button gvs-foto-opcion" aria-current={im.id_recurso === idActual ? 'true' : undefined} onClick={() => elegir(im.id_recurso)}>
                {resolverImagen(im.id_recurso) && <img src={resolverImagen(im.id_recurso)} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }} />}
                <span>{im.texto_alternativo || `Imagen ${i + 1}`}{im.visible ? '' : ' (habilitar al elegir)'}</span>
              </button>
            ))}
          </div>
          {!imagenes.length && <p>Todavía no hay imágenes guardadas.</p>}
        </section>}
      </section>
    </div>
  )
}

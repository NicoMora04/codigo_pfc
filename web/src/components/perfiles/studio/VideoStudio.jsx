import { useRef, useState } from 'react'
import { videoEmbed } from '../modular/videoEmbed.js'

export default function VideoStudio({ modalRef, bloque, documento, resolverImagen, elegir, subir, quitar, cerrar }) {
  const videos = documento.imagenes.filter(i => i.tipo === 'VIDEO')
  const contenido = bloque.contenido
  const [fuente, setFuente] = useState(contenido.archivo ? 'actual' : contenido.url ? 'enlace' : 'biblioteca')
  const [enlace, setEnlace] = useState(contenido.url || '')
  const archivo = useRef(null)
  const actual = contenido.archivo && resolverImagen(contenido.archivo)
  const embed = videoEmbed(enlace.trim())
  const tieneVideo = Boolean(contenido.archivo || contenido.url)

  return (
    <div className="gvs-modal-backdrop">
      <section role="dialog" aria-modal="true" aria-label="Editar video" className="gvs-modal gvs-photo-dialog gvs-video-dialog" ref={modalRef}>
        <header className="gvs-photo-heading">
          <h2>{tieneVideo ? 'Editar video' : 'Elegir video'}</h2>
          <button type="button" className="gvs-button" aria-label="Cerrar editor de video" onClick={cerrar}>×</button>
        </header>
        <div className="gvs-photo-sources">
          {contenido.archivo && <button type="button" className="gvs-button" aria-pressed={fuente === 'actual'} onClick={() => setFuente('actual')}>Video actual</button>}
          <button type="button" className="gvs-button" aria-pressed={fuente === 'biblioteca'} onClick={() => setFuente('biblioteca')}>Mis videos ({videos.length})</button>
          <button type="button" className="gvs-button" aria-pressed={fuente === 'enlace'} onClick={() => setFuente('enlace')}>YouTube o Vimeo</button>
          <button type="button" className="gvs-button gvs-primary" onClick={() => archivo.current?.click()}>Cargar video desde la computadora</button>
          <input ref={archivo} type="file" accept="video/mp4,.mp4" hidden aria-label="Cargar video desde la computadora" onChange={e => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void subir(file)
          }} />
        </div>
        {fuente === 'actual' && (actual ? <video className="gvs-video-thumb" src={actual} controls playsInline preload="metadata" /> : <p>El video guardado todavía no está disponible para previsualizar.</p>)}
        {fuente === 'biblioteca' && <section aria-label="Videos guardados">
          <p className="gvs-hint">Elegí un video que ya cargaste, sin subirlo nuevamente.</p>
          <div className="gvs-foto-grid gvs-video-grid">
            {videos.map((v, i) => <button type="button" key={v.id_recurso} className="gvs-button gvs-foto-opcion" aria-current={v.id_recurso === contenido.archivo ? 'true' : undefined} onClick={() => elegir(v.id_recurso)}>
              {resolverImagen(v.id_recurso) && <video src={resolverImagen(v.id_recurso)} muted preload="metadata" playsInline aria-hidden="true" />}
              <span>{v.texto_alternativo || `Video ${i + 1}`}</span>
            </button>)}
          </div>
          {!videos.length && <p>Todavía no hay videos guardados.</p>}
        </section>}
        {fuente === 'enlace' && <div>
          <label className="gvs-field">Enlace de YouTube o Vimeo
            <input type="url" value={enlace} maxLength={2048} aria-invalid={!!enlace && !embed} onChange={e => setEnlace(e.target.value)} placeholder="https://…" />
          </label>
          {enlace && !embed && <p role="alert">Ingresá un enlace HTTPS válido de YouTube o Vimeo.</p>}
          <button type="button" className="gvs-button gvs-primary" disabled={!embed} onClick={() => elegir(null, enlace.trim())}>Aplicar enlace</button>
          <p className="gvs-hint">El reproductor se carga sin reproducción automática.</p>
        </div>}
        <small className="gvs-hint">MP4 (H.264/AAC), hasta 25 MB y 3 minutos. Máximo 5 archivos por perfil.</small>
        {tieneVideo && <button type="button" className="gvs-button gvs-photo-remove" onClick={quitar}>Quitar video</button>}
      </section>
    </div>
  )
}

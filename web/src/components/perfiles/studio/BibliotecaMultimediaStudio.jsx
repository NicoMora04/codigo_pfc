import { useState } from 'react'
import { usosBiblioteca } from './asignarRecursoBiblioteca.js'
import { activarRecursos, referenciaVisible, recursoEnUso } from './edicionStudio.js'

function MiniaturaBiblioteca({ url, imagen, reintentar, demo }) {
  const [fallida, setFallida] = useState(null)
  if (url && fallida !== url) {
    if (imagen.tipo === 'VIDEO') return <video className="gvs-thumb" src={url} controls preload="metadata" onError={() => setFallida(url)} />
    return <img className="gvs-thumb" src={url} alt={imagen.texto_alternativo || ''} onError={() => setFallida(url)} />
  }
  return <div className="gvs-media-aviso">
    <p>{url ? (imagen.tipo === 'VIDEO' ? 'No se pudo visualizar este video.' : 'No se pudo visualizar esta imagen.') : 'Miniatura pendiente o no disponible.'}</p>
    {!demo && <button type="button" className="gvs-button" onClick={reintentar}>{imagen.tipo === 'VIDEO' ? 'Reintentar video' : 'Reintentar imagen'}</button>}
  </div>
}

function descripcionUso(documento, imagen) {
  if (!imagen.visible) return 'Oculta · no se publica'
  if (imagen.tipo === 'VIDEO') return recursoEnUso(documento, imagen.id_recurso) ? 'Referenciado en una sección de video' : 'Sin asignación a una sección'
  const u = usosBiblioteca(documento, imagen.id_recurso)
  return [
    u.logo ? 'Logo' : null,
    u.portada ? 'Portada principal' : null,
    u.galerias ? `Galería (${u.galerias})` : null,
    recursoEnUso(documento, imagen.id_recurso) && !u.portada && !u.galerias ? 'Referenciada en otro bloque' : null,
  ].filter(Boolean).join(' · ') || 'Sin asignación a logo, portada o galería'
}

export default function BibliotecaMultimediaStudio({ editor, resolverImagen, demo, confirmar }) {
  const documento = editor.doc
  const [alt, setAlt] = useState('')
  return <>
    <h3>Biblioteca multimedia</h3>
    <p className="gvs-hint">Agregá imágenes una sola vez y reutilizalas desde cualquier sección que admita fotografías. JPEG o PNG · hasta 5 MB.</p>
    <label className="gvs-field">Texto alternativo
      <input maxLength={255} value={alt} onChange={e => setAlt(e.target.value)} />
    </label>
    <label className="gvs-field">Agregar imagen
      <input type="file" accept="image/jpeg,image/png" onChange={async e => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (f && await editor.subir(f, alt)) setAlt('')
      }} />
    </label>
    {documento.imagenes.map((im, i) => <div className="gvs-item" key={im.id_recurso}>
      <MiniaturaBiblioteca url={resolverImagen(im.id_recurso)} imagen={im} demo={demo}
        reintentar={() => editor.recargarImagen(im.id_recurso)} />
      <strong>{im.texto_alternativo || `${im.tipo === 'VIDEO' ? 'Video' : 'Imagen'} ${i + 1}`}</strong>
      <p className="gvs-hint">{descripcionUso(documento, im)}</p>
      <label className="gvs-field">Texto alternativo
        <input maxLength={255} value={im.texto_alternativo ?? ''}
          onChange={e => editor.edit(n => { n.imagenes[i].texto_alternativo = e.target.value })} />
      </label>
      {!im.visible && <div className="gvs-media-aviso">
        <p>{referenciaVisible(documento, im.id_recurso)
          ? 'Una sección visible usa esta imagen oculta. Quitala de la sección o habilitala para poder publicar.'
          : 'Imagen oculta de un borrador anterior.'}</p>
        <button type="button" className="gvs-button" onClick={() => editor.edit(n => activarRecursos(n, [im.id_recurso]))}>Hacer disponible</button>
      </div>}
      <button type="button" className="gvs-button gvs-danger"
        disabled={recursoEnUso(documento, im.id_recurso) || (im.tipo === 'LOGO' && im.visible)}
        onClick={() => confirmar({
          titulo: im.tipo === 'VIDEO' ? 'Quitar video del borrador' : 'Quitar imagen del borrador',
          texto: im.tipo === 'VIDEO' ? 'El video no debe estar asociado a ningún bloque. Se conservarán las versiones publicadas anteriores.' : 'La imagen no debe estar asociada a ningún bloque. Se conservarán las versiones publicadas anteriores.',
          accion: () => editor.edit(n => n.imagenes.splice(i, 1)),
        })}>Quitar recurso</button>
    </div>)}
  </>
}

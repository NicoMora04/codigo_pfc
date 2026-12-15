import PistaColeccion from './PistaColeccion.jsx'
import { disenoBloque } from './disenos.js'
import { textoFormato } from './textoFormato.jsx'
import { EditarTarjetaBasica } from './TextoBasico.jsx'
import GaleriaFotos from './GaleriaFotos.jsx'
import { videoEmbed } from './videoEmbed.js'

export function Imagen({b,ctx,titulo,Foto}) {
  const c=b.contenido
  return <><h2>{titulo}</h2><figure className={`mp-figure mp-ratio-${c.proporcion||'original'}`}><Foto id={c.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'imagen'}}/>{(c.pie||ctx.edicionBasica)&&<figcaption>{textoFormato(b,'contenido.pie',c.pie,ctx.edicionBasica)}</figcaption>}</figure></>
}
export function ImagenTexto({b,ctx,titulo,Foto}) {
  const c=b.contenido
  return <div className={`mp-media-editorial mp-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><div><span className="mp-editorial-rule" aria-hidden="true"/><h2>{titulo}</h2><p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p></div><Foto id={c.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'imagen'}}/></div>
}
export function Galeria(props) {
  return <GaleriaFotos {...props} />
}
export function Video({ b, ctx, titulo, Enlace }) {
  const c = b.contenido
  const recurso = ctx.documento.imagenes.find(i => i.id_recurso === c.archivo && i.tipo === 'VIDEO' && i.visible)
  const ruta = recurso && /^[0-9a-f-]{36}$/i.test(recurso.id_recurso) ? `/api/public/perfiles/recursos/${recurso.id_recurso}` : null
  const url = ruta && (ctx.modo === 'publico' ? ruta : ctx.resolverImagen?.(recurso.id_recurso))
  const archivo = url && (url === ruta || url.startsWith('blob:')) ? url : null
  const embed = !c.archivo && videoEmbed(c.url)
  const edicion = ctx.modo === 'edicion'
  const editor = ctx.edicionBasica
  return (
    <div className={`mp-video-layout mp-video-layout-${disenoBloque(b, ctx.documento.plantilla.codigo)}`}>
      <div className="mp-video-copy">
        <h2>{textoFormato(b, 'titulo', titulo, editor)}</h2>
        {(c.texto || editor) && <p>{textoFormato(b, 'contenido.texto', c.texto, editor)}</p>}
      </div>
      {!embed && !archivo && edicion && (
        <div className="mp-composition-empty">
          {c.archivo ? 'Recuperando el video del borrador…' : 'Agregá un video desde tu computadora o un enlace de YouTube o Vimeo.'}
          {editor?.editarVideo && <button type="button" className="mp-add-photo" onClick={e => { e.stopPropagation(); editor.editarVideo(b.id) }}>Editar video</button>}
        </div>
      )}
      {archivo && <div className="mp-video-panel mp-video-loaded">
        <video key={archivo} src={archivo} controls playsInline preload={edicion ? 'auto' : 'metadata'} aria-label={typeof titulo === 'string' && titulo.trim() ? titulo : 'Video institucional'}
          onClick={e => e.stopPropagation()} />
      </div>}
      {embed && (
        <div className="mp-video-panel mp-video-loaded">
          <iframe key={embed} title={typeof titulo === 'string' && titulo.trim() ? titulo : 'Video'}
            src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation" />
          <Enlace url={c.url}>Ver video en su plataforma</Enlace>
        </div>
      )}
      {edicion && (archivo || embed) && editor?.editarVideo && (
        <button type="button" className="mp-media-remove" disabled={editor.ocupado}
          onClick={e => { e.stopPropagation(); editor.editarVideo(b.id) }}>
          Editar video
        </button>
      )}
    </div>
  )
}
export function Noticias({b,ctx,titulo,Foto,Enlace}) {
  return <><h2>{titulo}</h2><PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-news mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=><article className="mp-news-card" key={i}><Foto id={x.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'item',indice:i}}/><div>{(x.fecha||ctx.edicionBasica)&&<small className="mp-news-date">{textoFormato(b,`contenido.items.${i}.fecha`,x.fecha,ctx.edicionBasica)}</small>}<h3>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo,ctx.edicionBasica)}</h3><p>{textoFormato(b,`contenido.items.${i}.texto`,x.texto,ctx.edicionBasica)}</p><Enlace url={x.enlace}>Leer más</Enlace></div><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></article>)}</PistaColeccion></>
}
export function Testimonios({b,ctx,titulo,Foto}) {
  return <><h2>{titulo}</h2><PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-quotes mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=><figure className="mp-quote" key={i}><span aria-hidden="true" className="mp-quote-mark">“</span><blockquote>{textoFormato(b,`contenido.items.${i}.texto`,x.texto,ctx.edicionBasica)}</blockquote><figcaption><Foto id={x.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'item',indice:i}}/><div><strong>{textoFormato(b,`contenido.items.${i}.nombre`,x.nombre,ctx.edicionBasica)}</strong>{(x.cargo||ctx.edicionBasica)&&<small>{textoFormato(b,`contenido.items.${i}.cargo`,x.cargo,ctx.edicionBasica)}</small>}</div></figcaption><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></figure>)}</PistaColeccion></>
}
export function Preguntas({b,ctx,titulo}) {
  return <><h2>{titulo}</h2><div className={`mp-faq mp-faq-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=>(ctx.modo==='edicion'||disenoBloque(b,ctx.documento.plantilla.codigo)==='vertical')?<div className="mp-faq-static" key={i}><strong>{textoFormato(b,`contenido.items.${i}.pregunta`,x.pregunta,ctx.edicionBasica)}</strong><p>{textoFormato(b,`contenido.items.${i}.respuesta`,x.respuesta,ctx.edicionBasica)}</p><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></div>:<details key={i}><summary>{textoFormato(b,`contenido.items.${i}.pregunta`,x.pregunta,ctx.edicionBasica)}</summary><p>{textoFormato(b,`contenido.items.${i}.respuesta`,x.respuesta,ctx.edicionBasica)}</p></details>)}</div></>
}
export function Enlaces({b,ctx,titulo,Enlace}) {
  return <><h2>{titulo}</h2><div className={`mp-grid mp-links mp-links-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=>ctx.edicionBasica?<div key={i} className="mp-basic-link-item"><span>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo,ctx.edicionBasica)}</span><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></div>:<Enlace key={i} url={x.url}>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo)} <span aria-hidden="true">↗</span></Enlace>)}</div></>
}

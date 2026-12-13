import { disenoBloque } from './disenos.js'
import { textoFormato } from './textoFormato.jsx'
import { useState, useRef, useEffect } from 'react'
import { videoEmbed } from './videoEmbed.js'

export function Imagen({b,ctx,titulo,Foto}) {
  const c=b.contenido
  return <><h2>{titulo}</h2><figure className={`mp-figure mp-ratio-${c.proporcion||'original'}`}><Foto id={c.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'imagen'}}/>{c.pie&&<figcaption>{textoFormato(b,'contenido.pie',c.pie)}</figcaption>}</figure></>
}
export function ImagenTexto({b,ctx,titulo,Foto}) {
  const c=b.contenido
  return <div className={`mp-media-editorial mp-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><div><span className="mp-editorial-rule" aria-hidden="true"/><h2>{titulo}</h2><p>{textoFormato(b,'contenido.texto',c.texto)}</p></div><Foto id={c.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'imagen'}}/></div>
}
export function Galeria({b,ctx,titulo,Foto}) {
  const ids=b.contenido.imagenes.filter(id=>ctx.documento.imagenes.some(i=>i.id_recurso===id&&i.visible))
  const [activo,setActivo]=useState(null), origen=useRef(null), cerrar=useRef(null)
  const indice=ids.indexOf(activo), abierto=indice>=0&&ctx.modo!=='edicion'
  useEffect(()=>{if(abierto)cerrar.current?.focus()},[abierto])
  function abrir(id,e){origen.current=e.currentTarget;setActivo(id)}
  function salir(){setActivo(null);origen.current?.focus()}
  function mover(n){setActivo(ids[(indice+n+ids.length)%ids.length])}
  return <><h2>{titulo}</h2><div className={`mp-grid mp-photo-grid mp-gallery-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{ids.map((id,i)=>ctx.modo==='edicion'?<Foto key={id} id={id} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'galeria',indice:b.contenido.imagenes.indexOf(id),anterior:id}}/>:<button key={id} type="button" className="mp-photo-button" aria-label={`Ampliar fotografía ${i+1}`} onClick={e=>abrir(id,e)}><Foto id={id} ctx={ctx} loading="lazy"/><span aria-hidden="true">＋</span></button>)}</div>{ctx.modo==='edicion'&&ctx.onFoto&&b.contenido.imagenes.length<32&&<button type="button" className="mp-add-photo" onClick={e=>{e.stopPropagation();ctx.onFoto({bloque:b.id,campo:'galeria'})}}>＋ Añadir fotografía a la galería</button>}{abierto&&<div className="mp-gallery-viewer" role="region" aria-label="Fotografía ampliada" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();salir()}else if(e.key==='ArrowLeft'){e.preventDefault();mover(-1)}else if(e.key==='ArrowRight'){e.preventDefault();mover(1)}}}><button type="button" ref={cerrar} onClick={salir}>Cerrar fotografía ×</button><Foto id={activo} ctx={ctx}/><div className="mp-gallery-controls"><button type="button" disabled={ids.length<2} onClick={()=>mover(-1)}>Anterior</button><span aria-live="polite">{indice+1} / {ids.length}</span><button type="button" disabled={ids.length<2} onClick={()=>mover(1)}>Siguiente</button></div></div>}</>
}
export function Video({b,ctx,titulo,Enlace}) {
  const c=b.contenido, embed=videoEmbed(c.url),[activo,setActivo]=useState(false)
  return <div className={`mp-video-layout mp-video-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><div className="mp-video-copy"><h2>{textoFormato(b,'titulo',titulo)}</h2>{c.texto&&<p>{textoFormato(b,'contenido.texto',c.texto)}</p>}</div>{!embed&&ctx.modo==='edicion'&&<p className="mp-composition-empty">Agregá un enlace válido de YouTube o Vimeo para mostrar el reproductor.</p>}{embed&&<div className="mp-video-panel">{activo&&ctx.modo!=='edicion'?<><iframe title={titulo} src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-presentation"/><button type="button" onClick={()=>setActivo(false)}>Cerrar reproductor</button></>:<><span className="mp-video-icon" aria-hidden="true">▶</span>{ctx.modo!=='edicion'?<button type="button" onClick={()=>setActivo(true)}>Cargar video</button>:<p>Reproductor disponible en vista previa.</p>}<small>Al cargar el video se establece una conexión con su proveedor externo.</small></>}<Enlace url={c.url}>Ver video en su plataforma</Enlace></div>}</div>
}
export function Noticias({b,ctx,titulo,Foto,Enlace}) {
  return <><h2>{titulo}</h2><div className={`mp-grid mp-news mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=><article className="mp-news-card" key={i}><Foto id={x.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'item',indice:i}}/><div>{x.fecha&&<small className="mp-news-date">{textoFormato(b,`contenido.items.${i}.fecha`,x.fecha)}</small>}<h3>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo)}</h3><p>{textoFormato(b,`contenido.items.${i}.texto`,x.texto)}</p><Enlace url={x.enlace}>Leer más <span aria-hidden="true">→</span></Enlace></div></article>)}</div></>
}
export function Testimonios({b,ctx,titulo,Foto}) {
  return <><h2>{titulo}</h2><div className={`mp-grid mp-quotes mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=><figure className="mp-quote" key={i}><span aria-hidden="true" className="mp-quote-mark">“</span><blockquote>{textoFormato(b,`contenido.items.${i}.texto`,x.texto)}</blockquote><figcaption><Foto id={x.imagen} ctx={ctx} loading="lazy" objetivo={{bloque:b.id,campo:'item',indice:i}}/><div><strong>{textoFormato(b,`contenido.items.${i}.nombre`,x.nombre)}</strong>{x.cargo&&<small>{textoFormato(b,`contenido.items.${i}.cargo`,x.cargo)}</small>}</div></figcaption></figure>)}</div></>
}
export function Preguntas({b,ctx,titulo}) {
  return <><h2>{titulo}</h2><div className={`mp-faq mp-faq-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=>(ctx.modo==='edicion'||disenoBloque(b,ctx.documento.plantilla.codigo)==='vertical')?<div className="mp-faq-static" key={i}><strong>{textoFormato(b,`contenido.items.${i}.pregunta`,x.pregunta)}</strong><p>{textoFormato(b,`contenido.items.${i}.respuesta`,x.respuesta)}</p></div>:<details key={i}><summary>{textoFormato(b,`contenido.items.${i}.pregunta`,x.pregunta)}</summary><p>{textoFormato(b,`contenido.items.${i}.respuesta`,x.respuesta)}</p></details>)}</div></>
}
export function Enlaces({b,ctx,titulo,Enlace}) {
  return <><h2>{titulo}</h2><div className={`mp-grid mp-links mp-links-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{b.contenido.items.map((x,i)=><Enlace key={i} url={x.url}>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo)} <span aria-hidden="true">↗</span></Enlace>)}</div></>
}

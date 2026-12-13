import { useEffect, useState } from 'react'
import { crearDocumento, catalogo } from '../modular/modelo.js'
import RenderizadorModular from '../modular/RenderizadorModular.jsx'
import hero from './muestras/hero.jpg'
import food from './muestras/food.jpg'
import nature from './muestras/nature.jpg'
const fotos={hero,food,nature}
const ids={hero:'20000000-0000-4000-8000-000000000001',food:'20000000-0000-4000-8000-000000000002',nature:'20000000-0000-4000-8000-000000000003'}
const proyectos=[{titulo:'Barrios verdes',texto:'Recuperación comunitaria de espacios verdes.',imagen:ids.nature,enlace:''},{titulo:'Red solidaria',texto:'Organización de jornadas de asistencia.',imagen:ids.food,enlace:''},{titulo:'Encuentros comunitarios',texto:'Espacios de colaboración y aprendizaje.',imagen:ids.hero,enlace:''}]
export function documentoMuestra(codigo){
 const d=crearDocumento(codigo,{nombre_visible:'Puentes Solidarios · ejemplo',descripcion_publica:'Organización ficticia para explorar el diseño.'})
 if(codigo==='libre')return d
 d.imagenes=Object.entries(ids).map(([k,id_recurso],orden)=>({id_recurso,orden,tipo:'GALERIA',visible:true,texto_alternativo:'Fotografía ilustrativa del prototipo: '+k}))
 d.contacto={...d.contacto,email_contacto_publico:'contacto@ejemplo.invalid',telefono_contacto_publico:'+54 342 000 0000',horario_atencion:{texto:'Lunes a viernes'}}
 for(const b of d.bloques){const c=b.contenido
  if(b.tipo==='PORTADA')Object.assign(c,{titulo:{comunidad:'Juntos podemos cambiar realidades.',impacto:'Acciones que transforman.',institucional:'Una trayectoria de compromiso social.'}[codigo],subtitulo:'Una comunidad que construye oportunidades.',imagen:codigo==='impacto'?ids.nature:ids.hero,boton:'Conocé más',destino:'contacto'})
  if(['SOBRE_NOSOTROS','HISTORIA','MISION','VISION'].includes(b.tipo)){c.texto={SOBRE_NOSOTROS:'Trabajamos juntos para fortalecer la comunidad y generar nuevas oportunidades.',HISTORIA:'Nuestra trayectoria nace del compromiso colectivo y la participación ciudadana.',MISION:'Impulsar el desarrollo social mediante la participación.',VISION:'Construir una sociedad más inclusiva y solidaria.'}[b.tipo];if(['SOBRE_NOSOTROS','HISTORIA'].includes(b.tipo))c.imagen=ids.food}
  if(['PROYECTOS','AREAS'].includes(b.tipo))c.items=structuredClone(proyectos)
  if(b.tipo==='IMPACTO')c.items=[{valor:'120',etiqueta:'Voluntarios',unidad:''},{valor:'24',etiqueta:'Jornadas',unidad:''},{valor:'8',etiqueta:'Proyectos',unidad:''}]
  if(b.tipo==='GALERIA')c.imagenes=Object.values(ids)
  if(b.tipo==='EQUIPO')c.items=[{nombre:'Coordinación general',cargo:'Gestión institucional',texto:'Planificación de iniciativas.',imagen:null},{nombre:'Área de voluntariado',cargo:'Participación comunitaria',texto:'Acompañamiento a voluntarios.',imagen:null},{nombre:'Comunicación',cargo:'Difusión',texto:'Vinculación con la comunidad.',imagen:null}]
  if(b.tipo==='ACTUALIDAD')c.items=proyectos.map(x=>({...x,fecha:''}))
  if(b.tipo==='TESTIMONIOS')c.items=[{nombre:'Voluntariado de ejemplo',cargo:'Testimonio ficticio',texto:'Cada jornada nos permite aprender y colaborar.',imagen:null}]
  if(b.tipo==='CTA')Object.assign(c,{texto:'Conocé las formas de colaboración.',boton:'Contactar',destino:'contacto'})
 }
 return d
}
export function useFotosMuestra(habilitado){
 const [urls,setUrls]=useState({});useEffect(()=>{if(!habilitado||typeof URL.createObjectURL!=='function')return;let activo=true;const creadas=[];const map={};
 Promise.allSettled(Object.entries(fotos).map(async([k,src])=>{const resp=await fetch(src);if(!resp.ok)throw Error('Muestra no disponible');const blob=await resp.blob();if(!activo)return;const url=URL.createObjectURL(blob);creadas.push(url);map[ids[k]]=url})).then(()=>{if(activo)setUrls(map)});
 return()=>{activo=false;creadas.forEach(x=>URL.revokeObjectURL?.(x));setUrls({})}
 },[habilitado]);return urls
}
export function PlantillasStudio({actual,onElegir,urls,trasladarInicial=true,hayContenido=true,demo=false}){
 const [ejemplo,setEjemplo]=useState(null),[doc,setDoc]=useState(null),[trasladar,setTrasladar]=useState(trasladarInicial&&hayContenido);
 const aplicar=id=>onElegir(id,trasladar);
 return <>{hayContenido&&<label className="gvs-transfer"><input type="checkbox" checked={trasladar} onChange={e=>setTrasladar(e.target.checked)}/><span><strong>Trasladar mi contenido al nuevo diseño</strong><small>Conserva los bloques, textos, imágenes y formatos. Adopta el orden y el tema de la plantilla elegida.</small></span></label>}{!trasladar&&<p className="gvs-design-note">{demo?'Elegir sin trasladar abre una muestra completa de la plantilla.':'Elegir sin trasladar inicia secciones nuevas, sin datos ficticios.'}</p>}{ejemplo&&doc?<section className="gvs-example"><div className="gvs-example-header"><button type="button" className="gvs-button" onClick={()=>setEjemplo(null)}>← Volver a diseños</button><strong>{catalogo.plantillas[ejemplo].nombre} · Ejemplo</strong><button type="button" className="gvs-button gvs-primary" onClick={()=>aplicar(ejemplo)}>Aplicar {catalogo.plantillas[ejemplo].nombre} a mi página</button></div><div inert><RenderizadorModular documento={doc} modo="preview" datos={{demo:true}} resolverImagen={id=>urls[id]}/></div></section>:<div className="gvs-template-cards">{Object.entries(catalogo.plantillas).map(([id,p])=><article key={id} className="gvs-design-card" data-active={actual===id}><div className={`gvs-design-preview gvs-design-${id}`} aria-hidden="true">{id!=='libre'?<><div className="gvs-design-hero"><span>{id==='comunidad'?'Juntos podemos':id==='impacto'?'Acciones que transforman':'Compromiso social'}</span><img alt="" src={fotos[id==='impacto'?'nature':'hero']}/></div><div className="gvs-design-sub"><i/><i/><i/></div></>:<span>＋ Lienzo vacío</span>}</div><div className="gvs-design-info"><h3>{p.nombre}{actual===id&&<small className="gvs-current-design">Actual</small>}</h3><p>{p.descripcion}</p><div className="gvs-design-actions"><button type="button" className="gvs-button gvs-primary" onClick={()=>aplicar(id)}>Usar {p.nombre}</button>{id!=='libre'&&<button type="button" className="gvs-button" onClick={()=>{setEjemplo(id);setDoc(documentoMuestra(id))}}>Ver ejemplo de {p.nombre}</button>}</div></div></article>)}</div>}</>
}

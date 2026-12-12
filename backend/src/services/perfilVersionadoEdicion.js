'use strict';
const D = require('./perfilVersionadoDocumento');
const {randomUUID} = require('node:crypto');
const tipos = ['SOBRE_NOSOTROS','MISION','IMPACTO','ACTUALIDAD'];
const tiposImagen = ['LOGO','PORTADA','GALERIA'];
function objeto(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
function campos(v,permitidos){if(!objeto(v)||Object.keys(v).some(k=>!permitidos.includes(k)))throw D.error(400,'Campos de edición no admitidos');return v;}
function texto(v,max){if(v==null)return null;if(typeof v!=='string'||v.includes('\0')||v.trim().length>max)throw D.error(400,'Texto inválido');return v.trim()||null;}
function enlace(v){const s=texto(v,2048);if(!s)return null;try{const u=new URL(s);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error();return s;}catch{throw D.error(400,'URL pública inválida');}}
function identidad(d,p){campos(p,['nombre_visible','descripcion_publica','email_contacto_publico','telefono_contacto_publico','sitio_web_url','redes_sociales','horario_atencion']);if(!Object.keys(p).length)throw D.error(400,'Sin campos para editar');const n=structuredClone(d);const i=Object.fromEntries(Object.entries(p).filter(([k])=>['nombre_visible','descripcion_publica'].includes(k)));if(Object.keys(i).length)n.identidad={...n.identidad,...D.validarParche(i)};
 for(const k of ['email_contacto_publico','telefono_contacto_publico','sitio_web_url','redes_sociales','horario_atencion'])if(Object.hasOwn(p,k)){
  let v=p[k];if(k==='email_contacto_publico'){v=texto(v,255);if(v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw D.error(400,'Correo inválido');}
  if(k==='telefono_contacto_publico'){v=texto(v,30);if(v&&!/^[0-9+\-\s()]{7,30}$/.test(v))throw D.error(400,'Teléfono inválido');}
  if(k==='sitio_web_url')v=enlace(v);
  if(k==='redes_sociales'){campos(v,['instagram','facebook','linkedin']);v=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enlace(x)||'']));}
  if(k==='horario_atencion'){campos(v,['texto']);v={texto:texto(v.texto,500)||''};}
  n.contacto[k]=v;
 }return n;
}
function idImagenRuta(v){if(typeof v!=='string')return null;const m=/^\/api\/(?:public\/perfiles|organizaciones\/mi-perfil\/versionado)\/recursos\/([0-9a-f-]{36})$/i.exec(v);return m&&D.uuid(m[1])?m[1].toLowerCase():null;}
function imagenNoticia(d,v){if(v==null||v==='')return '';const id=idImagenRuta(v);if(!id||!d.imagenes.some(i=>i.id_recurso===id&&i.tipo==='GALERIA'))throw D.error(400,'La imagen de la noticia debe pertenecer a la galería del borrador');return urlRecurso(id);}
function seccion(d,t,p){if(!tipos.includes(t))throw D.error(400,'Sección inválida');campos(p,['titulo','texto','items','visible']);if(typeof p.visible!=='boolean')throw D.error(400,'Visibilidad inválida');const n=structuredClone(d);const anterior=n.bloques.find(b=>b.tipo===t);let contenido;
 if(t==='ACTUALIDAD'){if(!Array.isArray(p.items)||p.items.length>30)throw D.error(400,'Noticias inválidas');contenido={items:p.items.map(x=>{campos(x,['titulo','fecha','texto','imagen','enlace']);return {titulo:texto(x.titulo,150)||'',fecha:texto(x.fecha,40)||'',texto:texto(x.texto,2000)||'',imagen:imagenNoticia(d,x.imagen),enlace:enlace(x.enlace)||''};})};}
 else contenido={texto:texto(p.texto,5000)||''};
 const b={id:anterior?.id||randomUUID(),tipo:t,titulo:texto(p.titulo,150),contenido,orden:anterior?.orden??Math.max(-1,...n.bloques.map(b=>b.orden))+1,visible:p.visible,estilo:anterior?.estilo||{}};
 n.bloques=n.bloques.filter(x=>x.tipo!==t).concat(b).sort((a,b)=>a.orden-b.orden||a.id.localeCompare(b.id));return n;
}
function ordenar(d,lista){if(!Array.isArray(lista)||lista.length!==d.bloques.length||new Set(lista).size!==lista.length||lista.some(id=>!d.bloques.some(b=>b.id===id)))throw D.error(400,'Orden incompleto o inválido');return {...d,bloques:lista.map((id,orden)=>({...d.bloques.find(b=>b.id===id),orden}))};}
function imagen(d,t,id,alt){if(!tiposImagen.includes(t)||!D.uuid(id))throw D.error(400,'Imagen inválida');const n=structuredClone(d);if(t!=='GALERIA')n.imagenes=n.imagenes.filter(i=>i.tipo!==t);if(n.imagenes.length>=32)throw D.error(400,'Límite de imágenes alcanzado');n.imagenes.push({id_recurso:id,tipo:t,texto_alternativo:texto(alt,255),orden:Math.max(-1,...n.imagenes.map(i=>i.orden))+1,visible:true});n.imagenes.sort((a,b)=>a.orden-b.orden||a.id_recurso.localeCompare(b.id_recurso));return n;}
function quitarImagen(d,id,urlLegacy=null){if(!D.uuid(id)||!d.imagenes.some(i=>i.id_recurso===id))throw D.error(404,'Imagen no disponible');return {...d,imagenes:d.imagenes.filter(i=>i.id_recurso!==id),bloques:d.bloques.map(b=>b.tipo==='ACTUALIDAD'&&Array.isArray(b.contenido?.items)?{...b,contenido:{...b.contenido,items:b.contenido.items.map(x=>idImagenRuta(x.imagen)===id||(urlLegacy&&x.imagen===urlLegacy)?{...x,imagen:''}:x)}}:b)};}
function normalizarNoticiasPublicadas(d,recursos){const ids=new Set(d.imagenes.map(x=>x.id_recurso));return {...d,bloques:d.bloques.map(b=>b.tipo==='ACTUALIDAD'&&Array.isArray(b.contenido?.items)?{...b,contenido:{...b.contenido,items:b.contenido.items.map(x=>{if(!x.imagen)return x;const id=idImagenRuta(x.imagen)||recursos.find(r=>r.url_legacy&&r.url_legacy===x.imagen)?.id_recurso;if(!id||!ids.has(id))throw D.error(409,'Una noticia contiene una imagen no disponible en la galería pública; corregila antes de publicar');return {...x,imagen:urlRecurso(id)};})}}:b)};}
function urlRecurso(id){return `/api/public/perfiles/recursos/${id}`;}
module.exports={campos,texto,identidad,seccion,ordenar,imagen,quitarImagen,urlRecurso,tiposImagen,normalizarNoticiasPublicadas,idImagenRuta};

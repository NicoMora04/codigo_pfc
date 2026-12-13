'use strict';
const {createHash,randomUUID}=require('node:crypto');
const D=require('./perfilVersionadoDocumento');
const M=require('./perfilModularDocumento');
const E=require('./perfilVersionadoEdicion');
const {habilitada}=require('./identidadInstitucionalPublicada');
const texto=x=>typeof x==='string'?x.trim()||null:null;
const disponible=(env=process.env)=>habilitada(env)&&env.MF048_SINCRONIZACION==='true';
const origenSQL=`SELECT o.id_organizacion,o.razon_social,o.descripcion,o.foto_perfil_url,o.portada_url,o.telefono,u.email,o.contacto_institucional_visible,o.estado_verificacion,u.estado_cuenta FROM organizacion o JOIN usuario u ON u.id_usuario=o.id_usuario WHERE o.id_organizacion=$1`;
async function origen(c,oid){const {rows:[o]}=await c.query(origenSQL,[oid]);if(!o||o.estado_verificacion!=='VERIFICADA'||o.estado_cuenta!=='ACTIVA')throw D.error(403,'Organización no habilitada');return o;}
function huella(o){return createHash('sha256').update(JSON.stringify([o.id_organizacion,o.razon_social,o.descripcion,o.foto_perfil_url,o.portada_url,o.telefono,o.email,o.contacto_institucional_visible])).digest('hex');}
function resumen(o,b){return {revision:b?.revision??null,formato:b?.documento?.formato??null,huella:huella(o),datos:{nombre:texto(o.razon_social),descripcion:texto(o.descripcion),logo:!!o.foto_perfil_url,portada:!!o.portada_url,correo:!!texto(o.email),telefono:!!texto(o.telefono)},contacto_institucional_visible:o.contacto_institucional_visible===true};}
function validarSolicitud(s){E.campos(s,['revision','huella','codigo','correo','telefono']);if(s.revision!==null)D.revision(s.revision);if(typeof s.huella!=='string'||!/^[a-f0-9]{64}$/.test(s.huella)||typeof s.correo!=='boolean'||typeof s.telefono!=='boolean'||!Object.hasOwn(M.catalogo.plantillas,s.codigo))throw D.error(400,'Confirmación de sincronización inválida');return s;}
function comprobar(o,s){if(huella(o)!==s.huella)throw D.error(409,'Los datos institucionales cambiaron. Revisá la sincronización nuevamente.');}
function recorrer(bs,visibles=false){return bs.flatMap(b=>visibles&&!b.visible?[]:b.tipo==='COLUMNAS'?recorrer(b.contenido.columnas.flat(),visibles):[b]);}
function actualizarTexto(b,k,v){if(b.contenido[k]===v)return;b.contenido[k]=v;const formato=b.estilo.textos?.['contenido.'+k];if(formato?.fragmentos)delete formato.fragmentos;}
function aplicar(d,o,s,recursos={}){
 const n=structuredClone(d);const identidad=D.validarParche({nombre_visible:o.razon_social,...(texto(o.descripcion)?{descripcion_publica:o.descripcion}:{})});Object.assign(n.identidad,identidad);
 const bloques=recorrer(n.bloques,true);let portada=bloques.find(b=>b.tipo==='PORTADA')||recorrer(n.bloques).find(b=>b.tipo==='PORTADA');
 if(!portada&&(recursos.PORTADA||s.revision===null)){portada=M.nuevoBloque('PORTADA',n.bloques.length);n.bloques.push(portada);}
 if(portada){actualizarTexto(portada,'titulo',n.identidad.nombre_visible);if(identidad.descripcion_publica)actualizarTexto(portada,'subtitulo',identidad.descripcion_publica);}
 // La presentación personalizada no se sobrescribe: completar únicamente un bloque vacío.
 const presentacion=bloques.find(b=>b.tipo==='SOBRE_NOSOTROS');if(presentacion&&identidad.descripcion_publica&&!texto(presentacion.contenido.texto))actualizarTexto(presentacion,'texto',identidad.descripcion_publica);
 if(s.correo&&texto(o.email))n.contacto.email_contacto_publico=texto(o.email);
 if(s.telefono&&texto(o.telefono))n.contacto.telefono_contacto_publico=texto(o.telefono);
 for(const tipo of ['LOGO','PORTADA']){const id=recursos[tipo];if(!id)continue;
  let imagen=n.imagenes.find(x=>x.id_recurso===id);for(const i of n.imagenes)if(i.tipo===tipo&&i.id_recurso!==id)i.tipo='GALERIA';
  if(!imagen){imagen={id_recurso:id,tipo,texto_alternativo:tipo==='LOGO'?'Logo institucional':'Portada institucional',orden:Math.max(-1,...n.imagenes.map(i=>i.orden))+1,visible:true};n.imagenes.push(imagen);}else{imagen.tipo=tipo;imagen.visible=true;}
  if(tipo==='PORTADA'&&portada)portada.contenido.imagen=id;
 }
 // Una importación inicial incorpora las secciones dinámicas que faltan. Los perfiles existentes conservan su composición.
 if(s.revision===null){for(const tipo of ['OPORTUNIDADES','UBICACION','CONTACTO'])if(!recorrer(n.bloques).some(b=>b.tipo===tipo))n.bloques.push(M.nuevoBloque(tipo,n.bloques.length));}
 else if((s.correo&&texto(o.email)||s.telefono&&texto(o.telefono))&&!recorrer(n.bloques).some(b=>b.tipo==='CONTACTO'))n.bloques.push(M.nuevoBloque('CONTACTO',n.bloques.length));
 return M.validarDocumento(n);
}
async function importar(c,id,d,o,s,almacen){comprobar(o,s);aplicar(d,o,s);const recursos={};
 for(const [tipo,url] of [['LOGO',o.foto_perfil_url],['PORTADA',o.portada_url]]){if(!texto(url))continue;
  // Reutilizar únicamente recursos del propio borrador, nunca de otra organización.
  const candidatos=(await c.query(`SELECT r.id_recurso,r.clave_almacenamiento,r.mime_type,r.tamano_bytes FROM recurso_perfil_publico r JOIN perfil_publico_recurso f USING(id_perfil_publico,id_recurso) WHERE r.id_perfil_publico=$1 AND f.revision_version IS NULL AND r.clave_almacenamiento IS NOT NULL`,[id])).rows.filter(r=>d.imagenes.some(i=>i.id_recurso===r.id_recurso&&(i.tipo===tipo||i.tipo==='GALERIA'))&&!Object.values(recursos).includes(r.id_recurso));
  const r=await almacen.importarInstitucional(url,candidatos);if(r.id_recurso){recursos[tipo]=r.id_recurso;continue;}
  const rid=randomUUID();await c.query('INSERT INTO recurso_perfil_publico(id_recurso,id_perfil_publico,clave_almacenamiento,mime_type,tamano_bytes) VALUES($1,$2,$3,$4,$5)',[rid,id,r.clave_almacenamiento,r.mime_type,r.tamano_bytes]);await c.query('INSERT INTO perfil_publico_recurso(id_perfil_publico,id_recurso) VALUES($1,$2)',[id,rid]);recursos[tipo]=rid;
 }
 return aplicar(d,o,s,recursos);
}
module.exports={disponible,origenSQL,origen,huella,resumen,validarSolicitud,comprobar,aplicar,importar};

'use strict';
const D=require('../services/perfilVersionadoDocumento');
const {crearPerfilModular}=require('./perfilModularCreacion');
const E=require('../services/perfilVersionadoEdicion');
const M=require('../services/perfilModularDocumento');
const P=require('../services/perfilModularProyeccion');
const S=require('../services/perfilSincronizacionInstitucional');
const {isDeepStrictEqual}=require('node:util');
const {randomUUID}=require('node:crypto');
// Reutiliza el formato legado validado; el constructor modular tendrá otro esquema.
// Todas las operaciones de contenido bloquean la misma fila de perfil.
function crearIntegracion(pool,almacen){
 async function tx(oid,fn){if(!D.uuid(oid))throw D.error(400,'Organización inválida');const c=await pool.connect();let rollback;
  try{await c.query('BEGIN');const {rows:[p]}=await c.query(`SELECT p.id_perfil_publico,p.slug,p.estado_publicacion,p.revision_publicada::text,o.estado_verificacion,u.estado_cuenta FROM perfil_publico_organizacion p JOIN organizacion o USING(id_organizacion) JOIN usuario u ON u.id_usuario=o.id_usuario WHERE p.id_organizacion=$1 FOR UPDATE OF p,o,u`,[oid]);
   if(!p)throw D.error(404,'Perfil inexistente');if(p.estado_verificacion!=='VERIFICADA'||p.estado_cuenta!=='ACTIVA')throw D.error(403,'Organización no habilitada');const id=p.id_perfil_publico;
   const {rows:[l]}=await c.query('SELECT documento_perfil_legacy($1,false) AS completo,documento_perfil_legacy($1,true) AS visible',[id]);
   let {rows:[b]}=await c.query('SELECT revision::text,documento FROM perfil_publico_borrador WHERE id_perfil_publico=$1 FOR UPDATE',[id]);let v=null;
   if(p.revision_publicada!==null){({rows:[v]}=await c.query('SELECT revision::text,revision_borrador::text,documento FROM perfil_publico_version WHERE id_perfil_publico=$1 AND revision=$2',[id,p.revision_publicada]));if(!v||!P.coincide(v.documento,l.visible))throw D.error(409,'Proyección pública divergente');}
   else if(p.estado_publicacion==='PUBLICADO'||p.estado_publicacion==='OCULTO')throw D.error(409,'Falta versión publicada');
   if(!b){if(p.estado_publicacion!=='BORRADOR'||v||l.completo.imagenes.length)throw D.error(409,'Falta borrador migrado');D.validarLegado(l.completo);({rows:[b]}=await c.query('INSERT INTO perfil_publico_borrador(id_perfil_publico,documento) VALUES($1,$2) RETURNING revision::text,documento',[id,l.completo]));}
   P.validar(b.documento);const ids=b.documento.imagenes.map(x=>x.id_recurso).sort();const refs=(await c.query('SELECT id_recurso FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL ORDER BY id_recurso',[id])).rows.map(x=>x.id_recurso).sort();if(!isDeepStrictEqual(ids,refs))throw D.error(409,'Referencias del borrador inconsistentes');
   if(v){const vr=(await c.query('SELECT id_recurso FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version=$2 ORDER BY id_recurso',[id,v.revision])).rows.map(x=>x.id_recurso).sort();if(!isDeepStrictEqual(vr,v.documento.imagenes.map(x=>x.id_recurso).sort()))throw D.error(409,'Referencias de publicación inconsistentes');}
   const r=await fn(c,p,b,v);r.recursos_legacy=(await c.query('SELECT r.id_recurso,r.url_legacy FROM recurso_perfil_publico r JOIN perfil_publico_recurso f USING(id_perfil_publico,id_recurso) WHERE r.id_perfil_publico=$1 AND f.revision_version IS NULL AND r.url_legacy IS NOT NULL',[id])).rows;await c.query('COMMIT');return r;
  }catch(e){try{await c.query('ROLLBACK');}catch(x){rollback=x;}throw e;}finally{c.release(rollback);}
 }
 function estado(p,b,v){return {id_perfil_publico:p.id_perfil_publico,slug:p.slug,estado_publicacion:p.estado_publicacion,revision_borrador:b.revision,revision_publicada:v?.revision??null,cambios_pendientes:!v||v.revision_borrador!==b.revision,documento:b.documento};}
 function exigir(b,rev){if(b.revision!==D.revision(rev))throw D.error(409,'Revisión desactualizada');}
 async function guardar(c,p,b,v,d){P.validar(d);if(isDeepStrictEqual(d,b.documento))return estado(p,b,v);const {rows:[n]}=await c.query('UPDATE perfil_publico_borrador SET documento=$2,revision=revision+1,actualizado_en=now() WHERE id_perfil_publico=$1 AND revision=$3 RETURNING revision::text,documento',[p.id_perfil_publico,d,b.revision]);if(!n)throw D.error(409,'Revisión desactualizada');return estado(p,n,v);}
 function editar(oid,rev,mutar){return tx(oid,async(c,p,b,v)=>{exigir(b,rev);return guardar(c,p,b,v,await mutar(c,P.exigirLegado(b.documento)));});}
 return {
  crearModular:(oid,codigo)=>crearPerfilModular(pool,oid,codigo),
  prepararSincronizacion:async oid=>{
   const {rows:[r]}=await pool.query(`SELECT fuente.*,p.id_perfil_publico,b.revision::text,b.documento FROM (${S.origenSQL}) fuente LEFT JOIN perfil_publico_organizacion p USING(id_organizacion) LEFT JOIN perfil_publico_borrador b USING(id_perfil_publico)`,[oid]);
   if(!r||r.estado_verificacion!=='VERIFICADA'||r.estado_cuenta!=='ACTIVA')throw D.error(403,'Organización no habilitada');
   if(r.id_perfil_publico&&!r.revision)throw D.error(409,'Abrí Mi perfil en la web para recuperar el borrador antes de sincronizar');
   return S.resumen(r,r.revision?r:null);
  },
  sincronizar:async(oid,solicitud)=>{
   const s=S.validarSolicitud(solicitud);
   if(s.revision===null)return crearPerfilModular(pool,oid,s.codigo,async(c,p,d)=>S.importar(c,p.id_perfil_publico,d,await S.origen(c,oid),s,almacen));
   return tx(oid,async(c,p,b,v)=>{
    exigir(b,s.revision);const o=await S.origen(c,oid);S.comprobar(o,s);
    let d=b.documento;
    if(!P.modular(d)){const rs=(await c.query('SELECT id_recurso,url_legacy FROM recurso_perfil_publico WHERE id_perfil_publico=$1',[p.id_perfil_publico])).rows;d=M.convertirLegado(d,rs);}
    return guardar(c,p,b,v,await S.importar(c,p.id_perfil_publico,d,o,s,almacen));
   });
  },
  obtener:oid=>tx(oid,async(c,p,b,v)=>estado(p,b,v)),
  convertir:(oid,rev)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);if(P.modular(b.documento))return estado(p,b,v);const rs=(await c.query('SELECT id_recurso,url_legacy FROM recurso_perfil_publico WHERE id_perfil_publico=$1',[p.id_perfil_publico])).rows;return guardar(c,p,b,v,M.convertirLegado(b.documento,rs));}),
  guardarModular:(oid,rev,d)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);if(!P.modular(b.documento))throw D.error(409,'Convertí primero el borrador');M.validarPropiedad(d,b.documento.imagenes.map(i=>i.id_recurso));const anteriores=new Map(b.documento.imagenes.map(i=>[i.id_recurso,i.tipo]));if(d.imagenes.some(i=>(i.tipo==='VIDEO')!==(anteriores.get(i.id_recurso)==='VIDEO')))throw D.error(400,'No se puede cambiar el tipo multimedia de un recurso');await c.query('DELETE FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL AND NOT(id_recurso=ANY($2::uuid[]))',[p.id_perfil_publico,d.imagenes.map(i=>i.id_recurso)]);return guardar(c,p,b,v,d);}),
  identidad:(oid,rev,datos)=>editar(oid,rev,(_c,d)=>E.identidad(d,datos)),
  seccion:(oid,rev,t,datos)=>editar(oid,rev,(_c,d)=>E.seccion(d,t,datos)),
  ordenar:(oid,rev,ids)=>editar(oid,rev,(_c,d)=>E.ordenar(d,ids)),
  plantilla:(oid,rev,codigo)=>editar(oid,rev,async(c,d)=>{if(!['clasica','comunidad'].includes(codigo))throw D.error(400,'Plantilla no disponible');const {rows:[t]}=await c.query('SELECT id_plantilla,codigo,version FROM plantilla_perfil WHERE codigo=$1 AND activo ORDER BY id_plantilla DESC LIMIT 1',[codigo]);if(!t)throw D.error(400,'Plantilla no disponible');return {...d,plantilla:t};}),
  subir:(oid,rev,t,file,alt)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);const id=randomUUID(),d=P.modular(b.documento)?P.agregarImagen(b.documento,t,id,alt):E.imagen(b.documento,t,id,alt);const r=await almacen.preparar(file);await c.query('INSERT INTO recurso_perfil_publico(id_recurso,id_perfil_publico,clave_almacenamiento,mime_type,tamano_bytes) VALUES($1,$2,$3,$4,$5)',[id,p.id_perfil_publico,r.clave_almacenamiento,r.mime_type,r.tamano_bytes]);await c.query('DELETE FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL AND NOT(id_recurso=ANY($2::uuid[]))',[p.id_perfil_publico,d.imagenes.map(x=>x.id_recurso)]);await c.query('INSERT INTO perfil_publico_recurso(id_perfil_publico,id_recurso) VALUES($1,$2)',[p.id_perfil_publico,id]);return guardar(c,p,b,v,d);}),
  subirVideo:(oid,rev,file)=>tx(oid,async(c,p,b,v)=>{
   exigir(b,rev);if(!P.modular(b.documento))throw D.error(409,'Convertí primero el borrador');
   const id=randomUUID(),d=structuredClone(b.documento);
   d.imagenes.push({id_recurso:id,tipo:'VIDEO',texto_alternativo:`Video institucional ${d.imagenes.filter(i=>i.tipo==='VIDEO').length+1}`,orden:Math.max(-1,...d.imagenes.map(i=>i.orden))+1,visible:true});
   M.validarDocumento(d);
   const r=await almacen.prepararVideo(file);
   await c.query('INSERT INTO recurso_perfil_publico(id_recurso,id_perfil_publico,clave_almacenamiento,mime_type,tamano_bytes) VALUES($1,$2,$3,$4,$5)',[id,p.id_perfil_publico,r.clave_almacenamiento,r.mime_type,r.tamano_bytes]);
   await c.query('INSERT INTO perfil_publico_recurso(id_perfil_publico,id_recurso) VALUES($1,$2)',[p.id_perfil_publico,id]);
   return guardar(c,p,b,v,d);
  }),
  quitar:(oid,rev,id)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);if(!D.uuid(id))throw D.error(404,'Imagen no disponible');const {rows:[r]}=await c.query('SELECT url_legacy FROM recurso_perfil_publico WHERE id_perfil_publico=$1 AND id_recurso=$2',[p.id_perfil_publico,id]);const d=P.modular(b.documento)?P.cambiarInventario(b.documento,E.quitarImagen(b.documento,id,r?.url_legacy).imagenes):E.quitarImagen(b.documento,id,r?.url_legacy);await c.query('DELETE FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND id_recurso=$2 AND revision_version IS NULL',[p.id_perfil_publico,id]);return guardar(c,p,b,v,d);}),
  retirar:(oid,rev)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);if(p.estado_publicacion!=='PUBLICADO')throw D.error(409,'Perfil no publicado');await c.query("UPDATE perfil_publico_organizacion SET estado_publicacion='NO_PUBLICADO',retirado_en=now(),actualizado_en=now() WHERE id_perfil_publico=$1",[p.id_perfil_publico]);return estado({...p,estado_publicacion:'NO_PUBLICADO'},b,v);}),
  publicar:(oid,rev)=>tx(oid,async(c,p,b,v)=>{exigir(b,rev);if(p.estado_publicacion==='OCULTO')throw D.error(409,'Perfil ocultado por administración');if(!p.slug)throw D.error(400,'Falta slug');if(p.estado_publicacion==='PUBLICADO'&&v?.revision_borrador===b.revision)return estado(p,b,v);
   let d=P.modular(b.documento)?M.consolidar(b.documento,b.documento.imagenes.map(i=>i.id_recurso)):D.consolidar(b.documento);D.validarParche({nombre_visible:d.identidad.nombre_visible,descripcion_publica:d.identidad.descripcion_publica});const id=p.id_perfil_publico;
   // No publicar referencias rotas: comprobar los archivos antes de confirmar.
   const recursos=(await c.query('SELECT id_recurso,url_legacy,clave_almacenamiento,mime_type,tamano_bytes,creado_en FROM recurso_perfil_publico WHERE id_perfil_publico=$1 AND id_recurso=ANY($2::uuid[])',[id,d.imagenes.map(i=>i.id_recurso)])).rows;
   if(recursos.length!==d.imagenes.length)throw D.error(409,'Recursos faltantes');for(const r of recursos)await almacen.leer(r);if(!P.modular(d))d=E.normalizarNoticiasPublicadas(d,recursos);
   const {rows:[n]}=await c.query(`INSERT INTO perfil_publico_version(id_perfil_publico,revision,revision_borrador,documento,publicado_en,origen) SELECT $1,COALESCE(MAX(revision),0)+1,$2,$3,now(),'PUBLICACION' FROM perfil_publico_version WHERE id_perfil_publico=$1 RETURNING revision::text,revision_borrador::text,documento`,[id,b.revision,d]);
   await c.query('INSERT INTO perfil_publico_recurso(id_perfil_publico,id_recurso,revision_version) SELECT $1,id_recurso,$2 FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL AND id_recurso=ANY($3::uuid[])',[id,n.revision,d.imagenes.map(i=>i.id_recurso)]);
   const {rows:[legacy]}=await c.query('SELECT documento_perfil_legacy($1,true) AS documento',[id]);const proyectado=P.modular(d)?P.proyeccion(d,legacy.documento.plantilla):d;const k=d.contacto;await c.query(`UPDATE perfil_publico_organizacion SET nombre_visible=$2,descripcion_publica=$3,id_plantilla=$4,email_contacto_publico=$5,telefono_contacto_publico=$6,sitio_web_url=$7,redes_sociales=$8,horario_atencion=$9,revision_publicada=$10,estado_publicacion='PUBLICADO',publicado_en=now(),retirado_en=NULL,actualizado_en=now() WHERE id_perfil_publico=$1`,[id,d.identidad.nombre_visible,d.identidad.descripcion_publica,proyectado.plantilla.id_plantilla,k.email_contacto_publico,k.telefono_contacto_publico,k.sitio_web_url,k.redes_sociales||{},k.horario_atencion||{},n.revision]);
   await c.query('DELETE FROM seccion_perfil_organizacion WHERE id_perfil_publico=$1',[id]);for(const x of proyectado.bloques)await c.query('INSERT INTO seccion_perfil_organizacion(id_seccion,id_perfil_publico,tipo_seccion,titulo,contenido,orden,visible) VALUES($1,$2,$3,$4,$5,$6,true)',[x.id,id,x.tipo,x.titulo,x.contenido,x.orden]);
   await c.query('DELETE FROM imagen_perfil_organizacion WHERE id_perfil_publico=$1',[id]);for(const x of proyectado.imagenes){const r=recursos.find(r=>r.id_recurso===x.id_recurso);await c.query('INSERT INTO imagen_perfil_organizacion(id_imagen,id_perfil_publico,url,tipo,texto_alternativo,orden,visible,mime_type,tamano_bytes,creada_en) VALUES($1,$2,$3,$4,$5,$6,true,$7,$8,$9)',[x.id_recurso,id,E.urlRecurso(x.id_recurso),x.tipo,x.texto_alternativo,x.orden,r.mime_type,r.tamano_bytes,r.creado_en]);}
   const {rows:[check]}=await c.query('SELECT documento_perfil_legacy($1,true) AS documento',[id]);if(!P.coincide(d,check.documento))throw D.error(409,'Proyección pública inconsistente');return estado({...p,estado_publicacion:'PUBLICADO'},b,n);
  })
 };
}
module.exports={crearIntegracion};

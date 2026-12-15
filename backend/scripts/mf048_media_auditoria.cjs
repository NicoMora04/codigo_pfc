'use strict';
// Ejecutar exclusivamente en la copia MF048-D5. No modifica archivos ni registros.
const fs=require('node:fs/promises');
const path=require('node:path');
const local=process.env.LOCALAPPDATA;
if(!local)throw Error('LOCALAPPDATA no disponible');
const raiz=path.resolve(local,'GeoVoluntario','MF048-D5','backend');
if(path.resolve(process.cwd()).toLowerCase()!==raiz.toLowerCase())throw Error('Ejecutar desde la copia aislada MF048-D5/backend');
process.env.DB_NAME='codigo_pfc_test';process.env.NODE_ENV='test';
const pool=require('../src/config/db');
const {crearAlmacen,nombreLegacy}=require('../src/services/perfilVersionadoMedia');
const privado=path.join(raiz,'private-media','perfiles'), legado=path.join(raiz,'uploads','perfiles');
const almacen=crearAlmacen({directorio:privado,directorioLegacy:legado});
const claveValida=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|mp4)$/;
function uso(doc,id){
 if(!doc)return '-';const i=doc.imagenes?.find(x=>x.id_recurso===id);if(!i)return 'NO_INCLUIDA';if(!i.visible)return 'OCULTA';
 if(doc.formato!=='MODULAR')return `LEGADO:${i.tipo}`;
 const bs=[];function visitar(xs){for(const b of xs||[]){if(!b.visible)continue;if(b.tipo==='COLUMNAS')b.contenido.columnas.forEach(visitar);else bs.push(b)}}visitar(doc.bloques);
 const usos=[];if(i.tipo==='LOGO')usos.push('LOGO');if(bs.find(b=>b.tipo==='PORTADA')?.contenido.imagen===id)usos.push('PORTADA');if(bs.some(b=>b.tipo==='GALERIA'&&b.contenido.imagenes.includes(id)))usos.push('GALERIA');
 if(bs.some(b=>b.tipo!=='GALERIA'&&(b.contenido?.archivo===id||b.contenido?.imagen===id||b.contenido?.items?.some?.(x=>x.imagen===id))))usos.push('BLOQUE');return usos.join('+')||'SIN_ASIGNAR';
}
(async()=>{let c;try{
 c=await pool.connect();await c.query('BEGIN READ ONLY');const {rows:[{base}]}=await c.query('SELECT current_database() AS base');if(base!=='codigo_pfc_test')throw Error('Base incorrecta');
 const {rows}=await c.query(`SELECT o.razon_social,p.slug,p.estado_publicacion,r.id_recurso,r.clave_almacenamiento,r.url_legacy,r.mime_type,r.tamano_bytes,b.documento AS borrador,v.documento AS publicado,
 EXISTS(SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND f.revision_version IS NULL) AS ref_borrador,
 EXISTS(SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND f.revision_version=p.revision_publicada) AS ref_publicada
 FROM recurso_perfil_publico r JOIN perfil_publico_organizacion p USING(id_perfil_publico) JOIN organizacion o USING(id_organizacion)
 LEFT JOIN perfil_publico_borrador b USING(id_perfil_publico) LEFT JOIN perfil_publico_version v ON v.id_perfil_publico=p.id_perfil_publico AND v.revision=p.revision_publicada
 WHERE EXISTS (SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND (f.revision_version IS NULL OR f.revision_version=p.revision_publicada))
 OR (b.documento->'imagenes') @> jsonb_build_array(jsonb_build_object('id_recurso',r.id_recurso::text))
 OR (v.documento->'imagenes') @> jsonb_build_array(jsonb_build_object('id_recurso',r.id_recurso::text)) ORDER BY o.razon_social,r.id_recurso`);
 await c.query('COMMIT');const resumen={base,total:rows.length,ok:0,faltantes:0,invalidos:0};
 for(const r of rows){const clave=r.clave_almacenamiento;const nombre=clave&&claveValida.test(clave)?clave:!clave?nombreLegacy(r.url_legacy):null;let estado='OK',candidato='-';
  if(!nombre){estado='RUTA_INVALIDA';resumen.invalidos++}else{
   try{await fs.lstat(path.join(clave?privado:legado,nombre));try{await almacen.leer(r);resumen.ok++}catch(e){estado='NO_LEGIBLE_'+(e.status||e.code||'ERROR');resumen.invalidos++}}catch(e){if(e.code==='ENOENT'){estado='ARCHIVO_FALTANTE';resumen.faltantes++;if(clave){try{const st=await fs.lstat(path.join(local,'GeoVoluntario','MF047-F4','perfiles',nombre));if(st.isFile()&&!st.isSymbolicLink())candidato='COPIA_MF047_EXISTE'}catch{}}}else{estado='ERROR_'+(e.code||'LECTURA');resumen.invalidos++}}
  }
  console.log(JSON.stringify({organizacion:r.razon_social,slug:r.slug,estado_perfil:r.estado_publicacion,id:r.id_recurso,tipo:clave?'VERSIONADO':'LEGADO',borrador:uso(r.borrador,r.id_recurso),publicado:uso(r.publicado,r.id_recurso),ref_borrador:r.ref_borrador,ref_publicada:r.ref_publicada,estado,candidato}));
 }
 console.log('RESUMEN',JSON.stringify(resumen));if(resumen.faltantes||resumen.invalidos)process.exitCode=1;
}catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});console.error('Auditoría no completada:',e.code||e.message);process.exitCode=1}finally{if(c)c.release();await pool.end()}})();

'use strict';
// Recuperación local y explícita. Nunca escribe en PostgreSQL ni en el repositorio original.
const fs=require('node:fs/promises'), {constants}=require('node:fs'), path=require('node:path');
const local=process.env.LOCALAPPDATA;
if(!local)throw Error('LOCALAPPDATA no disponible');
const raiz=path.resolve(local,'GeoVoluntario','MF048-D5','backend');
if(path.resolve(process.cwd()).toLowerCase()!==raiz.toLowerCase())throw Error('Ejecutar desde la copia aislada MF048-D5/backend');
const repo=process.argv[2];const aplicar=process.argv[3]==='--aplicar';
if(!repo||process.argv.length>4||(process.argv[3]&&!aplicar))throw Error('Uso: node scripts/mf048_recuperar_legados.cjs RUTA_REPO [--aplicar]');
process.env.DB_NAME='codigo_pfc_test';process.env.NODE_ENV='test';
const pool=require('../src/config/db');const {crearAlmacen,nombreLegacy}=require('../src/services/perfilVersionadoMedia');
const destino=path.join(raiz,'uploads','perfiles');
async function existe(p){try{return await fs.lstat(p)}catch(e){if(e.code==='ENOENT')return null;throw e}}
(async()=>{let c;try{
 const original=path.resolve(repo,'backend','uploads','perfiles');
 if(path.resolve(original).toLowerCase()===destino.toLowerCase())throw Error('El origen y destino deben ser distintos');
 const fuentes=[original];const respaldos=path.join(local,'GeoVoluntario','Respaldos');
 if(await existe(respaldos))for(const e of await fs.readdir(respaldos,{withFileTypes:true}))if(e.isDirectory()&&!e.isSymbolicLink())fuentes.push(path.join(respaldos,e.name,'uploads','perfiles'));
 const st=await existe(destino);if(!st?.isDirectory()||st.isSymbolicLink()||path.resolve(await fs.realpath(destino)).toLowerCase()!==path.resolve(destino).toLowerCase())throw Error('Destino aislado inválido');
 c=await pool.connect();await c.query('BEGIN READ ONLY');const {rows:[{base}]}=await c.query('SELECT current_database() AS base');if(base!=='codigo_pfc_test')throw Error('Base incorrecta');
 const {rows}=await c.query(`SELECT r.id_recurso,r.url_legacy,r.clave_almacenamiento,r.mime_type,r.tamano_bytes FROM recurso_perfil_publico r JOIN perfil_publico_organizacion p USING(id_perfil_publico) WHERE r.clave_almacenamiento IS NULL AND EXISTS (SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND (f.revision_version IS NULL OR f.revision_version=p.revision_publicada)) ORDER BY r.id_recurso`);await c.query('COMMIT');
 const resumen={base,modo:aplicar?'APLICAR':'DIAGNOSTICO',presentes:0,candidatos:0,restaurados:0,sin_copia:0};
 for(const r of rows){const nombre=nombreLegacy(r.url_legacy);if(!nombre){console.log(r.id_recurso,'RUTA_INVALIDA');resumen.sin_copia++;continue}const archivo=path.join(destino,nombre);if(await existe(archivo)){resumen.presentes++;continue}
  let fuente=null;for(const dir of fuentes){try{await crearAlmacen({directorioLegacy:dir}).leer(r);fuente=path.join(dir,nombre);break}catch(e){if(e.status===404||e.code==='ENOENT')continue;console.warn('Candidato no utilizable:',r.id_recurso,e.code||e.status||'ERROR')}}
  if(!fuente){resumen.sin_copia++;console.log(r.id_recurso,nombre,'SIN_COPIA');continue}
  resumen.candidatos++;console.log(r.id_recurso,nombre,'CANDIDATO',fuente);
  if(aplicar){await fs.copyFile(fuente,archivo,constants.COPYFILE_EXCL);try{await crearAlmacen({directorioLegacy:destino}).leer(r)}catch(e){await fs.unlink(archivo);throw e}resumen.restaurados++;console.log('RESTAURADO',nombre)}
 }
 console.log('RESUMEN',JSON.stringify(resumen));if(resumen.sin_copia)process.exitCode=1;
}catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});console.error('Recuperación no completada:',e.code||e.message);process.exitCode=1}finally{if(c)c.release();await pool.end()}})();

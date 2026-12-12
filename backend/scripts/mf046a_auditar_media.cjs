'use strict';
// Solo lectura; no imprime URLs ni contenido ni modifica archivos.
const pool=require('../src/config/db');
const {crearAlmacen,nombreLegacy}=require('../src/services/perfilVersionadoMedia');
(async()=>{
 let c;try{
 c=await pool.connect();await c.query('BEGIN READ ONLY');
 const {rows:[{base}]}=await c.query('SELECT current_database() AS base');
 if(!['voluntariado_db','codigo_pfc_test'].includes(base))throw Error('Base no admitida');
 const {rows}=await c.query('SELECT id_recurso,url_legacy,clave_almacenamiento,mime_type,tamano_bytes FROM recurso_perfil_publico ORDER BY id_recurso');
 await c.query('COMMIT');
 const almacen=crearAlmacen();let correctos=0,fallos=0;
 for(const r of rows){try{await almacen.leer(r);correctos++;console.log(r.id_recurso,'OK');}catch(e){fallos++;console.log(r.id_recurso,!r.clave_almacenamiento&&!nombreLegacy(r.url_legacy)?'URL_LEGADA_NO_ADMITIDA':`NO_VERIFICADO (${e.status||e.code||'ERROR'})`);}}
 console.log(JSON.stringify({base,total:rows.length,correctos,fallos}));if(fallos)process.exitCode=1;
 }catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});console.error('Auditoría no completada:',e.code||e.message);process.exitCode=1;}
 finally{if(c)c.release();await pool.end();}
})();

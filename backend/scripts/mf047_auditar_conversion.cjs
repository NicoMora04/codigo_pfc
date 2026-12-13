'use strict';
// Read-only inventory: never logs content, URLs, or credentials; never persists conversions.
const pool=require('../src/config/db');
const M=require('../src/services/perfilModularDocumento');
(async()=>{let c;try{
  c=await pool.connect();await c.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  const {rows:[{base}]}=await c.query('SELECT current_database() AS base');
  if(!['voluntariado_db','codigo_pfc_test'].includes(base))throw Error('Base no admitida');
  const {rows}=await c.query(`SELECT p.id_perfil_publico,p.estado_publicacion,p.revision_publicada::text,b.documento AS borrador,v.documento AS publicado
    FROM perfil_publico_organizacion p LEFT JOIN perfil_publico_borrador b USING(id_perfil_publico)
    LEFT JOIN perfil_publico_version v ON v.id_perfil_publico=p.id_perfil_publico AND v.revision=p.revision_publicada ORDER BY p.id_perfil_publico`);
  const recursos=(await c.query('SELECT id_perfil_publico,id_recurso,url_legacy FROM recurso_perfil_publico')).rows;
  const refs=(await c.query('SELECT id_perfil_publico,id_recurso,revision_version::text FROM perfil_publico_recurso')).rows;
  await c.query('COMMIT');
  let borradores=0,publicaciones=0,correctos=0,fallos=0,sin_borrador=0;
  for(const p of rows){for(const [tipo,doc,rev] of [['borrador',p.borrador,null],['publicado',p.publicado,p.revision_publicada]]){
    if(!doc){if(tipo==='borrador'&&p.estado_publicacion==='BORRADOR'&&rev===null&&p.revision_publicada===null){sin_borrador++;continue;}if(tipo==='publicado'&&rev===null&&!['PUBLICADO','OCULTO'].includes(p.estado_publicacion))continue;fallos++;console.log(p.id_perfil_publico,tipo,'FALTA_DOCUMENTO');continue;}
    if(tipo==='borrador')borradores++;else publicaciones++;
    try{const rs=recursos.filter(r=>r.id_perfil_publico===p.id_perfil_publico);const permitidos=refs.filter(r=>r.id_perfil_publico===p.id_perfil_publico&&r.revision_version===rev).map(r=>r.id_recurso);const m=doc.formato==='MODULAR'?doc:M.convertirLegado(doc,rs);M.validarPropiedad(m,permitidos);correctos++;console.log(p.id_perfil_publico,tipo,'OK',`bloques=${m.bloques.length}`,`recursos=${m.imagenes.length}`);}
    catch(e){fallos++;console.log(p.id_perfil_publico,tipo,'REVISAR',e.status===400||e.status===409?e.message:'ERROR_INTERNO');}
  }}
  console.log(JSON.stringify({base,perfiles:rows.length,borradores,publicaciones,correctos,fallos,sin_borrador}));if(fallos)process.exitCode=1;
}catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});console.error('Auditoría no completada:',e.code||'ERROR');process.exitCode=1;}
finally{if(c)c.release();await pool.end();}})();

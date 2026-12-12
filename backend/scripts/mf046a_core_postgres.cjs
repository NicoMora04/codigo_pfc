'use strict';
// Ejecutar exclusivamente desde backend con node --test.
// Usa una organización temporal y elimina sus registros al finalizar.
process.env.NODE_ENV='test';
process.env.DB_NAME='codigo_pfc_test';
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID,randomInt}=require('node:crypto');
const pool=require('../src/config/db');
const {crearRepositorio}=require('../src/repositories/perfilVersionadoRepository');
const repo=crearRepositorio(pool);
const status=n=>e=>e.status===n;
let uid,oid,pid;
const q=(sql,args=[])=>pool.query(sql,args);
async function proyeccion(){return (await q('SELECT nombre_visible,descripcion_publica,estado_publicacion,revision_publicada::text FROM perfil_publico_organizacion WHERE id_perfil_publico=$1',[pid])).rows[0];}
async function versiones(){return (await q('SELECT revision::text,revision_borrador::text,documento FROM perfil_publico_version WHERE id_perfil_publico=$1 ORDER BY revision',[pid])).rows;}
test('MF46-PG: núcleo versionado en PostgreSQL real',async t=>{
 let baseCorrecta=false;
 try {
  assert.equal((await q('SELECT current_database() AS base')).rows[0].base,'codigo_pfc_test');baseCorrecta=true;
  assert.ok((await q("SELECT to_regclass('public.perfil_publico_borrador') AS tabla")).rows[0].tabla,'Falta migración 033');
  const sufijo=randomUUID();
  uid=(await q("INSERT INTO usuario(email,password_hash,rol,estado_cuenta) VALUES($1,'hash-test','ORGANIZACION','ACTIVA') RETURNING id_usuario",[`mf46-${sufijo}@pfc.test`])).rows[0].id_usuario;
  oid=(await q("INSERT INTO organizacion(id_usuario,razon_social,cuit,estado_verificacion) VALUES($1,'MF46 prueba temporal',$2,'VERIFICADA') RETURNING id_organizacion",[uid,`20${randomInt(100000000,1000000000)}`])).rows[0].id_organizacion;
  pid=(await q("INSERT INTO perfil_publico_organizacion(id_organizacion,id_plantilla,slug,nombre_visible,descripcion_publica) SELECT $1,id_plantilla,$2,'MF46 original','Descripción inicial' FROM plantilla_perfil WHERE codigo='clasica' AND activo ORDER BY id_plantilla LIMIT 1 RETURNING id_perfil_publico",[oid,`mf46-${sufijo}`])).rows[0].id_perfil_publico;
  await q("INSERT INTO seccion_perfil_organizacion(id_perfil_publico,tipo_seccion,titulo,contenido,orden,visible) VALUES($1,'MISION','Misión','{}',0,false),($1,'SOBRE_NOSOTROS','Sobre nosotros','{}',1,true)",[pid]);
  await t.test('PG01 inicialización de borrador nuevo',async()=>{const r=await repo.obtener(oid);assert.equal(r.revision_borrador,'1');assert.equal(r.revision_publicada,null);assert.equal(r.documento.bloques.length,2);});
  await t.test('PG02 primera publicación y ocultos excluidos',async()=>{const r=await repo.publicar(oid,'1');assert.equal(r.revision_publicada,'1');assert.equal(r.cambios_pendientes,false);const v=await versiones();assert.equal(v.length,1);assert.equal(v[0].documento.bloques.length,1);assert.equal((await proyeccion()).estado_publicacion,'PUBLICADO');});
  await t.test('PG03 guardar no cambia la proyección pública',async()=>{const antes=await proyeccion(),v=await versiones();const r=await repo.guardarIdentidad(oid,'1',{nombre_visible:'MF46 privado',descripcion_publica:'Nueva descripción'});assert.equal(r.revision_borrador,'2');assert.equal(r.revision_publicada,'1');assert.deepEqual(await proyeccion(),antes);assert.deepEqual(await versiones(),v);});
  await t.test('PG04 dos escritores concurrentes: uno gana y otro conflicto',async()=>{const rs=await Promise.allSettled([repo.guardarIdentidad(oid,'2',{nombre_visible:'MF46 concurrente A'}),repo.guardarIdentidad(oid,'2',{nombre_visible:'MF46 concurrente B'})]);assert.equal(rs.filter(r=>r.status==='fulfilled').length,1);assert.equal(rs.filter(r=>r.status==='rejected'&&r.reason.status===409).length,1);assert.equal((await repo.obtener(oid)).revision_borrador,'3');assert.equal((await proyeccion()).nombre_visible,'MF46 original');});
  await t.test('PG05 republicar consolida y preserva versión anterior',async()=>{const b=await repo.obtener(oid),v=await versiones();const r=await repo.publicar(oid,'3');assert.equal(r.revision_publicada,'2');assert.equal(r.cambios_pendientes,false);assert.equal((await proyeccion()).nombre_visible,b.documento.identidad.nombre_visible);const nuevas=await versiones();assert.equal(nuevas.length,2);assert.deepEqual(nuevas[0],v[0]);assert.equal(nuevas[1].revision_borrador,'3');});
  await t.test('PG06 reintento sin cambios no genera otra versión',async()=>{await repo.publicar(oid,'3');assert.equal((await versiones()).length,2);});
  await t.test('PG07 revisión obsoleta no publica',async()=>{await assert.rejects(repo.publicar(oid,'2'),status(409));assert.equal((await versiones()).length,2);});
  await t.test('PG08 ocultamiento impide publicar; borrador sigue privado',async()=>{await q("UPDATE perfil_publico_organizacion SET estado_publicacion='OCULTO',estado_publicacion_anterior='PUBLICADO',ocultado_en=now(),motivo_ocultamiento='Prueba temporal' WHERE id_perfil_publico=$1",[pid]);const r=await repo.guardarIdentidad(oid,'3',{nombre_visible:'MF46 oculto privado'});assert.equal(r.revision_borrador,'4');await assert.rejects(repo.publicar(oid,'4'),status(409));assert.equal((await proyeccion()).estado_publicacion,'OCULTO');assert.equal((await versiones()).length,2);});
  await t.test('PG09 divergencia legada detectada',async()=>{await q("UPDATE perfil_publico_organizacion SET nombre_visible='MF46 escritura externa' WHERE id_perfil_publico=$1",[pid]);await assert.rejects(repo.obtener(oid),status(409));});
 } finally {
  try {if(baseCorrecta){const c=await pool.connect();try{await c.query('BEGIN');if(pid)await c.query('DELETE FROM perfil_publico_organizacion WHERE id_perfil_publico=$1',[pid]);if(oid)await c.query('DELETE FROM organizacion WHERE id_organizacion=$1',[oid]);if(uid)await c.query('DELETE FROM usuario WHERE id_usuario=$1',[uid]);await c.query('COMMIT');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}}
  finally{await pool.end();}
 }
});

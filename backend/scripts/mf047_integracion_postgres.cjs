'use strict';
// Pruebas HTTP sobre la aplicación real, con JWT/sesiones, PostgreSQL y Sharp.
// Nunca usa voluntariado_db. Los archivos de esta prueba son exclusivos de su fixture.
process.env.NODE_ENV='test';process.env.DB_NAME='codigo_pfc_test';process.env.MF046A_INTEGRACION='true';
const test=require('node:test'),assert=require('node:assert/strict');
const {randomUUID,randomInt}=require('node:crypto');const fs=require('node:fs/promises'),path=require('node:path');
const pool=require('../src/config/db');const app=require('../src/index');const request=require('supertest')(app);const sharp=require('sharp');
const {generarAccessToken}=require('../src/utils/sessionTokens');
const P='/api/organizaciones/mi-perfil/versionado', U='/api/public/perfiles/recursos/';
const usuarios=[],orgs=[],perfiles=[],archivosLegacy=[],oportunidades=[],ubicaciones=[];
const q=(s,a=[])=>pool.query(s,a);let segura=false;
async function usuario(rol){const uid=(await q("INSERT INTO usuario(email,password_hash,rol,estado_cuenta) VALUES($1,'hash-test',$2,'ACTIVA') RETURNING id_usuario",[`mf47int-${randomUUID()}@pfc.test`,rol])).rows[0].id_usuario;usuarios.push(uid);const sid=(await q("INSERT INTO sesion_usuario(id_usuario,dispositivo,expira_en,expira_absoluta_en) VALUES($1,'MF47 integración temporal',now()+interval '30 minutes',now()+interval '1 hour') RETURNING id_sesion",[uid])).rows[0].id_sesion;return {uid,token:generarAccessToken({idUsuario:uid,rol,idSesion:sid})};}
async function organizacion(){const u=await usuario('ORGANIZACION');const oid=(await q("INSERT INTO organizacion(id_usuario,razon_social,cuit,estado_verificacion) VALUES($1,'MF47 integración temporal',$2,'VERIFICADA') RETURNING id_organizacion",[u.uid,`20${randomInt(100000000,1000000000)}`])).rows[0].id_organizacion;orgs.push(oid);return {...u,oid};}
function auth(r,u){return r.set('Authorization',`Bearer ${u.token}`);}
function ok(r,n=200){assert.equal(r.status,n,`${r.status} ${JSON.stringify(r.body)}`);return r.body;}
async function estado(u){return ok(await auth(request.get(P),u));}
async function patch(u,endpoint,body){return ok(await auth(request.patch(P+endpoint),u).send(body));}
async function foto(u,rev,tipo,buffer){return ok(await auth(request.post(P+'/imagenes/'+tipo),u).field('revision',rev).field('texto_alternativo','Prueba temporal').attach('imagen',buffer,{filename:'prueba.png',contentType:'image/png'}));}
async function cleanup(){const claves=[];if(!segura)return;for(const pid of perfiles){const r=await q('SELECT clave_almacenamiento FROM recurso_perfil_publico WHERE id_perfil_publico=$1 AND clave_almacenamiento IS NOT NULL',[pid]);claves.push(...r.rows.map(x=>x.clave_almacenamiento));}
 const c=await pool.connect();try{await c.query('BEGIN');for(const oid of oportunidades)await c.query('DELETE FROM oportunidad WHERE id_oportunidad=$1',[oid]);for(const oid of orgs)await c.query('UPDATE organizacion SET id_ubicacion=NULL WHERE id_organizacion=$1',[oid]);for(const uid of ubicaciones)await c.query('DELETE FROM ubicacion WHERE id_ubicacion=$1',[uid]);for(const pid of perfiles)await c.query('DELETE FROM perfil_publico_organizacion WHERE id_perfil_publico=$1',[pid]);for(const oid of orgs)await c.query('DELETE FROM organizacion WHERE id_organizacion=$1',[oid]);for(const uid of usuarios)await c.query('DELETE FROM usuario WHERE id_usuario=$1',[uid]);await c.query('COMMIT');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
 for(const k of claves){if(!/^[0-9a-f-]{36}\.(png|jpg)$/.test(k))throw Error('Clave de limpieza inválida');await fs.unlink(path.resolve(__dirname,'../private-media/perfiles',k)).catch(e=>{if(e.code!=='ENOENT')throw e;});}
 for(const f of archivosLegacy)await fs.unlink(f).catch(e=>{if(e.code!=='ENOENT')throw e;});
}
const M=require('../src/services/perfilModularDocumento');
test('MF47-B: integración modular HTTP y PostgreSQL real',async t=>{
 try{
  assert.equal((await q('SELECT current_database() AS base')).rows[0].base,'codigo_pfc_test');segura=true;
  const a=await organizacion(),b=await organizacion(),admin=await usuario('ADMIN'),slug=`mf47-int-${randomUUID()}`;
  const pid=(await q("INSERT INTO perfil_publico_organizacion(id_organizacion,id_plantilla,slug,nombre_visible,descripcion_publica) SELECT $1,id_plantilla,$2,'MF47 original','Descripción inicial' FROM plantilla_perfil WHERE codigo='clasica' AND activo ORDER BY id_plantilla LIMIT 1 RETURNING id_perfil_publico",[a.oid,slug])).rows[0].id_perfil_publico;perfiles.push(pid);
  const publica='/api/public/organizaciones/'+slug;
  const png=await sharp({create:{width:8,height:8,channels:4,background:{r:30,g:100,b:60,alpha:1}}}).png().toBuffer();
  let r,id1,old;
  const guardar=(doc,rev=r.revision_borrador)=>auth(request.put(P+'/modular'),a).send({revision:rev,documento:doc});
  await t.test('BI-PG01 publicar legado y convertir solo borrador',async()=>{r=await estado(a);r=await foto(a,r.revision_borrador,'LOGO',png);id1=r.documento.imagenes[0].id_recurso;r=await patch(a,'/publicar',{revision:r.revision_borrador});old=(await q('SELECT documento FROM perfil_publico_version WHERE id_perfil_publico=$1 AND revision=1',[pid])).rows[0].documento;ok(await request.post(P+'/modular/convertir').send({revision:r.revision_borrador}),401);r=ok(await auth(request.post(P+'/modular/convertir'),a).send({revision:r.revision_borrador}));assert.equal(r.documento.formato,'MODULAR');assert.equal(r.documento.plantilla.codigo,'institucional');assert.equal(ok(await request.get(publica)).perfil.documento_modular,undefined);assert.equal(r.documento.imagenes[0].id_recurso,id1);});
  await t.test('BI-PG02 guardar bloques repetidos y rechazar escrituras legadas',async()=>{const d=M.cambiarPlantilla(r.documento,'impacto');d.identidad.nombre_visible='MF47 modular';d.bloques.push(M.nuevoBloque('TEXTO',d.bloques.length));d.bloques.push(M.nuevoBloque('TEXTO',d.bloques.length));d.bloques.at(-1).visible=false;r=ok(await guardar(d));ok(await auth(request.patch(P+'/identidad'),a).send({revision:r.revision_borrador,datos:{nombre_visible:'No'}}),409);assert.equal(ok(await request.get(publica)).perfil.nombre_visible,'MF47 original');});
  await t.test('BI-PG03 conflictos y propiedad de recursos',async()=>{const d=structuredClone(r.documento);d.imagenes.push({id_recurso:randomUUID(),tipo:'GALERIA',texto_alternativo:null,orden:1,visible:true});ok(await guardar(d),400);ok(await guardar(r.documento,'1'),409);assert.equal((await estado(a)).revision_borrador,r.revision_borrador);});
  await t.test('BI-PG04 carga privada y asociación mediante documento completo',async()=>{r=await foto(a,r.revision_borrador,'GALERIA',png);const id=r.documento.imagenes.find(x=>x.tipo==='GALERIA').id_recurso;ok(await request.get(U+id),404);ok(await auth(request.get(P+'/recursos/'+id),b),404);ok(await auth(request.get(P+'/recursos/'+id),a));const d=structuredClone(r.documento),g=M.nuevoBloque('GALERIA',d.bloques.length);g.contenido.imagenes=[id];d.bloques.push(g);r=ok(await guardar(d));});
  await t.test('BI-PG05 publicación modular y proyección pública',async()=>{r=await patch(a,'/publicar',{revision:r.revision_borrador});const p=ok(await request.get(publica)).perfil;assert.equal(p.plantilla.codigo,'impacto');assert.equal(p.nombre_visible,'MF47 modular');assert.equal(p.documento_modular.formato,'MODULAR');assert.ok(p.documento_modular.bloques.every(x=>x.visible));assert.equal(p.documento_modular.bloques.filter(x=>x.tipo==='TEXTO').length,1);assert.deepEqual((await q('SELECT documento FROM perfil_publico_version WHERE id_perfil_publico=$1 AND revision=1',[pid])).rows[0].documento,old);ok(await request.get(U+id1));assert.equal((await estado(a)).revision_publicada,r.revision_publicada);});
  await t.test('BI-PG06 proyección conserva datos del directorio y cambios privados',async()=>{const d=structuredClone(r.documento);d.identidad.nombre_visible='MF47 privado';r=ok(await guardar(d));const p=ok(await request.get(publica)).perfil;assert.equal(p.nombre_visible,'MF47 modular');const lista=ok(await request.get('/api/public/organizaciones'));const rows=lista.organizaciones||lista;assert.ok(Array.isArray(rows));const o=rows.find(x=>x.id_organizacion===a.oid);assert.ok(o);assert.equal(o.nombre_visible,'MF47 modular');});
  await t.test('BI-PG07 moderación y retirada conservan versión',async()=>{ok(await auth(request.patch(`/api/admin/perfiles/${pid}/ocultar`),admin).send({motivo:'Prueba MF47'}));ok(await request.get(publica),404);ok(await request.get(U+id1),404);ok(await auth(request.patch(P+'/publicar'),a).send({revision:r.revision_borrador}),409);ok(await auth(request.patch(`/api/admin/perfiles/${pid}/rehabilitar`),admin));assert.equal(ok(await request.get(publica)).perfil.nombre_visible,'MF47 modular');r=await patch(a,'/retirar',{revision:r.revision_borrador});ok(await request.get(publica),404);r=await patch(a,'/publicar',{revision:r.revision_borrador});assert.equal(ok(await request.get(publica)).perfil.nombre_visible,'MF47 privado');});
  await t.test('BI-PG08 documento grande dentro del límite y rechazo de vacío al publicar',async()=>{const d=M.crearDocumento('libre',r.documento.identidad);d.contacto=r.documento.contacto;d.imagenes=r.documento.imagenes;for(let i=0;i<30;i++){const x=M.nuevoBloque('TEXTO',i);x.contenido.texto='a'.repeat(4500);d.bloques.push(x);}r=ok(await guardar(d));d.bloques=[];r=ok(await guardar(d));ok(await auth(request.patch(P+'/publicar'),a).send({revision:r.revision_borrador}),400);assert.equal(ok(await request.get(publica)).perfil.nombre_visible,'MF47 privado');});
  await t.test('C2-PG09 oportunidades reales en perfil, ficha y detalle sin exponer dirección en tarjeta',async()=>{
   const tipo=(await q('SELECT id_tipo_actividad FROM tipo_actividad ORDER BY id_tipo_actividad LIMIT 1')).rows[0];assert.ok(tipo,'Falta catálogo de tipos');
   const direccion='Referencia temporal '+randomUUID();
   const loc=(await q('INSERT INTO ubicacion(latitud,longitud,direccion,localidad,provincia,es_aproximada) VALUES($1,$2,$3,$4,$5,false) RETURNING id_ubicacion',[-31.65,-60.76,direccion,'Santo Tomé','Santa Fe'])).rows[0].id_ubicacion;ubicaciones.push(loc);
   const op=(await q(`INSERT INTO oportunidad(id_organizacion,id_tipo_actividad,id_ubicacion,titulo,descripcion,cupo_total,fecha_inicio,fecha_fin,urgencia,estado,tipo_ubicacion,radio_km) VALUES($1,$2,$3,'Actividad temporal MF47','Actividad de integración',NULL,now()+interval '1 day',now()+interval '2 days','MEDIA','PUBLICADA','EXACTA',NULL) RETURNING id_oportunidad`,[a.oid,tipo.id_tipo_actividad,loc])).rows[0].id_oportunidad;oportunidades.push(op);
   const revision=(await estado(a)).revision_publicada;
   const perfil=ok(await request.get(publica)).perfil;
   const ficha=ok(await request.get('/api/public/organizaciones/id/'+a.oid)).organizacion;
   for(const datos of [perfil,ficha]){const tarjeta=datos.oportunidades.find(x=>x.id_oportunidad===op);assert.ok(tarjeta);assert.equal(tarjeta.localidad,'Santo Tomé');assert.equal(tarjeta.provincia,'Santa Fe');assert.equal(tarjeta.cupo_ilimitado,true);assert.equal(tarjeta.cupos_disponibles,null);for(const campo of ['direccion','latitud','longitud'])assert.ok(!Object.hasOwn(tarjeta,campo));}
   const detalle=ok(await request.get('/api/public/oportunidades/'+op)).oportunidad;assert.equal(detalle.id_oportunidad,op);assert.equal(detalle.direccion,direccion);assert.equal(detalle.organizacion_slug,slug);
   await q("UPDATE oportunidad SET estado='CERRADA' WHERE id_oportunidad=$1",[op]);assert.ok(!ok(await request.get(publica)).perfil.oportunidades.some(x=>x.id_oportunidad===op));ok(await request.get('/api/public/oportunidades/'+op),404);assert.equal((await estado(a)).revision_publicada,revision);
  });
  await t.test('C4-PG10 perfil modular: publicación de composición y ubicación institucional privada',async()=>{
   const direccion='Sede temporal '+randomUUID();
   const id=(await q('INSERT INTO ubicacion(latitud,longitud,direccion,localidad,provincia,es_aproximada) VALUES($1,$2,$3,$4,$5,false) RETURNING id_ubicacion',[-31.65,-60.76,direccion,'Santa Fe','Santa Fe'])).rows[0].id_ubicacion;ubicaciones.push(id);
   await q('UPDATE organizacion SET id_ubicacion=$1 WHERE id_organizacion=$2',[id,a.oid]);
   const d=M.crearDocumento('libre',r.documento.identidad);d.contacto=r.documento.contacto;
   for(const t of ['CONTACTO','UBICACION','REDES_SOCIALES','TEXTO','SEPARADOR','ESPACIO','COLUMNAS'])d.bloques.push(M.nuevoBloque(t,d.bloques.length));
   d.bloques.find(x=>x.tipo==='SEPARADOR').contenido.variante='decorativa';
   r=ok(await guardar(d));r=await patch(a,'/publicar',{revision:r.revision_borrador});
   let p=ok(await request.get(publica)).perfil;assert.deepEqual(p.documento_modular.bloques,d.bloques);
   assert.equal(p.ubicacion_institucional.direccion,direccion);assert.equal(p.ubicacion_institucional.latitud,-31.65);assert.equal(p.ubicacion_institucional.longitud,-60.76);assert.equal(p.ubicacion_institucional.mapa_disponible,true);
   await q('UPDATE ubicacion SET es_aproximada=true WHERE id_ubicacion=$1',[id]);p=ok(await request.get(publica)).perfil;
   assert.equal(p.ubicacion_institucional.direccion,null);assert.equal(p.ubicacion_institucional.latitud,null);assert.equal(p.ubicacion_institucional.longitud,null);assert.equal(p.ubicacion_institucional.mapa_disponible,false);assert.ok(!JSON.stringify(p).includes(direccion));
   assert.equal((await estado(a)).revision_publicada,r.revision_publicada);
  });
  await t.test('D-PG11 tipografía, guardado privado, conflicto y publicación versionada',async()=>{
   const d=structuredClone(r.documento),b=d.bloques.find(x=>x.tipo==='TEXTO');b.contenido.texto='Texto privado Studio';b.estilo.textos={'contenido.texto':{base:{fuente:'Georgia',tamano:24},fragmentos:[{inicio:0,fin:5,estilo:{peso:700}}]}};
   assert.equal((await estado(a)).editor_modular_habilitado,true);const revision=r.revision_borrador;r=ok(await guardar(d));assert.deepEqual((await estado(a)).documento.bloques.find(x=>x.id===b.id).estilo,b.estilo);assert.notEqual(ok(await request.get(publica)).perfil.documento_modular.bloques.find(x=>x.id===b.id).contenido.texto,b.contenido.texto);ok(await guardar(d,revision),409);
   r=await patch(a,'/publicar',{revision:r.revision_borrador});assert.deepEqual(ok(await request.get(publica)).perfil.documento_modular.bloques.find(x=>x.id===b.id),b);
  });
  await t.test('E-PG12 nuevas distribuciones y cambio de plantilla conservan contacto y estilos',async()=>{
   const d=M.cambiarPlantilla(r.documento,'impacto'),c=d.bloques.find(x=>x.tipo==='CONTACTO');c.estilo.distribucion='directorio';d.contacto.email_contacto_publico='equipo@ejemplo.invalid';
   r=ok(await guardar(d));assert.deepEqual((await estado(a)).documento.bloques,d.bloques);assert.equal((await estado(a)).documento.plantilla.codigo,'impacto');
   r=await patch(a,'/publicar',{revision:r.revision_borrador});const publicado=ok(await request.get(publica)).perfil.documento_modular;assert.deepEqual(publicado.bloques,d.bloques);assert.equal(publicado.contacto.email_contacto_publico,'equipo@ejemplo.invalid');
  });
  await t.test('E3-PG13 donación externa, redes y variantes se guardan y publican sin modificar la versión previa',async()=>{
   const d=structuredClone(r.documento),don=M.nuevoBloque('DONACIONES',d.bloques.length);don.contenido={texto:'Recibimos alimentos',boton:'Cómo colaborar',enlace:'https://example.org/donar'};don.estilo.distribucion='centrada';d.bloques.push(don);
   d.contacto.redes_sociales.instagram='https://www.instagram.com/ejemplo/';d.bloques.find(b=>b.tipo==='REDES_SOCIALES').estilo.distribucion='franja';d.bloques.find(b=>b.tipo==='UBICACION').estilo.distribucion='panel';
   r=ok(await guardar(d));assert.deepEqual((await estado(a)).documento.bloques.find(b=>b.id===don.id),don);assert.ok(!ok(await request.get(publica)).perfil.documento_modular.bloques.some(b=>b.id===don.id));
   r=await patch(a,'/publicar',{revision:r.revision_borrador});const p=ok(await request.get(publica)).perfil.documento_modular;assert.deepEqual(p.bloques.find(b=>b.id===don.id),don);assert.deepEqual(p.contacto.redes_sociales,d.contacto.redes_sociales);
  });
  await t.test('E4-PG14 WhatsApp permanece privado hasta publicar y se conserva en la proyección',async()=>{
   const d=structuredClone(r.documento);const wa='https://wa.me/5493420000000';d.contacto.redes_sociales.whatsapp=wa;
   r=ok(await guardar(d));assert.equal((await estado(a)).documento.contacto.redes_sociales.whatsapp,wa);assert.equal(ok(await request.get(publica)).perfil.documento_modular.contacto.redes_sociales.whatsapp,undefined);
   r=await patch(a,'/publicar',{revision:r.revision_borrador});const p=ok(await request.get(publica)).perfil;assert.equal(p.documento_modular.contacto.redes_sociales.whatsapp,wa);assert.equal(p.redes_sociales.whatsapp,wa);
   const n=structuredClone(r.documento);delete n.contacto.redes_sociales.whatsapp;r=ok(await guardar(n));r=await patch(a,'/publicar',{revision:r.revision_borrador});assert.equal(ok(await request.get(publica)).perfil.documento_modular.contacto.redes_sociales.whatsapp,undefined);
  });
  await t.test('F5-PG15 directorio y destacadas muestran portada real y logo de la versión publicada',async()=>{
   const nombre='MF47 directorio '+randomUUID();
   const tarjeta=async(destacadas=false)=>{const path='/api/public/organizaciones?nombre='+encodeURIComponent(nombre)+(destacadas?'&destacadas=true':'');const fila=ok(await request.get(path)).organizaciones.find(o=>o.id_organizacion===a.oid);assert.ok(fila);return fila;};
   r=await foto(a,r.revision_borrador,'LOGO',png);const logo=r.documento.imagenes.find(i=>i.tipo==='LOGO').id_recurso;
   r=await foto(a,r.revision_borrador,'GALERIA',png);const portada1=r.documento.imagenes.find(i=>i.tipo==='GALERIA').id_recurso;
   const d=M.crearDocumento('libre',{nombre_visible:nombre,descripcion_publica:null});d.contacto=r.documento.contacto;d.imagenes=r.documento.imagenes;
   const portada=M.nuevoBloque('PORTADA',0);portada.contenido.imagen=portada1;d.bloques.push(portada);d.bloques.push(M.nuevoBloque('TEXTO',1));
   r=ok(await guardar(d));r=await patch(a,'/publicar',{revision:r.revision_borrador});
   for(const destacadas of [false,true]){const o=await tarjeta(destacadas);assert.equal(o.portada.url,U+portada1);assert.equal(o.logo.url,U+logo);assert.equal(o.portada.texto_alternativo,'Prueba temporal');assert.ok(!Object.hasOwn(o,'documento_directorio'));}
   ok(await request.get(U+portada1));ok(await request.get(U+logo));
   r=await foto(a,r.revision_borrador,'GALERIA',png);const portada2=r.documento.imagenes.find(i=>i.tipo==='GALERIA'&&i.id_recurso!==portada1).id_recurso;
   const nuevo=structuredClone(r.documento);nuevo.bloques[0].contenido.imagen=portada2;r=ok(await guardar(nuevo));
   assert.equal((await tarjeta()).portada.url,U+portada1);ok(await request.get(U+portada2),404);
   r=await patch(a,'/publicar',{revision:r.revision_borrador});assert.equal((await tarjeta()).portada.url,U+portada2);ok(await request.get(U+portada2));ok(await request.get(U+portada1),404);
   const oculto=structuredClone(r.documento);oculto.bloques[0].visible=false;r=ok(await guardar(oculto));r=await patch(a,'/publicar',{revision:r.revision_borrador});assert.equal((await tarjeta()).portada,null);assert.equal((await tarjeta()).logo.url,U+logo);
   r=await patch(a,'/retirar',{revision:r.revision_borrador});const listado=ok(await request.get('/api/public/organizaciones')).organizaciones;const retirada=listado.find(o=>o.id_organizacion===a.oid);if(retirada){assert.equal(retirada.tiene_perfil_publico,false);assert.equal(retirada.portada,null);assert.equal(retirada.logo,null);}ok(await request.get(U+logo),404);
  });
  await t.test('A-PG16 creación modular directa, privacidad, concurrencia y publicación',async()=>{
   const nueva=await organizacion();await q("UPDATE organizacion SET descripcion='Descripción institucional de prueba' WHERE id_organizacion=$1",[nueva.oid]);
   const endpoint=P+'/modular/crear';ok(await request.post(endpoint).send({codigo:'impacto'}),401);
   ok(await auth(request.post(endpoint),nueva).send({codigo:'invalido'}),400);
   const resultados=await Promise.all([auth(request.post(endpoint),nueva).send({codigo:'impacto'}),auth(request.post(endpoint),nueva).send({codigo:'impacto'})]);
   const creados=(await q('SELECT id_perfil_publico FROM perfil_publico_organizacion WHERE id_organizacion=$1',[nueva.oid])).rows;perfiles.push(...creados.map(x=>x.id_perfil_publico));
   assert.equal(creados.length,1);assert.deepEqual(resultados.map(x=>x.status).sort(),[201,409]);
   const inicial=ok(resultados.find(x=>x.status===201),201);const pub='/api/public/organizaciones/'+inicial.slug;
   assert.equal(inicial.revision_borrador,'1');assert.equal(inicial.revision_publicada,null);assert.equal(inicial.documento.formato,'MODULAR');assert.equal(inicial.documento.plantilla.codigo,'impacto');assert.equal(inicial.documento.identidad.descripcion_publica,'Descripción institucional de prueba');assert.equal(inicial.documento.contacto.email_contacto_publico,null);
   assert.deepEqual((await estado(nueva)).documento,inicial.documento);ok(await request.get(pub),404);
   const versiones=await q('SELECT count(*)::int AS cantidad FROM perfil_publico_version WHERE id_perfil_publico=$1',[inicial.id_perfil_publico]);assert.equal(versiones.rows[0].cantidad,0);
   const publicada=await patch(nueva,'/publicar',{revision:inicial.revision_borrador});assert.equal(publicada.estado_publicacion,'PUBLICADO');assert.equal(ok(await request.get(pub)).perfil.documento_modular.formato,'MODULAR');
  });
 }finally{try{await cleanup();}finally{await pool.end();}}
});

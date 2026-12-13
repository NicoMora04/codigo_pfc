'use strict';
// Integración real en una base exclusiva de prueba. No usa el almacenamiento habitual.
process.env.NODE_ENV='test';process.env.DB_NAME='codigo_pfc_test';
process.env.MF046A_INTEGRACION='true';process.env.MF046A_ACTIVAR_BASE_LOCAL='false';
process.env.MF047_ACTIVAR_MODULAR_LOCAL='false';process.env.MF048_IDENTIDAD_PUBLICA='true';process.env.MF048_SINCRONIZACION='true';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const {randomUUID,randomInt}=require('node:crypto');
const directorio=fs.mkdtempSync(path.join(os.tmpdir(),'MF048D-media-'));
const directorioLegacy=path.join(directorio,'origen');fs.mkdirSync(directorioLegacy);
const media=require('../src/services/perfilVersionadoMedia');
const original=media.crearAlmacen;media.crearAlmacen=(opts={})=>original({...opts,directorio,directorioLegacy});
const pool=require('../src/config/db'),app=require('../src/index');
const request=require('supertest')(app),sharp=require('sharp');
const {generarAccessToken}=require('../src/utils/sessionTokens');
const M=require('../src/services/perfilModularDocumento');
const P='/api/organizaciones/mi-perfil/versionado', O='/api/organizaciones', U='/api/public/perfiles/recursos/';
const usuarios=[],orgs=[];let segura=false;
const q=(s,a=[])=>pool.query(s,a);
const auth=(r,u)=>r.set('Authorization',`Bearer ${u.token}`);
function ok(r,n=200){assert.equal(r.status,n,`${r.status} ${JSON.stringify(r.body)}`);return r.body;}
async function usuario(rol){
 const email=`mf48d-${randomUUID()}@pfc.test`;
 const {rows:[u]}=await q("INSERT INTO usuario(email,password_hash,rol,estado_cuenta) VALUES($1,'hash-test',$2,'ACTIVA') RETURNING id_usuario",[email,rol]);usuarios.push(u.id_usuario);
 const {rows:[s]}=await q("INSERT INTO sesion_usuario(id_usuario,dispositivo,expira_en,expira_absoluta_en) VALUES($1,'MF48D temporal',now()+interval '30 minutes',now()+interval '1 hour') RETURNING id_sesion",[u.id_usuario]);
 return {uid:u.id_usuario,email,token:generarAccessToken({idUsuario:u.id_usuario,rol,idSesion:s.id_sesion})};
}
async function organizacion(){const u=await usuario('ORGANIZACION'),nombre='MF48D base '+randomUUID();const {rows:[o]}=await q("INSERT INTO organizacion(id_usuario,razon_social,cuit,estado_verificacion,descripcion,contacto_institucional_visible) VALUES($1,$2,$3,'VERIFICADA','Descripción base móvil',true) RETURNING id_organizacion",[u.uid,nombre,`20${randomInt(100000000,1000000000)}`]);orgs.push(o.id_organizacion);return {...u,oid:o.id_organizacion,nombre};}
async function foto(u,r,tipo,buffer){return ok(await auth(request.post(P+'/imagenes/'+tipo),u).field('revision',r.revision_borrador).field('texto_alternativo','Alt temporal').attach('imagen',buffer,{filename:'prueba.png',contentType:'image/png'}));}
async function guardar(u,r,d){return ok(await auth(request.put(P+'/modular'),u).send({revision:r.revision_borrador,documento:d}));}
async function accion(u,r,a){return ok(await auth(request.patch(P+'/'+a),u).send({revision:r.revision_borrador}));}
async function cleanup(){
 if(!segura)return;
 const c=await pool.connect();try{await c.query('BEGIN');for(const oid of orgs){await c.query('DELETE FROM perfil_publico_organizacion WHERE id_organizacion=$1',[oid]);await c.query('DELETE FROM organizacion WHERE id_organizacion=$1',[oid]);}for(const uid of usuarios)await c.query('DELETE FROM usuario WHERE id_usuario=$1',[uid]);await c.query('COMMIT');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}
test('MF48D-S: sincronización institucional HTTP y PostgreSQL',async t=>{
 try{
  assert.equal((await q('SELECT current_database() AS base')).rows[0].base,'codigo_pfc_test');segura=true;
  const a=await organizacion(),b=await organizacion(),c=await organizacion(),voluntario=await usuario('VOLUNTARIO');
  const sync=P+'/modular/sincronizar';
  const previa=async u=>ok(await auth(request.get(sync),u));
  const confirmar=async(u,p,opts={})=>auth(request.post(sync),u).send({revision:p.revision,huella:p.huella,codigo:'impacto',correo:false,telefono:false,...opts});
  const movil=async(u,don=false)=>ok(await auth(request.get(don?`${O}/${u.oid}/detalle-donacion`:`${O}/institucionales/${u.oid}`),voluntario)).organizacion;
  const archivo=async color=>{const nombre='institucional-'+randomUUID()+'.png';await fsp.writeFile(path.join(directorioLegacy,nombre),await sharp({create:{width:8,height:8,channels:4,background:color}}).png().toBuffer());return '/uploads/perfiles/'+nombre;};
  const logo1=await archivo({r:30,g:120,b:90,alpha:1}),portada1=await archivo({r:100,g:40,b:60,alpha:1});
  const logo2=await archivo({r:200,g:80,b:20,alpha:1});
  await q('UPDATE organizacion SET foto_perfil_url=$2,portada_url=$3,telefono=$4 WHERE id_organizacion=$1',[a.oid,logo1,portada1,'+5493421234567']);
  let r,publicado,idLogo,idPortada;
  await t.test('D-S-PG01 autenticación, rol, disponibilidad y vista previa sin escritura',async()=>{
   ok(await request.get(sync),401);ok(await auth(request.get(sync),voluntario),403);
   const p=await previa(a);assert.equal(p.revision,null);assert.equal(p.datos.logo,true);assert.equal(p.datos.portada,true);assert.equal(p.datos.correo,true);assert.doesNotMatch(JSON.stringify(p),/@pfc.test|uploads\//);
   assert.equal((await q('SELECT count(*)::int AS n FROM perfil_publico_organizacion WHERE id_organizacion=$1',[a.oid])).rows[0].n,0);
   ok(await confirmar(a,p,{id_organizacion:b.oid}),400);ok(await confirmar(b,p),409);
   process.env.MF048_SINCRONIZACION='false';try{ok(await auth(request.get(sync),a),409);}finally{process.env.MF048_SINCRONIZACION='true';}
  });
  await t.test('D-S-PG02 crea borrador modular con identidad e imágenes privadas, no publica correo por defecto',async()=>{
   const p=await previa(a);r=ok(await confirmar(a,p));assert.equal(r.estado_publicacion,'BORRADOR');assert.equal(r.revision_borrador,'1');assert.equal(r.revision_publicada,null);assert.equal(r.documento.plantilla.codigo,'impacto');assert.equal(r.documento.identidad.nombre_visible,a.nombre);assert.equal(r.documento.contacto.email_contacto_publico,null);assert.equal(r.documento.contacto.telefono_contacto_publico,null);
   idLogo=r.documento.imagenes.find(i=>i.tipo==='LOGO').id_recurso;idPortada=r.documento.imagenes.find(i=>i.tipo==='PORTADA').id_recurso;assert.equal(r.documento.bloques.find(x=>x.tipo==='PORTADA').contenido.imagen,idPortada);
   ok(await request.get(U+idLogo),404);ok(await request.get(U+idPortada),404);ok(await auth(request.get(P+'/recursos/'+idLogo),a));ok(await auth(request.get(P+'/recursos/'+idLogo),b),404);ok(await confirmar(a,p),409);
  });
  await t.test('D-S-PG03 reimportación sin cambios no duplica medios; consentimiento y publicación explícitos',async()=>{
   const previo=r;r=ok(await confirmar(a,await previa(a)));assert.equal(r.revision_borrador,previo.revision_borrador);assert.deepEqual(r.documento,previo.documento);
   r=ok(await confirmar(a,await previa(a),{telefono:true}));assert.equal(r.documento.contacto.telefono_contacto_publico,'+5493421234567');assert.equal(r.documento.contacto.email_contacto_publico,null);
   const d=structuredClone(r.documento);d.bloques.find(x=>x.tipo==='HISTORIA').contenido.texto='Historia web personalizada';d.tema.radio=24;r=await guardar(a,r,d);r=await accion(a,r,'publicar');publicado=r.revision_publicada;
   for(const don of [false,true]){const f=await movil(a,don);assert.equal(f.foto_perfil_url,U+idLogo);assert.equal(f.portada_url,U+idPortada);assert.equal(f.email_institucional,null);}
   ok(await request.get(U+idLogo));ok(await request.get(U+idPortada));
  });
  await t.test('D-S-PG04 cambios de origen y revisión desactualizada no sobrescriben; importación solo privada',async()=>{
   const p=await previa(a);await q('UPDATE organizacion SET descripcion=$2,foto_perfil_url=$3,portada_url=NULL WHERE id_organizacion=$1',[a.oid,'Nueva descripción móvil',logo2]);ok(await confirmar(a,p),409);
   const p2=await previa(a);const d=structuredClone(r.documento);d.tema.radio=25;r=await guardar(a,r,d);ok(await confirmar(a,p2),409);
   r=ok(await confirmar(a,await previa(a),{correo:true}));assert.equal(r.revision_publicada,publicado);assert.equal(r.documento.identidad.descripcion_publica,'Nueva descripción móvil');assert.equal(r.documento.contacto.email_contacto_publico,a.email);assert.equal(r.documento.tema.radio,25);assert.equal(r.documento.bloques.find(x=>x.tipo==='HISTORIA').contenido.texto,'Historia web personalizada');assert.equal(r.documento.bloques.find(x=>x.tipo==='PORTADA').contenido.imagen,idPortada);
   assert.equal((await movil(a)).foto_perfil_url,U+idLogo);assert.equal((await movil(a)).descripcion_institucional,'Descripción base móvil');const nuevo=r.documento.imagenes.find(i=>i.tipo==='LOGO').id_recurso;assert.notEqual(nuevo,idLogo);ok(await request.get(U+nuevo),404);
   // La publicación usa una copia independiente, aunque Android reemplace/elimine su original.
   await fsp.unlink(path.join(directorioLegacy,path.basename(logo2)));r=await accion(a,r,'publicar');assert.equal((await movil(a)).foto_perfil_url,U+nuevo);assert.equal((await movil(a)).descripcion_institucional,'Nueva descripción móvil');ok(await request.get(U+nuevo));
  });
  await t.test('D-S-PG05 falta de archivo revierte creación y no deja perfil duplicado',async()=>{
   await q('UPDATE organizacion SET foto_perfil_url=$2 WHERE id_organizacion=$1',[b.oid,'/uploads/perfiles/institucional-'+randomUUID()+'.png']);const p=await previa(b);ok(await confirmar(b,p),409);assert.equal((await previa(b)).revision,null);
   await q('UPDATE organizacion SET foto_perfil_url=NULL WHERE id_organizacion=$1',[b.oid]);const fresh=await previa(b);const rr=await Promise.all([confirmar(b,fresh),confirmar(b,fresh)]);assert.deepEqual(rr.map(x=>x.status).sort(),[200,409]);
  });
  await t.test('D-S-PG06 convierte legado solo en borrador y conserva publicación',async()=>{
   await q("INSERT INTO perfil_publico_organizacion(id_organizacion,id_plantilla,slug,nombre_visible,descripcion_publica) SELECT $1,id_plantilla,$2,'Nombre legado público','Texto legado' FROM plantilla_perfil WHERE codigo='clasica' AND activo ORDER BY id_plantilla LIMIT 1",[c.oid,'mf48d-sync-'+randomUUID()]);
   let l=ok(await auth(request.get(P),c));l=await accion(c,l,'publicar');const rev=l.revision_publicada;const p=await previa(c);assert.equal(p.formato,'LEGADO');l=ok(await confirmar(c,p));assert.equal(l.documento.formato,'MODULAR');assert.equal(l.revision_publicada,rev);assert.equal((await movil(c)).nombre_visible,'Nombre legado público');
  });
 }finally{let limpiado=false;try{await cleanup();limpiado=true;}finally{try{await pool.end();}finally{if(limpiado)await fsp.rm(directorio,{recursive:true,force:true});else console.error('Fixture conservada:',directorio);}}}
});

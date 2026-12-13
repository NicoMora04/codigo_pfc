'use strict';
// Integración real en una base exclusiva de prueba. No usa el almacenamiento habitual.
process.env.NODE_ENV='test';process.env.DB_NAME='codigo_pfc_test';
process.env.MF046A_INTEGRACION='true';process.env.MF046A_ACTIVAR_BASE_LOCAL='false';
process.env.MF047_ACTIVAR_MODULAR_LOCAL='false';process.env.MF048_IDENTIDAD_PUBLICA='true';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const {randomUUID,randomInt}=require('node:crypto');
const directorio=fs.mkdtempSync(path.join(os.tmpdir(),'MF048D-media-'));
const media=require('../src/services/perfilVersionadoMedia');
const original=media.crearAlmacen;media.crearAlmacen=(opts={})=>original({...opts,directorio});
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
test('MF48D-R: lectura de identidad web en contratos móviles',async t=>{
 try{
  assert.equal((await q('SELECT current_database() AS base')).rows[0].base,'codigo_pfc_test');segura=true;
  const voluntario=await usuario('VOLUNTARIO'),a=await organizacion(),b=await organizacion();
  const nombrePublicado='MF48D público '+randomUUID(),nuevoNombre='MF48D nuevo '+randomUUID();
  const png=await sharp({create:{width:8,height:8,channels:4,background:{r:50,g:110,b:70,alpha:1}}}).png().toBuffer();
  let r,logo,portada,logo2,portada2;
  const detalle=async(u,don=false)=>ok(await auth(request.get(don?`${O}/${u.oid}/detalle-donacion`:`${O}/institucionales/${u.oid}`),voluntario)).organizacion;
  const lista=async(u,nombre,don=false)=>{const path=don?'/disponibles-donacion':'/institucionales';return ok(await auth(request.get(O+path).query({nombre}),voluntario)).organizaciones.find(x=>x.id_organizacion===u.oid);};
  const comprobar=async(nombre,imagenLogo,imagenPortada,descripcion)=>{
   for(const don of [false,true]){const f=await detalle(a,don),l=await lista(a,nombre,don);assert.ok(l);for(const x of [f,l]){assert.equal(x.nombre_visible,nombre);assert.equal(x.razon_social,a.nombre);assert.equal(x.foto_perfil_url,imagenLogo);assert.equal(x.portada_url,imagenPortada);assert.equal(x.identidad_publicada,true);assert.ok(!Object.hasOwn(x,'identidad_documento_publicado'));assert.ok(!Object.hasOwn(x,'identidad_recursos_publicados'));}assert.equal(f.descripcion_institucional,descripcion);assert.equal(f.email_institucional,'equipo@ejemplo.invalid');assert.equal(f.sitio_web_url,'https://example.org/');assert.equal(f.redes_sociales.whatsapp,'https://wa.me/5493420000000');}
  };
  await t.test('D-PG01 sin perfil mantiene datos móviles, filtros y autorización',async()=>{
   ok(await request.get(O+'/institucionales'),401);ok(await request.get(O+'/disponibles-donacion'),401);
   for(const don of [false,true]){const f=await detalle(a,don),l=await lista(a,a.nombre,don);assert.ok(l);assert.equal(f.descripcion_institucional,'Descripción base móvil');assert.equal(f.email_institucional,a.email);assert.equal(f.tiene_perfil_publico,false);assert.equal(l.nombre_visible,a.nombre);assert.equal(f.foto_perfil_url,null);}
  });
  await t.test('D-PG02 borrador directo e imágenes privadas no aparecen en móvil',async()=>{
   r=ok(await auth(request.post(P+'/modular/crear'),a).send({codigo:'comunidad'}),201);
   r=await foto(a,r,'LOGO',png);logo=r.documento.imagenes.find(i=>i.tipo==='LOGO').id_recurso;
   r=await foto(a,r,'GALERIA',png);portada=r.documento.imagenes.find(i=>i.tipo==='GALERIA').id_recurso;
   const d=structuredClone(r.documento);d.identidad={nombre_visible:nombrePublicado,descripcion_publica:'Descripción pública 1'};d.contacto.email_contacto_publico='equipo@ejemplo.invalid';d.contacto.sitio_web_url='https://example.org/';d.contacto.redes_sociales.whatsapp='https://wa.me/5493420000000';d.bloques.find(b=>b.tipo==='PORTADA').contenido.imagen=portada;
   r=await guardar(a,r,d);for(const don of [false,true]){const f=await detalle(a,don);assert.equal(f.nombre_visible,a.nombre);assert.equal(f.foto_perfil_url,null);assert.equal(await lista(a,nombrePublicado,don),undefined);}ok(await request.get(U+logo),404);ok(await request.get(U+portada),404);
  });
  await t.test('D-PG03 primera publicación se proyecta en las cuatro consultas',async()=>{
   r=await accion(a,r,'publicar');await comprobar(nombrePublicado,U+logo,U+portada,'Descripción pública 1');ok(await request.get(U+logo));ok(await request.get(U+portada));
  });
  await t.test('D-PG04 segunda edición permanece privada y solo cambia tras publicar',async()=>{
   r=await foto(a,r,'LOGO',png);logo2=r.documento.imagenes.find(i=>i.tipo==='LOGO').id_recurso;
   r=await foto(a,r,'GALERIA',png);portada2=r.documento.imagenes.find(i=>i.tipo==='GALERIA'&&i.id_recurso!==portada).id_recurso;
   const d=structuredClone(r.documento);d.identidad={nombre_visible:nuevoNombre,descripcion_publica:'Descripción pública 2'};d.bloques.find(b=>b.tipo==='PORTADA').contenido.imagen=portada2;r=await guardar(a,r,d);
   await comprobar(nombrePublicado,U+logo,U+portada,'Descripción pública 1');ok(await request.get(U+logo2),404);ok(await request.get(U+portada2),404);
   r=await accion(a,r,'publicar');await comprobar(nuevoNombre,U+logo2,U+portada2,'Descripción pública 2');ok(await request.get(U+logo2));ok(await request.get(U+portada2));ok(await request.get(U+logo),404);
  });
  await t.test('D-PG05 retirada recupera datos base; republicación restaura identidad',async()=>{
   r=await accion(a,r,'retirar');for(const don of [false,true]){const f=await detalle(a,don);assert.equal(f.nombre_visible,a.nombre);assert.equal(f.descripcion_institucional,'Descripción base móvil');assert.equal(f.tiene_perfil_publico,false);assert.equal(f.foto_perfil_url,null);assert.equal(f.portada_url,null);assert.ok(!Object.hasOwn(f,'redes_sociales'));assert.equal(await lista(a,nuevoNombre,don),undefined);}ok(await request.get(U+logo2),404);
   r=await accion(a,r,'publicar');await comprobar(nuevoNombre,U+logo2,U+portada2,'Descripción pública 2');
  });
  await t.test('D-PG06 compatibilidad con perfil legado versionado y desactivación',async()=>{
   const {rows:[p]}=await q("INSERT INTO perfil_publico_organizacion(id_organizacion,id_plantilla,slug,nombre_visible,descripcion_publica) SELECT $1,id_plantilla,$2,'MF48D legado público','Descripción legado' FROM plantilla_perfil WHERE codigo='clasica' AND activo ORDER BY id_plantilla LIMIT 1 RETURNING id_perfil_publico",[b.oid,`mf48d-${randomUUID()}`]);assert.ok(p);
   let legado=ok(await auth(request.get(P),b));legado=await foto(b,legado,'LOGO',png);const id=legado.documento.imagenes[0].id_recurso;legado=await accion(b,legado,'publicar');
   for(const don of [false,true]){const f=await detalle(b,don);assert.equal(f.nombre_visible,'MF48D legado público');assert.equal(f.foto_perfil_url,U+id);assert.equal(f.portada_url,null);}
   process.env.MF048_IDENTIDAD_PUBLICA='false';try{const f=await detalle(a);assert.equal(f.nombre_visible,a.nombre);assert.equal(f.foto_perfil_url,null);}finally{process.env.MF048_IDENTIDAD_PUBLICA='true';}
  });
 }finally{let limpiado=false;try{await cleanup();limpiado=true;}finally{try{await pool.end();}finally{if(limpiado)await fsp.rm(directorio,{recursive:true,force:true});else console.error('No se pudo limpiar la fixture; multimedia temporal conservada en:',directorio);}}}
});

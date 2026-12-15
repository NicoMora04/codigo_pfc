'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const M = require('../src/services/perfilModularDocumento');
const P = require('../src/services/perfilModularProyeccion');
const { crearAlmacen } = require('../src/services/perfilVersionadoMedia');
const { validarVideo } = require('../src/services/perfilVideoArchivo');
const d = () => M.crearDocumento('libre', { nombre_visible: 'Organización', descripcion_publica: null });
const add = (doc, tipo, datos) => {
 const b = M.nuevoBloque(tipo, doc.bloques.length); Object.assign(b.contenido, datos); doc.bloques.push(b); return b;
};
const recurso = (doc, tipo) => {
 const id = randomUUID(); doc.imagenes.push({id_recurso:id,tipo,texto_alternativo:'Recurso',orden:doc.imagenes.length,visible:true});return id;
};
const bad = e => e.status === 400;
test('video anterior sin archivo sigue válido', () => {
 const doc=d(), b=add(doc,'VIDEO',{url:'https://youtu.be/abcdefghijk'});delete b.contenido.archivo;M.validarDocumento(doc);
});
test('video publicado se conserva en versión, no en proyección de imágenes', () => {
 const doc=d(), id=recurso(doc,'VIDEO'), foto=recurso(doc,'GALERIA');add(doc,'VIDEO',{archivo:id});add(doc,'GALERIA',{imagenes:[foto]});
 const p=M.consolidar(doc,[id,foto]);assert.equal(p.imagenes.length,2);assert.deepEqual(P.proyeccion(p,{}).imagenes.map(x=>x.id_recurso),[foto]);
});
test('no admite video ajeno, ni foto como video, ni video como foto', () => {
 const doc=d(), id=recurso(doc,'VIDEO'), foto=recurso(doc,'GALERIA'), b=add(doc,'VIDEO',{archivo:id});
 assert.throws(()=>M.validarPropiedad(doc,[foto]),bad);b.contenido.archivo=foto;assert.throws(()=>M.validarDocumento(doc),bad);
 b.contenido.archivo=id;add(doc,'GALERIA',{imagenes:[id]});assert.throws(()=>M.validarDocumento(doc),bad);
});
test('quitar video lo excluye de la publicación y no altera la biblioteca del borrador', () => {
 const doc=d(), id=recurso(doc,'VIDEO'), b=add(doc,'VIDEO',{archivo:id});b.contenido.archivo=null;add(doc,'TEXTO',{texto:'Visible'});
 assert.equal(M.consolidar(doc,[id]).imagenes.length,0);assert.equal(doc.imagenes.length,1);
});
test('archivo y URL mutuamente exclusivos; límite de videos', () => {
 const doc=d(), id=recurso(doc,'VIDEO'), b=add(doc,'VIDEO',{archivo:id,url:'https://vimeo.com/123'});assert.throws(()=>M.validarDocumento(doc),bad);
 b.contenido.url='';for(let i=0;i<5;i++)recurso(doc,'VIDEO');assert.throws(()=>M.validarDocumento(doc),bad);
});
test('rechazo de archivo falso y formato no permitido', async () => {
 await assert.rejects(validarVideo({buffer:Buffer.from('not a video'),originalname:'a.mp4',mimetype:'video/mp4'}),bad);
 await assert.rejects(validarVideo({buffer:Buffer.from('data'),originalname:'a.html',mimetype:'text/html'}),bad);
});
test('MP4 real: validación, almacenamiento privado y lectura', async t => {
 try {execFileSync('ffmpeg',['-version'],{stdio:'ignore'});execFileSync(process.env.FFPROBE_PATH||'ffprobe',['-version'],{stdio:'ignore'});}catch{t.skip('Requiere ffmpeg y ffprobe');return;}
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'gv-video-test-'));
 try {
  const file=path.join(dir,'test.mp4');execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=green:s=160x120:d=1','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',file]);
  const buffer=await fs.readFile(file);const store=crearAlmacen({directorio:path.join(dir,'privado')});
  const r=await store.prepararVideo({buffer,originalname:'test.mp4',mimetype:'video/mp4'});
  assert.match(r.clave_almacenamiento,/\.mp4$/);assert.equal(r.mime_type,'video/mp4');assert.deepEqual((await store.leer(r)).buffer,buffer);
  await assert.rejects(store.leer({...r,mime_type:'image/png'}),e=>e.status===404);
 } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('ruta autenticada admite archivo y revisión, no identificadores ajenos; entrega pública admite Range', async () => {
 const {crearRutas}=require('../src/routes/perfilVersionadoIntegracionRoutes');
 const routers=[],noop=()=>{};
 const Router=()=>{const paths={};routers.push(paths);return {use:noop,patch:noop,delete:noop,put:noop,post:(p,...f)=>paths[`POST ${p}`]=f,get:(p,...f)=>paths[`GET ${p}`]=f};};
 const multer=()=>({single:()=>noop});multer.memoryStorage=()=>({});
 let args,acceso;
 crearRutas({express:{Router},multer,pool:{},repo:{subirVideo:async(...xs)=>{args=xs;return {ok:true};}},consultar:async(id,a)=>{acceso=a;return {mime:'video/mp4',buffer:Buffer.from('0123456789')};},autenticar:noop,rol:noop,verificada:noop,habilitarModular:true});
 const res=()=>({code:200,headers:{},set(k,v){this.headers[k]=v;return this;},type(v){this.mime=v;return this;},status(n){this.code=n;return this;},json(v){this.data=v;return this;},send(v){this.data=v;return this;},end(){return this;}});
 const oid=randomUUID(),file={mimetype:'video/mp4'};
 const upload=routers[0]['POST /videos'].at(-1);
 const ok=res();await upload({organizacion:{id_organizacion:oid},body:{revision:'1'},file},ok);assert.deepEqual(args,[oid,'1',file]);
 const mal=res();await upload({organizacion:{id_organizacion:oid},body:{revision:'1',id_organizacion:randomUUID()},file},mal);assert.equal(mal.code,400);
 const serve=routers[1]['GET /recursos/:id'][0],range=res();await serve({params:{id:randomUUID()},headers:{range:'bytes=2-5'}},range);
 assert.deepEqual(acceso,{tipo:'publico'});assert.equal(range.code,206);assert.equal(range.headers['Content-Range'],'bytes 2-5/10');assert.equal(range.data.toString(),'2345');
 const invalid=res();await serve({params:{id:randomUUID()},headers:{range:'bytes=15-20'}},invalid);assert.equal(invalid.code,416);
});

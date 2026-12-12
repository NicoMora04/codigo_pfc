const test=require('node:test');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {sanear}=require('../src/services/oportunidadImagenProcessing');
const {diagnosticar}=require('./diagnosticarImagenesOportunidad');
const raw=()=>sharp({create:{width:40,height:20,channels:3,background:'red'}});
test('JPEG elimina EXIF y aplica orientación',async()=>{const b=await raw().withMetadata({orientation:6}).jpeg().toBuffer();assert.ok((await sharp(b).metadata()).exif);const m=await sharp(await sanear(b,'jpg')).metadata();assert.equal(m.exif,undefined);assert.equal(m.orientation,undefined);assert.equal(m.width,20);assert.equal(m.height,40);});
test('PNG conserva transparencia',async()=>{const b=await sharp({create:{width:30,height:20,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).png().toBuffer();const m=await sharp(await sanear(b,'png')).metadata();assert.equal(m.hasAlpha,true);});
test('imagen se limita a 1920 sin ampliar',async()=>{const b=await sharp({create:{width:2100,height:1000,channels:3,background:'red'}}).jpeg().toBuffer();const m=await sharp(await sanear(b,'jpg')).metadata();assert.equal(m.width,1920);});
test('JPEG falso con firma es rechazado',async()=>{await assert.rejects(sanear(Buffer.from('ffd8ff000000000000000000ffd9','hex'),'jpg'),{status:400});});
test('formato diferente rechazado',async()=>{await assert.rejects(sanear(await raw().png().toBuffer(),'jpg'),{status:400});});
test('límite de píxeles',async()=>{const b=await sharp({create:{width:5000,height:5000,channels:3,background:'red'}}).jpeg().toBuffer();await assert.rejects(sanear(b,'jpg'),{status:400});});
test('diagnóstico no elimina archivos y distingue recientes y faltantes',async()=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'gv-'));try{const a='11111111-1111-4111-8111-111111111111.jpg',b='22222222-2222-4222-8222-222222222222.jpg',c='33333333-3333-4333-8333-333333333333.png';await fs.writeFile(path.join(dir,a),'a');await fs.writeFile(path.join(dir,b),'b');await fs.utimes(path.join(dir,a),new Date(0),new Date(0));const r=await diagnosticar({query:async()=>({rows:[{nombre_archivo:c,saneada:false}]})},dir);assert.deepEqual(r.posiblesHuerfanos,[a]);assert.deepEqual(r.recientesSinReferencia,[b]);assert.deepEqual(r.faltantes,[c]);assert.equal((await fs.readdir(dir)).length,2);}finally{await fs.rm(dir,{recursive:true,force:true});}});

test('CP05 seis imágenes simultáneas se procesan sin 503 y conservan formato',async()=>{
 const b=await raw().withMetadata({orientation:6}).jpeg().toBuffer();
 const resultados=await Promise.all(Array.from({length:6},()=>sanear(b,'jpg')));
 for(const salida of resultados){const m=await sharp(salida).metadata();assert.equal(m.format,'jpeg');assert.equal(m.exif,undefined);assert.equal(m.width,20);assert.equal(m.height,40);}
});

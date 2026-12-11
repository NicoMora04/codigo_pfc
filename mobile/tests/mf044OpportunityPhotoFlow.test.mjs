import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { photoDataUri, photoPreview, decodePhotoResponse, persistOpportunityPhotoFlow } from '../src/utils/opportunityPhotoFlow.js';
const file={uri:'file:///foto.png',name:'foto.png',type:'image/png'};
const replace={kind:'replace',file}, keep={kind:'keep'}, remove={kind:'remove'};
const id='draft-1';
function setup(options={}) {
  const calls=[]; let alive=true;
  const checkpoint={id:options.existing || null,phase:null,dataSaved:false};
  const api={
    create:async p=>{calls.push(['create',p]);return {oportunidad:{id_oportunidad:id}};},
    update:async (id,p)=>{calls.push(['update',id,p]);},
    upload:async (id,f)=>{calls.push(['upload',id,f]);return {imagen:{version:'v.png'}};},
    remove:async id=>{calls.push(['remove',id]);return {imagen:null};},
    publish:async id=>{calls.push(['publish',id]);},
  };
  const run=(mode='PUBLISH',intent=replace)=>persistOpportunityPhotoFlow({mode,payload:{titulo:'Actividad'},intent,checkpoint,active:()=>alive,api,onPhotoSaved:()=>calls.push(['photo-confirmed'])});
  return {calls,checkpoint,api,run,stop:()=>{alive=false;}};
}
const names=r=>r.calls.map(c=>c[0]);
test('creación directa: guarda borrador, carga imagen, publica al final',async()=>{const r=setup();assert.equal(await r.run(),true);assert.deepEqual(names(r),['create','upload','photo-confirmed','publish']);assert.equal(r.calls[1][1],id);});
test('creación sin imagen mantiene flujo de publicación',async()=>{const r=setup();await r.run('PUBLISH',keep);assert.deepEqual(names(r),['create','publish']);});
test('guardar borrador con imagen no publica',async()=>{const r=setup();await r.run('DRAFT');assert.deepEqual(names(r),['create','upload','photo-confirmed']);});
test('editar borrador conserva foto si no se solicita cambio',async()=>{const r=setup({existing:id});await r.run('EDIT',keep);assert.deepEqual(names(r),['update']);});
test('editar borrador permite reemplazar y eliminar',async()=>{const r=setup({existing:id});await r.run('EDIT',replace);await r.run('EDIT',remove);assert.deepEqual(names(r),['update','upload','photo-confirmed','update','remove','photo-confirmed']);});
test('fallo de fotografía conserva el ID y no publica ni duplica al reintentar',async()=>{const r=setup();const good=r.api.upload;r.api.upload=async()=>{r.calls.push(['upload-failed']);throw Error('network');};await assert.rejects(r.run(),/network/);assert.equal(r.checkpoint.id,id);assert.equal(r.checkpoint.phase,'photo');assert.equal(r.checkpoint.dataSaved,true);r.api.upload=good;await r.run();assert.deepEqual(names(r),['create','upload-failed','update','upload','photo-confirmed','publish']);});
test('si no se confirma creación no intenta subir ni publicar',async()=>{const r=setup();r.api.create=async()=>({});await assert.rejects(r.run(),/identificador/);assert.equal(r.checkpoint.id,null);assert.equal(r.checkpoint.phase,'create');assert.deepEqual(r.calls,[]);});
test('respuesta de imagen inválida no permite publicar',async()=>{const r=setup();r.api.upload=async()=>({imagen:null});await assert.rejects(r.run(),/fotografía/);assert.deepEqual(names(r),['create']);});
test('respuesta de eliminación inválida no se anuncia como confirmada',async()=>{const r=setup({existing:id});r.api.remove=async()=>({});await assert.rejects(r.run('EDIT',remove),/eliminación/);assert.equal(r.checkpoint.phase,'photo');});
test('cambio de sesión durante creación no continúa con carga ni publicación',async()=>{const r=setup();r.api.create=async()=>{r.stop();return {oportunidad:{id_oportunidad:id}};};assert.equal(await r.run(),false);assert.deepEqual(r.calls,[]);});
test('cambio de contexto durante carga no publica ni confirma interfaz',async()=>{const r=setup();r.api.upload=async()=>{r.stop();return {imagen:{version:'v.png'}};};assert.equal(await r.run(),false);assert.deepEqual(names(r),['create']);});
test('fallo de publicación conserva etapa para reconciliación',async()=>{const r=setup();r.api.publish=async()=>{throw Error('timeout');};await assert.rejects(r.run(),/timeout/);assert.equal(r.checkpoint.phase,'publish');assert.equal(r.checkpoint.id,id);});
test('previsualización local: conservar, reemplazar, retirar y deshacer',()=>{assert.equal(photoPreview(keep,'original'),'original');assert.equal(photoPreview(replace,'original'),file.uri);assert.equal(photoPreview(remove,'original'),null);assert.equal(photoPreview(keep,'original'),'original');});
test('datos privados binarios se convierten a URI sin token y respetan MIME y tamaño',()=>{for(let n of [1,2,3,4,8193]){const bytes=Uint8Array.from({length:n},(_,i)=>i%256);assert.equal(photoDataUri(bytes.buffer,'image/png'),`data:image/png;base64,${Buffer.from(bytes).toString('base64')}`);}assert.throws(()=>photoDataUri(new ArrayBuffer(1),'text/html'));assert.throws(()=>photoDataUri(new ArrayBuffer(0),'image/png'));assert.throws(()=>photoDataUri(new ArrayBuffer(5242881),'image/png'));});
test('respuesta JSON binaria conserva código de sesión y mensaje UTF-8',()=>{const data=new TextEncoder().encode(JSON.stringify({codigo:'ACCESS_TOKEN_EXPIRADO',error:'Sesión expirada'})).buffer;assert.deepEqual(decodePhotoResponse(data,{'content-type':'application/json; charset=utf-8'}),{codigo:'ACCESS_TOKEN_EXPIRADO',error:'Sesión expirada'});assert.equal(decodePhotoResponse(data,{'content-type':'image/png'}),data);});
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replace(/\r\n/g,'\n');
test('selector y vista previa se integran al paso 1 y revisión sin nueva ruta',()=>{const s=source('src/screens/OportunidadFormScreen.js');assert.match(s,/FOTOGRAFÍA OPCIONAL — disponible desde el primer paso/);assert.ok(s.indexOf('label="Título"')<s.indexOf('FOTOGRAFÍA OPCIONAL'));assert.ok(s.indexOf('FOTOGRAFÍA OPCIONAL')<s.indexOf('label="Descripción"'));assert.match(s,/photoPickerBusy\.current = true/);assert.match(s,/result\.canceled/);assert.match(s,/transitionKey=\{step\}/);assert.match(s,/onAccion=\{\(\) => move\(1, true\)\}/);assert.match(s,/height: 164/);assert.match(s,/fadeDuration=\{0\}/);});
test('formulario bloquea guardado y salida durante selección y usa contexto vigente',()=>{const s=source('src/screens/OportunidadFormScreen.js');assert.match(s,/inFlight\.current \|\|\s*photoPickerBusy\.current \|\|\s*disabled/);assert.match(s,/inFlight\.current \|\| photoPickerBusy\.current \|\| loading/);assert.match(s,/contextRef\.current\?\.\(\) &&\s*esReferenciaSesionActual\(token\)/);assert.match(s,/phase === 'photo' && checkpoint\.current\.dataSaved/);assert.match(s,/photoIntent\.kind !== 'keep' && !photoWriteUnconfirmed/);});
test('App refresca solo contexto vigente y restaura origen mediante callback existente',()=>{const s=source('App.js');assert.match(s,/isContextCurrent=\{formularioVigente\}/);assert.match(s,/await cargarOportunidades\(\{ sigueVigente: formularioVigente \}\);\s*if \(!formularioVigente\(\)\) return;\s*\/\/[^\n]+\n\s*volverNativo_OPORTUNIDAD_FORM\(\)/);});
test('servicio usa cliente autenticado y multipart sin credenciales en URL',()=>{const s=source('src/services/oportunidadImagenService.js');assert.match(s,/import axios from '\.\/apiClient'/);assert.match(s,/form\.append\('imagen',/);assert.match(s,/axios\.post\(url\(id\), form/);assert.match(s,/axios\.delete\(url\(id\), auth\(token\)/);assert.match(s,/responseType: 'arraybuffer', transformResponse: \[decodePhotoResponse\]/);assert.doesNotMatch(s,/Content-Type.*multipart/);});

import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararFotoVoluntario } from '../src/utils/volunteerPhotoSelection.js';
import { readFileSync } from 'node:fs';

test('P5 foto JPG válida con tamaño máximo', () => {
  assert.deepEqual(prepararFotoVoluntario({uri:'file:///a.jpg',mimeType:'image/jpeg',fileSize:5242880}), {uri:'file:///a.jpg',type:'image/jpeg',name:'perfil.jpg'});
});
test('P5 foto PNG sin MIME recupera extensión', () => {
  assert.equal(prepararFotoVoluntario({uri:'content://a',fileName:'foto.PNG'}).type,'image/png');
});
test('P5 rechaza tamaño excesivo', () => {
  assert.throws(() => prepararFotoVoluntario({uri:'file:///a.jpg',fileSize:5242881}), /5 MB/);
});
test('P5 rechaza tipos incompatibles aunque extensión sea JPG', () => {
  for (const mimeType of ['image/webp','image/heic','application/pdf']) assert.throws(() => prepararFotoVoluntario({uri:'file:///a.jpg',mimeType}), /JPG o PNG/);
});
test('P5 rechaza URI ausente o tipo desconocido', () => {
  assert.throws(() => prepararFotoVoluntario(null));
  assert.throws(() => prepararFotoVoluntario({uri:'content://unknown'}));
});
const source = readFileSync(new URL('../src/services/voluntarioService.js', import.meta.url),'utf8');
const service = (axios, FormData = globalThis.FormData) => new Function('axios','BASE_URL','FormData',source.replace(/^import .*;\r?$/gm,'').replace(/export (const|async function)/g,'$1')+'\nreturn {actualizarDatosPersonalesVoluntario,subirFotoVoluntario,eliminarFotoVoluntario};')(axios,'https://backend/api',FormData);
test('P5 editar identidad no envía teléfono; editar teléfono no envía identidad', async () => {
  const calls=[];const api=service({put:async (...a)=>{calls.push(a);return {data:{}};}});
  await api.actualizarDatosPersonalesVoluntario('t',{nombre:'Ana',apellido:'Pérez'});
  await api.actualizarDatosPersonalesVoluntario('t',{telefono:null});
  assert.deepEqual(calls[0][1],{nombre:'Ana',apellido:'Pérez'});
  assert.deepEqual(calls[1][1],{telefono:null});
});
test('P5 carga multipart y eliminación usan rutas y autorización existentes', async () => {
  const calls=[];class FakeForm { append(...args){this.part=args;} }
  const api=service({post:async (...a)=>{calls.push(a);return {data:{}};},delete:async (...a)=>{calls.push(a);return {data:{}};}},FakeForm);
  const foto={uri:'file:///a.png',type:'image/png',name:'perfil.png'};
  await api.subirFotoVoluntario('t',foto);await api.eliminarFotoVoluntario('t');
  assert.equal(calls[0][0],'https://backend/api/voluntarios/perfil/foto');assert.deepEqual(calls[0][1].part,['imagen',foto]);assert.equal(calls[0][2].headers.Authorization,'Bearer t');
  assert.equal(calls[1][0],calls[0][0]);assert.equal(calls[1][1].headers.Authorization,'Bearer t');
});

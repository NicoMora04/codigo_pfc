import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararReputacionConsultada } from '../src/utils/reputacionConsultadaUtils.js';
test('perfil consultado conserva distribución real, incluyendo ceros', () => {
  assert.deepEqual(prepararReputacionConsultada({cantidad:3, distribucion:{1:0,2:0,3:1,4:0,5:2}}).distribucion,{1:0,2:0,3:1,4:0,5:2});
});
test('perfil consultado no inventa distribución ausente o inconsistente', () => {
  for (const perfil of [{cantidad:3},{cantidad:3,distribucion:{1:0,2:0,3:0,4:0,5:2}}]) assert.equal(prepararReputacionConsultada(perfil).distribucion,null);
});
test('adaptación de valoraciones no propaga identidad, actividad ni fecha', () => {
  assert.deepEqual(prepararReputacionConsultada({calificaciones:[{puntuacion:5,comentario:'Bien',organizacion_nombre:'Privado',oportunidad_titulo:'Privado',creada_en:'2026-01-01'}]}).valoraciones,[{authorName:'Organización anónima',authorIcon:'business-outline',rating:5,comment:'Bien'}]);
});
test('descarta puntuaciones inválidas y perfiles sin datos', () => {
  assert.deepEqual(prepararReputacionConsultada({calificaciones:[null,{puntuacion:0},{puntuacion:6},{puntuacion:2.5}]}).valoraciones,[]);
  assert.deepEqual(prepararReputacionConsultada(null),{distribucion:null,valoraciones:[]});
});

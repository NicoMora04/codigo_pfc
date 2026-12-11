import test from 'node:test';
import assert from 'node:assert/strict';
import { opportunityPhotoKey } from '../src/utils/opportunityPhotoPresentation.js';
const id='d9f2e148-7b0f-4bc6-a448-c4f023f7ce3d', v='ae53ba52-5ffc-4b21-a712-ff734bd5d3e0.jpg';
test('sin referencia de imagen o sesión no consulta',()=>{assert.equal(opportunityPhotoKey('s',id,null),null);assert.equal(opportunityPhotoKey(null,id,v),null);});
test('reemplazo y sesión invalidan identidad anterior',()=>{assert.notEqual(opportunityPhotoKey('s',id,v),opportunityPhotoKey('s2',id,v));assert.notEqual(opportunityPhotoKey('s',id,v),opportunityPhotoKey('s',id,v.replace('jpg','png')));});
test('rechaza identificadores y versiones inválidos',()=>{assert.equal(opportunityPhotoKey('s','../a',v),null);assert.equal(opportunityPhotoKey('s',id,'../a.jpg'),null);});

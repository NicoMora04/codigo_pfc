import test from 'node:test'
import assert from 'node:assert/strict'
import { framePublicMap } from '../../src/components/map/publicMapFrame.js'
const options = { padding:[24,24],maxZoom:15,animate:false }
function fixture(){
  const calls=[];const map={stop(){calls.push(['stop'])},setView(...args){calls.push(['view',...args])},fitBounds(...args){calls.push(['fit',...args])}}
  return {map,calls}
}
test('sin resultados no modifica la vista',()=>{
  const {map,calls}=fixture();assert.equal(framePublicMap(map,[],null),false);assert.deepEqual(calls,[])
})
test('un punto recupera centro y zoom originales',()=>{
  const {map,calls}=fixture();assert.equal(framePublicMap(map,[{center:[-31.6,-60.7]}],null),true);
  assert.deepEqual(calls,[['stop'],['view',[-31.6,-60.7],15,{animate:false}]])
})
test('una ubicación aproximada recupera todo el radio',()=>{
  const {map,calls}=fixture();const area=[[-32,-61],[-31,-60]];
  framePublicMap(map,[{center:[-31.6,-60.7],bounds:area}],null);assert.deepEqual(calls,[['stop'],['fit',area,options]])
})
test('varios resultados encuadran todos los puntos y áreas suministrados',()=>{
  const {map,calls}=fixture();const included=[];const combined={extend(value){included.push(value)}};const area=[[-32,-61],[-31,-60]];
  framePublicMap(map,[{center:[-31.6,-60.7]},{center:[-31.5,-60.6],bounds:area}],initial=>{assert.deepEqual(initial,[]);return combined});
  assert.deepEqual(included,[[-31.6,-60.7],area]);assert.deepEqual(calls,[['stop'],['fit',combined,options]])
})

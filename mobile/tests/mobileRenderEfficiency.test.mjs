import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contarInscripcionesPorFiltro, filtrarInscripciones, FILTROS_INSCRIPCIONES } from '../src/utils/enrollmentUtils.js';
const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('one-pass counts match every existing filter, including cancelled activities', () => {
  const rows = [...FILTROS_INSCRIPCIONES.map(({key}) => ({estado:key, oportunidad_estado:'PUBLICADA'})), {estado:'ACEPTADA', oportunidad_estado:'CANCELADA'}, {estado:'DESCONOCIDO'}, null];
  for (const input of [rows, [], null]) {
    const counts = contarInscripcionesPorFiltro(input);
    for (const {key} of FILTROS_INSCRIPCIONES) assert.equal(counts[key], filtrarInscripciones(input,key).length);
  }
});
test('clock effect stops while inactive and refreshes on reactivation (simulated effect)', () => {
  const code = source('src/hooks/useOpportunityClock.js').replace(/^import[^\n]*\n/gm,'').replace('export default function','function');
  let active = true, cleanup, ticks = 0, intervals = 0, listeners = 0, previous;
  const useEffect = (effect,deps) => { if (previous && deps.every((v,i)=>v===previous[i])) return; cleanup?.(); previous=deps; cleanup=effect(); };
  const hook = new Function('useTabActive','useState','useEffect','AppState','setInterval','clearInterval',`${code};return useOpportunityClock;`)(()=>active, init=>[init(),()=>ticks++],useEffect,{currentState:'active',addEventListener:()=>{listeners++;return {remove:()=>listeners--}}},()=>++intervals,()=>intervals--);
  hook(); assert.equal(ticks,1); assert.equal(intervals,1); assert.equal(listeners,1);
  active=false; hook(); assert.equal(intervals,0); assert.equal(listeners,0);
  active=true; hook(); assert.equal(ticks,2); assert.equal(intervals,1);
  hook(false); assert.equal(intervals,0); assert.equal(listeners,0);
});
test('screens memoize derived lists and counts without changing filter rules', () => {
  const ins = source('src/screens/MisInscripcionesScreen.js');
  assert.match(ins,/React\.useMemo\(\s*\(\) => filtrarInscripciones\(inscripciones, filtroEstado\)/);
  assert.match(ins,/cantidades=\{cantidadesFiltros\}/);
  const home=source('src/screens/InicioVoluntarioScreen.js');
  for (const name of ['oportunidades','recomendaciones']) assert.match(home,new RegExp(`\\[${name}, relojOportunidades\\]`));
});

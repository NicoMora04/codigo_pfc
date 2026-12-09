import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canRunDeferredTabRead} from '../src/utils/tabDeckUtils.js';
const source = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=source('App.js');
const list=source('src/screens/MisOportunidadesScreen.js');
const detail=source('src/screens/GestionOportunidadScreen.js');
const destination='ORGANIZACION_HOME';
function runtime(origin='ORGANIZACION_INICIO'){
  let fire, scheduled=0;
  const env={versionSesionRef:{current:1},navigationReadTicket:{current:0},Platform:{OS:'android'},retainedTabs:{pages:[origin]},navegacionEpochRef:{current:5},pantallaAdminRef:{current:origin},transicionSesionRef:{current:false},canRunDeferredTabRead,TAB_READ_DELAY_MS:240,setTimeout:(fn,ms)=>{fire=fn;scheduled=ms;}};
  const code=app.slice(app.indexOf('const esperarLecturaPestana ='),app.indexOf('const prepararScrollPestana ='));
  const read=new Function(...Object.keys(env),code+'\nreturn esperarLecturaPestana;')(...Object.values(env));
  return {env,read,scheduled:()=>scheduled,fire:()=>fire(),commit:()=>{env.pantallaAdminRef.current=destination;env.navegacionEpochRef.current=6;fire();}};
}
for(const origin of ['ORGANIZACION_INICIO','ORGANIZACION_DONACIONES']) test('F3B V2 cold list read waits for tab transition: '+origin,async()=>{
  const r=runtime(origin); const result=r.read(destination,[{current:2}],true);assert.equal(r.scheduled(),240);r.commit();assert.equal(await result,true);
});
test('F3B V2 delayed list refresh cannot overwrite a newer read or cross sessions',async()=>{
  const a=runtime();const ref={current:2};const first=a.read(destination,[ref],true);ref.current++;a.commit();assert.equal(await first,false);
  const b=runtime();const second=b.read(destination,[],true);b.env.versionSesionRef.current++;b.commit();assert.equal(await second,false);
});
test('F3B V2 leaving and returning during the cold delay cancels the stale read',async()=>{
  const r=runtime();const result=r.read(destination,[],true);r.env.pantallaAdminRef.current=destination;r.env.navegacionEpochRef.current=8;
  r.fire();assert.equal(await result,false);
});
test('F3B V2 list uses a bounded virtualized grid outside the generic vertical scroll, with offset adapter',()=>{
  assert.match(app,/currentScreen !== 'ORGANIZACION_OPORTUNIDAD_DETALLE' &&\s*currentScreen !== 'GESTION_INSCRIPCIONES' &&\s*currentScreen !== 'ORGANIZACION_HOME'/);
  assert.match(app,/<\/ScrollView>\s*\)\}\s*\{currentScreen === 'ORGANIZACION_HOME' && renderOportunidadesOrganizacion\(\)\}/);
  assert.match(list,/<FlatList[^>]*ref=\{listRef\}/);assert.match(list,/initialNumToRender=\{4\}/);assert.match(list,/React\.useImperativeHandle\(\s*panelScrollRef/);
  assert.match(list,/onScrollBeginDrag=\{\(\)\s*=>\s*\{\s*pendingOffset\.current\s*=\s*null;/);
  assert.match(app,/panelScrollRef=\{panelScrollRef\}/);
});
test('F3B V2 detail reuses volunteer tabs and keeps actions and map in their own sections',()=>{
  assert.match(detail,/<OpportunityDetailTabs\s+opciones=\{TABS\}/);
  for(const id of ['INFORMACION','UBICACION','PARTICIPACION','GESTION'])assert.match(detail,new RegExp(`tab\\s*===\\s*'${id}'`));
  assert.match(detail,/tab\s*===\s*'UBICACION'[\s\S]*?<OpportunityMapCard/);
  assert.match(detail,/tab\s*===\s*'PARTICIPACION'[\s\S]*?request\('INSCRIPCIONES'\)/);
  assert.match(detail,/tab\s*===\s*'GESTION'[\s\S]*?<OrganizationOpportunityLifecycle/);
  assert.match(detail,/<ConfirmModal/);
});

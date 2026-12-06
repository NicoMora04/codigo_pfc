import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextRetainedTabs, makeTabDeck, tabSlot, deckPosition, previewDeckPosition, resolveDeckDestination, canSlideDeck, canRunDeferredTabRead, shareJsonRead } from '../src/utils/tabDeckUtils.js';
const initial = () => ({ screen:null, session:null, group:null, pages:[], warm:false });
const visit = (screens, session=1) => screens.reduce((state, screen)=>nextRetainedTabs(state,screen,session),initial());
const deck = screens => makeTabDeck(visit(screens),360);
const home='VOLUNTARIO_INICIO', search='VOLUNTARIO_HOME', donate='VOLUNTARIO_DONAR', profile='VOLUNTARIO_PERFIL';
test('lazy mounting retains visited query tabs only, with stable order',()=>{
  const first=visit([home]); assert.deepEqual(first.pages,[home]); assert.equal(first.warm,false);
  const second=nextRetainedTabs(first,search,1); assert.deepEqual(second.pages,[home,search]); assert.equal(second.warm,false);
  const back=nextRetainedTabs(second,home,1); assert.deepEqual(back.pages,[home,search]); assert.equal(back.warm,true);
  assert.equal(nextRetainedTabs(back,home,1),back);
});
test('editable profiles mount only while active and other tabs remain retained',()=>{
  const p=visit([home,search,profile]); assert.deepEqual(p.pages,[home,search,profile]);
  const q=nextRetainedTabs(p,search,1); assert.deepEqual(q.pages,[home,search]);
  assert.equal(nextRetainedTabs(q,profile,1).warm,false);
});
test('organization profile follows the same policy',()=>{
  const p=visit(['ORGANIZACION_INICIO','ORGANIZACION_HOME','ORGANIZACION_PERFIL']);
  assert.deepEqual(nextRetainedTabs(p,'ORGANIZACION_HOME',1).pages,['ORGANIZACION_INICIO','ORGANIZACION_HOME']);
});
test('session and role changes never retain previous users or roles',()=>{
  const a=visit([home,search,donate]);
  assert.deepEqual(nextRetainedTabs(a,home,2).pages,[home]);
  assert.deepEqual(nextRetainedTabs(a,'ADMIN_HOME',1).pages,['ADMIN_HOME']);
  assert.deepEqual(nextRetainedTabs(a,'A01',1).pages,[]);
});
test('secondary screen clears retained panes and return starts fresh',()=>{
  const a=visit([home,search]);const b=nextRetainedTabs(a,'OPORTUNIDAD_DETALLE',1);
  assert.equal(b.group,null);assert.deepEqual(b.pages,[]);assert.equal(nextRetainedTabs(b,search,1).warm,false);
});
test('administrative community subviews occupy one slot and never overlap',()=>{
  const a=visit(['ADMIN_HOME','ADMIN_ORGANIZACIONES','ADMIN_ESTADISTICAS','ADMIN_VOLUNTARIOS']);
  assert.deepEqual(a.pages,['ADMIN_HOME','ADMIN_VOLUNTARIOS','ADMIN_ESTADISTICAS']);
  assert.equal(tabSlot('ADMIN_VOLUNTARIOS'),tabSlot('ADMIN_ORGANIZACIONES'));
  assert.equal(previewDeckPosition(makeTabDeck(nextRetainedTabs(a,'ADMIN_HOME',1),360),'ADMIN_HOME',-130,0),-130);
});
test('disabled mode and invalid geometry do not build a deck',()=>{
  assert.equal(makeTabDeck(nextRetainedTabs(initial(),home,1,false),360),null);
  for(const w of [0,-1,NaN,Infinity])assert.equal(makeTabDeck(visit([home]),w),null);
});
test('track position uses absolute slot offset; no accumulated drift',()=>{
  const d=deck([home,search,donate]);assert.equal(d.trackWidth,1800);assert.equal(deckPosition(d),-720);
  assert.equal(deckPosition(deck([home,search,donate,search])),-360);
});
test('warm neighbor tracks the actual finger and clamps at one page',()=>{
  const d=deck([home,search,home]);assert.equal(previewDeckPosition(d,home,-105,3),-105);
  assert.equal(previewDeckPosition(d,home,-1000,0),-360);
  const b=deck([home,search]);assert.equal(previewDeckPosition(b,search,90,0),-270);
});
test('cold targets, edges, ambiguous motion and editable origins never expose a gap',()=>{
  assert.equal(previewDeckPosition(deck([home]),home,-100,0),0);
  const d=deck([home,search,home]);assert.equal(previewDeckPosition(d,home,100,0),0);
  assert.equal(previewDeckPosition(d,home,-60,100),0);
  const p=deck([home,search,donate,'MIS_INSCRIPCIONES',profile]);assert.equal(previewDeckPosition(p,profile,100,0),-1440);
});
test('only adjacent pages retained in the new deck can animate',()=>{
  const a=visit([home,search,home]); const b=nextRetainedTabs(a,search,1);
  assert.equal(canSlideDeck(makeTabDeck(a,360),makeTabDeck(b,360)),true);
  assert.equal(canSlideDeck(makeTabDeck(a,360),makeTabDeck(nextRetainedTabs(a,donate,1),360)),false);
  assert.equal(canSlideDeck(makeTabDeck(a,360),makeTabDeck(nextRetainedTabs(a,search,2),360)),false);
  assert.equal(canSlideDeck(makeTabDeck(a,360),makeTabDeck(b,400)),false);
});
test('departure from an editable profile does not animate through an empty pane',()=>{
  const a=visit([home,search,'MIS_INSCRIPCIONES',profile]);
  assert.equal(canSlideDeck(makeTabDeck(a,360),makeTabDeck(nextRetainedTabs(a,'MIS_INSCRIPCIONES',1),360)),false);
});
test('equal JSON reuses root and nested data, changes replace only affected values',()=>{
  const previous=[{id:1,name:'a',nested:{n:1}},{id:2,name:'b'}];
  assert.equal(shareJsonRead(previous,JSON.parse(JSON.stringify(previous))),previous);
  const next=shareJsonRead(previous,[{id:1,name:'c',nested:{n:1}},{id:2,name:'b'}]);
  assert.notEqual(next,previous);assert.notEqual(next[0],previous[0]);assert.equal(next[0].nested,previous[0].nested);assert.equal(next[1],previous[1]);
  assert.equal(previous[0].name,'a');assert.equal(next[0].name,'c');
});
test('different fields, order, lengths, null and data types are not treated as equal',()=>{
  const a=[{id:1},{id:2}];
  assert.deepEqual(shareJsonRead(a,[{id:2},{id:1}]),[{id:2},{id:1}]);
  assert.deepEqual(shareJsonRead(a,[]),[]); assert.equal(shareJsonRead(a,null),null);
  assert.deepEqual(shareJsonRead({a:1,b:2},{a:1,c:2}),{a:1,c:2});
  assert.deepEqual(shareJsonRead([1],{a:1}),{a:1});
});
test('deferred read policy rejects wrong screen, wrong session and transitions',()=>{
  const t={screen:home,session:1};assert.equal(canRunDeferredTabRead(t,home,1,false),true);
  assert.equal(canRunDeferredTabRead(t,search,1,false),false);assert.equal(canRunDeferredTabRead(t,home,2,false),false);
  assert.equal(canRunDeferredTabRead(t,home,1,true),false);
});
// Execute the exact navigation delay helper from App, with controllable timers.
const app=readFileSync(new URL('../App.js',import.meta.url),'utf8');
function delayRuntime({warm=true}={}){
  const start=app.indexOf('const esperarLecturaPestana =');const end=app.indexOf('const prepararScrollPestana =',start);
  assert.ok(start>=0&&end>start);let fire;
  const env={versionSesionRef:{current:1},navigationReadTicket:{current:0},Platform:{OS:'android'},retainedTabs:{pages:warm?[search]:[]},
    navegacionEpochRef:{current:5},pantallaAdminRef:{current:home},transicionSesionRef:{current:false},canRunDeferredTabRead,TAB_READ_DELAY_MS:240,
    setTimeout:fn=>{fire=fn;}};
  const read=new Function(...Object.keys(env),app.slice(start,end)+'\nreturn esperarLecturaPestana;')(...Object.values(env));
  return {env,read,finish:()=>{env.pantallaAdminRef.current=search;env.navegacionEpochRef.current=6;fire();},fire:()=>fire()};
}
test('deferred read runs after the expected tab commit',async()=>{
  const r=delayRuntime();const ref={current:9};const p=r.read(search,[ref]);r.finish();assert.equal(await p,true);
});
test('deferred read is dropped after a newer refresh or mutation generation',async()=>{
  const r=delayRuntime();const ref={current:9};const p=r.read(search,[ref]);ref.current++;r.finish();assert.equal(await p,false);
});
test('deferred read is dropped after leaving and returning, even to same tab',async()=>{
  const r=delayRuntime();const p=r.read(search);r.env.pantallaAdminRef.current=search;r.env.navegacionEpochRef.current=8;r.fire();assert.equal(await p,false);
});
test('deferred read cannot cross sessions or a newer ticket',async()=>{
  const a=delayRuntime();const p=a.read(search);a.env.versionSesionRef.current++;a.finish();assert.equal(await p,false);
  const b=delayRuntime();const q=b.read(search);b.env.navigationReadTicket.current++;b.finish();assert.equal(await q,false);
});
test('cold tab reads do not wait for a transition timer',async()=>{
  const r=delayRuntime({warm:false});assert.equal(await r.read(search),true);
});

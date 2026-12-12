import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {allowPortalReveal, observePortalReveal, REVEAL_SELECTOR, revealDelay} from '../../src/utils/portalReveal.js'
import {getCategoryVisual} from '../../src/components/ui/categoryVisuals.js'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
function harness({reduced=false}={}) {
  const nodes=[], events=new Map(), attributes=new Map(), timers=new Map(), windowEvents=new Map()
  let io, mo, motionHandler, next=0
  const motion={matches:reduced,addEventListener:(name,fn)=>{motionHandler=fn},removeEventListener:()=>{motionHandler=null}}
  class IO {constructor(cb,options){this.cb=cb;this.options=options;this.targets=new Set();io=this} observe(el){this.targets.add(el)} unobserve(el){this.targets.delete(el)} disconnect(){this.targets.clear();this.disconnected=true} enter(el,isIntersecting=true){this.cb([{target:el,isIntersecting}])}}
  class MO {constructor(cb){this.cb=cb;mo=this} observe(){} disconnect(){this.disconnected=true}}
  const root={ownerDocument:{activeElement:null},contains:el=>nodes.includes(el),querySelectorAll:()=>nodes.slice(),addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)}
  function add(top=900,kind='card',siblings=nodes){const styles=new Map();const el={top,nodeType:1,parentElement:{children:siblings},contains:other=>other===el,setAttribute:(key,value)=>attributes.set(el,value),removeAttribute:()=>attributes.delete(el),style:{setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k)},styles,getBoundingClientRect:()=>({top:el.top,bottom:el.top+150}),matches:selector=>selector===REVEAL_SELECTOR || (kind==='title' && selector.includes(':is(h2,h3)')) || (kind==='subtitle' && selector.includes('.gv-section-header p')),querySelectorAll:()=>[]};nodes.push(el);if(siblings!==nodes)siblings.push(el);return el}
  const environment={IntersectionObserver:IO,MutationObserver:MO,innerHeight:700,matchMedia:()=>motion,addEventListener:(name,fn)=>windowEvents.set(name,fn),removeEventListener:name=>windowEvents.delete(name),requestAnimationFrame:fn=>{timers.set(++next,fn);return next},cancelAnimationFrame:id=>timers.delete(id)}
  return {root,add,attributes,events,nodes,environment,windowEvents,get io(){return io},get mo(){return mo},reduce:()=>motionHandler?.({matches:true}),scroll:()=>{windowEvents.get('scroll')?.();for(const [id,fn] of timers){timers.delete(id);fn()}}}
}
test('prepara fuera de pantalla sin parpadeo, revela una sola vez y recupera hover',()=>{
  const h=harness(),visible=h.add(20),a=h.add(),b=h.add(),stop=observePortalReveal(h.root,{environment:h.environment});assert.equal(h.attributes.has(visible),false);assert.equal(h.attributes.get(a),'pending');assert.equal(h.attributes.get(b),'pending');h.io.enter(a,false);assert.equal(h.attributes.get(a),'pending');h.io.enter(a);h.io.enter(b);assert.equal(h.attributes.get(a),'entering');assert.equal(h.attributes.get(b),'entering');h.events.get('animationend')({animationName:'gv-scroll-reveal',target:a});assert.equal(h.attributes.has(a),false);h.io.enter(a,false);h.io.enter(a);assert.equal(h.attributes.has(a),false);stop();assert.equal(h.attributes.size,0);assert.equal(h.io.disconnected,true);assert.equal(h.mo.disconnected,true);assert.equal(h.events.size,0);assert.equal(h.windowEvents.size,0)
})
test('resultados asíncronos, tarjetas retiradas y foco no dejan contenido oculto',()=>{
  const h=harness(),visible=h.add(20),later=h.add(),stop=observePortalReveal(h.root,{environment:h.environment});assert.equal(h.io.targets.has(visible),false);assert.equal(h.io.targets.has(later),true);const added=h.add(30);h.mo.cb([{addedNodes:[added],removedNodes:[]}]);assert.equal(h.attributes.get(added),'pending');h.io.enter(added);assert.equal(h.attributes.get(added),'entering');h.events.get('focusin')({target:added});assert.equal(h.attributes.has(added),false);const keyboard=h.add();h.mo.cb([{addedNodes:[keyboard],removedNodes:[]}]);h.events.get('focusin')({target:keyboard});assert.equal(h.attributes.has(keyboard),false);h.nodes.splice(h.nodes.indexOf(later),1);h.mo.cb([{addedNodes:[],removedNodes:[later]}]);assert.equal(h.io.targets.has(later),false);assert.equal(h.attributes.has(later),false);assert.doesNotMatch(REVEAL_SELECTOR,/leaflet|map-panel|gv-app-phone/);stop()
})
test('sin observadores o con movimiento reducido el contenido permanece visible; cambio de preferencia limpia',()=>{
  const reduced=harness({reduced:true});reduced.add();assert.equal(observePortalReveal(reduced.root,{environment:reduced.environment}),undefined);assert.equal(reduced.io,undefined);const h=harness(),a=h.add(),b=h.add();assert.equal(observePortalReveal(h.root,{environment:{}}),undefined);observePortalReveal(h.root,{environment:h.environment});h.io.enter(a);assert.equal(h.attributes.get(b),'pending');h.reduce();assert.equal(h.attributes.size,0);assert.equal(h.io.disconnected,true)
})
test('paleta de siete categorías y superficies diferenciadas sin cambiar rutas ni formularios',()=>{
  const css=read('src/styles/portal-refinement.css'),ui=read('src/components/ui/PortalUI.jsx'),layout=read('src/components/AppLayout.jsx');for(const name of ['Educación','Salud','Medio ambiente','Animales','Asistencia social','Eventos solidarios','Alimentos y donaciones'])assert.ok(css.includes(`data-gv-category="${getCategoryVisual(name).imageKey}"`),name);assert.equal(getCategoryVisual('desconocida').imageKey,'general');assert.match(ui,/data-gv-category=\{getCategoryVisual/);assert.match(css,/gv-help-card:nth-child\(3\)/);assert.match(css,/gv-hero-submit\{background:#f4b942/);assert.match(css,/gv-directory \.panel\.filters/);assert.match(css,/padding-block:clamp/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/max-width:700px/);assert.match(layout,/observePortalReveal/);assert.match(layout,/if \(!allowPortalReveal/);assert.match(layout,/\[location.pathname, location.hash, location.search, location.key\]/)
})


test('activación tardía con opacidad inicial cero, tiempos largos y montaje antes de pintar',()=>{
  const h=harness();h.add();const stop=observePortalReveal(h.root,{environment:h.environment});assert.equal(h.io.options.rootMargin,'0px 0px -98px 0px');assert.equal(h.io.options.threshold,0);stop();const css=read('src/styles/portal-refinement.css'),layout=read('src/components/AppLayout.jsx');assert.match(css,/data-gv-reveal="pending"\]\{opacity:0/);assert.match(css,/from\{opacity:0;transform:translateY/);assert.match(css,/gv-scroll-reveal 1\.15s/);assert.match(css,/animation-duration:\.85s/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(layout,/useLayoutEffect\(\(\) => \{[\s\S]*?return observePortalReveal/)
})
test('título, subtítulo y tarjetas escalonados por separado, sin retraso ilimitado',()=>{
  const h=harness(),header=[],cards=[],title=h.add(900,'title',header),subtitle=h.add(950,'subtitle',header),items=Array.from({length:6},()=>h.add(1000,'card',cards));assert.equal(revealDelay(title),0);assert.equal(revealDelay(subtitle),160);assert.deepEqual(items.map(revealDelay),[320,470,620,770,770,770]);const stop=observePortalReveal(h.root,{environment:h.environment});for(const el of [title,subtitle,...items])h.io.enter(el);assert.equal(title.styles.get('--gv-reveal-delay'),'0ms');assert.equal(subtitle.styles.get('--gv-reveal-delay'),'160ms');assert.equal(items[2].styles.get('--gv-reveal-delay'),'620ms');stop()
})
test('scroll rápido y regreso no repiten animación, incluso tras reiniciar el efecto',()=>{
  const h=harness(),a=h.add(),b=h.add();let stop=observePortalReveal(h.root,{environment:h.environment});h.io.enter(a);h.events.get('animationend')({animationName:'gv-scroll-reveal',target:a});b.top=-200;h.scroll();assert.equal(h.attributes.has(b),false);a.top=900;b.top=900;h.io.enter(a);h.io.enter(b);assert.equal(h.attributes.size,0);stop();stop=observePortalReveal(h.root,{environment:h.environment});assert.equal(h.io.targets.size,0);assert.equal(h.attributes.size,0);stop()
})


test('solo Inicio una vez por sesión; directorio, filtros, retorno y remontaje sin animación', async()=>{
  const storage = new Map(), env = {sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}
  const ref = {current:null}, home={pathname:'/',key:'home'}, directory={pathname:'/organizaciones',key:'directory'}
  assert.equal(allowPortalReveal(home,ref,env),true)
  assert.equal(allowPortalReveal(home,ref,env),true) // StrictMode effect replay
  assert.equal(allowPortalReveal(directory,ref,env),false)
  assert.equal(allowPortalReveal({...directory,search:'?nombre=cruz',key:'filter'},ref,env),false)
  assert.equal(allowPortalReveal({pathname:'/organizaciones/id/123',key:'detail'},ref,env),false)
  assert.equal(allowPortalReveal(directory,ref,env),false)
  assert.equal(allowPortalReveal(home,ref,env),false)
  assert.equal(allowPortalReveal(home,{current:null},env),false)
  assert.equal(allowPortalReveal({...home,hash:'#gv-home-app'},ref,env),false)
  // Fresh module simulates a reload: tab storage survives, not the JS memory.
  const fresh = await import('../../src/utils/portalReveal.js?reload-test')
  assert.equal(fresh.allowPortalReveal(home,{current:null},env),false)
  assert.equal(fresh.allowPortalReveal(directory,{current:null},env),false)
  assert.deepEqual([...storage.keys()],['gv:portal-reveal:v1:/'])
})
test('nueva sesión, acceso por ancla y almacenamiento bloqueado',async()=>{
  const fresh=await import('../../src/utils/portalReveal.js?new-session-test')
  const env={get sessionStorage(){throw new Error('blocked')}}
  const ref={current:null}
  assert.equal(fresh.allowPortalReveal({pathname:'/acceso-organizacion',key:'login'},ref,env),false)
  assert.equal(fresh.allowPortalReveal({pathname:'/',hash:'#gv-home-faq',key:'anchor'},ref,env),false)
  assert.equal(fresh.allowPortalReveal({pathname:'/',key:'home'},ref,env),false)
  assert.equal(fresh.allowPortalReveal({pathname:'/organizaciones',key:'directory'},ref,env),false)
  assert.equal(fresh.allowPortalReveal({pathname:'/organizaciones',key:'directory2'},ref,env),false)
})

 test('MF-04.5: entrada directa al directorio no consume la primera visita a Inicio',async()=>{
  const fresh=await import('../../src/utils/portalReveal.js?directory-first-mf045')
  const storage=new Map(),env={sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}
  const ref={current:null}
  for(const search of ['', '?nombre=cruz', '?id_tipo_actividad=2']) assert.equal(fresh.allowPortalReveal({pathname:'/organizaciones',search,key:search},ref,env),false)
  assert.equal(storage.size,0)
  assert.doesNotMatch(fresh.REVEAL_SELECTOR,/gv-directory|org-card|results-list/)
  assert.ok(fresh.REVEAL_SELECTOR.split(', ').every(selector=>selector.startsWith('.gv-home-ambient ')))
  assert.equal(fresh.allowPortalReveal({pathname:'/',key:'first-home'},ref,env),true)
  assert.equal(fresh.allowPortalReveal({pathname:'/organizaciones',key:'return-directory'},ref,env),false)
  assert.equal(fresh.allowPortalReveal({pathname:'/',key:'first-home'},ref,env),false)
})

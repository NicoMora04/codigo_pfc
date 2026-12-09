import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const screen = read('src/screens/MiOrganizacionScreen.js');
const app = read('App.js');
const source = screen.slice(screen.indexOf('const obtenerAccesosPublicos ='),screen.indexOf('export default function'));
const access = new Function(`${source}\nreturn obtenerAccesosPublicos;`)();
test('pending cannot access web even with stale published profile',()=>{
  assert.deepEqual(access('PENDIENTE',{estado_publicacion:'PUBLICADO',slug:'a'},true),{habilitado:false,etiqueta:'Requiere verificación',visible:false});
});
test('unconfirmed read is not missing profile',()=>{
  assert.deepEqual(access('VERIFICADA',null,false),{habilitado:true,etiqueta:'Estado no disponible',visible:false});
  assert.equal(access('VERIFICADA',{estado_publicacion:'PUBLICADO',slug:'a'},false).visible,false);
});
test('confirmed missing profile permits creation',()=>{
  assert.deepEqual(access('VERIFICADA',null,true),{habilitado:true,etiqueta:'Sin crear',visible:false});
});
test('only published profile with slug exposes public URL',()=>{
  for(const state of ['BORRADOR','OCULTO','NO_PUBLICADO','DESCONOCIDO']) assert.equal(access('VERIFICADA',{estado_publicacion:state,slug:'a'},true).visible,false);
  assert.equal(access('VERIFICADA',{estado_publicacion:'PUBLICADO'},true).visible,false);
  assert.equal(access('VERIFICADA',{estado_publicacion:'PUBLICADO',slug:'a'},true).visible,true);
});
test('reputation stays independent and moderation notice remains',()=>{
  assert.match(screen,/title="Mi reputación"[\s\S]*?onPress=\{alternarSeccionReputacion\}/);
  assert.match(screen,/perfilPublicoConsultado && <PerfilOcultoNotice/);
  assert.match(screen,/accesosPublicos.visible && <ProfileActionRow/);
  assert.match(screen,/abrirPortal\('\/mi-perfil'\)/);
});
test('expected verification rejection does not suppress other errors',()=>{
  const block=app.slice(app.indexOf('const cargarPerfilPublicoOrganizacion ='),app.indexOf('const cargarReputacionOrganizacion ='));
  assert.match(block,/error.response\?\.status === 403 &&\s*error.response\?\.data\?\.error === 'La organización debe estar verificada para realizar esta acción'\) return false;/);
  assert.match(block,/showAlert\(\s*'error',\s*'No se pudo cargar el perfil público'/);
  assert.match(app,/perfilPublicoConsultado=\{lecturaDisponible\('cargarPerfilPublicoOrganizacion'\)\}/);
});

test('organization reputation expands in place using volunteer component and animation',()=>{
  assert.match(screen,/expanded=\{reputacionVisible\}/);
  assert.match(screen,/reputacionVisible && \([\s\S]*?transitionKey="reputacion-expandida" direction="up" duration=\{220\} offset=\{5\}/);
  assert.match(screen,/<ReputationSection resumen=\{resumenReputacion\} valoraciones=\{valoracionesReputacion\}/);
  assert.match(screen,/onRetry=\{onCargarReputacion\}/);
  assert.doesNotMatch(app,/ORGANIZACION_REPUTACION/);
});
test('ratings retain anonymity and activity, comment, score and date',()=>{
  const code=screen.slice(screen.indexOf('const valoracionesReputacion ='),screen.indexOf('const alternarSeccionReputacion ='));
  const map=new Function('reputacion',code+'return valoracionesReputacion;');
  assert.deepEqual(map({calificaciones:[{id_calificacion:1,oportunidad_titulo:'Actividad',puntuacion:4,comentario:'Bien',creada_en:'2026-12-08',voluntario_nombre:'Privado'}]}),[{id:1,authorName:'Voluntario anónimo',activityName:'Actividad',rating:4,comment:'Bien',date:'2026-12-08'}]);
  assert.deepEqual(map(null),[]);
});
test('reputation loader deduplicates and protects session; error remains inline',async()=>{
  const code=app.slice(app.indexOf('const cargarReputacionOrganizacion ='),app.indexOf('// CARGAR ORGANIZACIONES PARA DONACIÓN'));
  const ref={current:null}; let active=true, data=null, error=null, busy=false, resolve, reject;
  const load=new Function('capturarContextoSesion','contextoSesionVigente','consultaReputacionOrganizacionRef','setLoadingReputacionOrganizacion','setErrorReputacionOrganizacion','obtenerToken','obtenerMiReputacionOrganizacion','setReputacionOrganizacion','esErrorSesionGestionado',code+'return cargarReputacionOrganizacion;')(()=>({}),()=>active,ref,v=>busy=v,v=>error=v,async()=> 'token',()=>new Promise((a,b)=>{resolve=a;reject=b;}),v=>data=v,()=>false);
  const first=load(); await Promise.resolve(); assert.equal(busy,true); assert.equal(await load(),false);
  resolve({resumen:{cantidad:0},calificaciones:[]}); assert.equal(await first,true); assert.equal(busy,false); assert.equal(data.resumen.cantidad,0);
  const failed=load(); await Promise.resolve(); reject(new Error('offline')); assert.equal(await failed,false); assert.match(error,/intentá nuevamente/); assert.equal(data.resumen.cantidad,0);
  const stale=load(); await Promise.resolve(); active=false; resolve({resumen:{cantidad:2},calificaciones:[]}); assert.equal(await stale,false); assert.equal(data.resumen.cantidad,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readKey, hasReusableRead, nextTabVisit } from '../src/utils/navigationPerformance.js';
import { shareJsonRead } from '../src/utils/tabDeckUtils.js';
import {
  esErrorSesionGestionado
} from '../src/utils/sessionErrors.js';

const init = () => ({ session: null, screen: null, visited: [], revisit: false });
test('first visit animates; returning to a tab skips repeated entrance', () => {
  let v = nextTabVisit(init(), 'VOLUNTARIO_INICIO', 1, true);
  assert.equal(v.revisit, false);
  v = nextTabVisit(v, 'VOLUNTARIO_HOME', 1, true);
  assert.equal(v.revisit, false);
  v = nextTabVisit(v, 'VOLUNTARIO_INICIO', 1, true);
  assert.equal(v.revisit, true);
  assert.equal(nextTabVisit(v, v.screen, 1, true), v);
});
test('session change and login clear visits; login render stabilizes', () => {
  let v = nextTabVisit(init(), 'ADMIN_HOME', 3, true);
  v = nextTabVisit(v, 'A01', 3, false);
  assert.deepEqual(v.visited, []);
  assert.equal(nextTabVisit(v, 'A01', 3, false), v);
  assert.equal(nextTabVisit(v, 'ADMIN_HOME', 4, true).revisit, false);
});
test('secondary screens never get tab animation suppression', () => {
  let v = nextTabVisit(init(), 'VOLUNTARIO_HOME', 1, true);
  v = nextTabVisit(v, 'OPORTUNIDAD_DETALLE', 1, false);
  assert.equal(v.revisit, false);
  assert.deepEqual(v.visited, ['VOLUNTARIO_HOME']);
  assert.equal(nextTabVisit(v, 'VOLUNTARIO_HOME', 1, true).revisit, true);
});
test('same filters with different object property order reuse confirmed results', () => {
  const a = { nombre: 'A', geo: { lat: 1, lon: 2 }, estado: undefined };
  const b = { geo: { lon: 2, lat: 1 }, nombre: 'A' };
  assert.equal(readKey(1, a), readKey(1, b));
  assert.equal(hasReusableRead(readKey(1,a), 1,b), true);
});
test('different filters, locations, and dates do not reuse results', () => {
  for (const [a,b] of [[{nombre:'a'},{nombre:'b'}], [{lat:1},{lat:2}], ['TODAS','PENDIENTE'], [new Date('2026-12-01'),new Date('2026-12-02')]]) {
    assert.equal(hasReusableRead(readKey(2,a),2,b),false);
  }
});
test('confirmation belongs to exactly one session, even for an empty list', () => {
  assert.equal(hasReusableRead(readKey(7),7),true);
  assert.equal(hasReusableRead(readKey(7),8),false);
  assert.equal(hasReusableRead(undefined,7),false);
});

// Execute the actual loader functions from App.js with simulated service/state dependencies.
// This is not a mounted React or Android integration test.
const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
function extract(name,next,environment) {
  const begin = app.indexOf(`const ${name} =`);
  const end = app.indexOf(`const ${next} =`,begin+1);
  assert.ok(begin>=0&&end>begin);
  return new Function(...Object.keys(environment), `${app.slice(begin,end)}\nreturn ${name};`)(...Object.values(environment));
}
const deferred = () => { let resolve, reject; const promise = new Promise((a,b)=>{resolve=a;reject=b;}); return {promise,resolve,reject}; };
const tick = () => new Promise(resolve => setImmediate(resolve));

function runtime() {

  const state = {
    results: [],
    loading: false,
    screen: 'ORGANIZACION_INICIO',
    filter: 'TODAS',
    confirmations: [],
    alerts: []
  };

  const versionSesionRef = {
    current: 1
  };

  const transicionSesionRef = {
    current: false
  };

  // Simular la referencia estable del gestor de sesiones.

  const referenciaSesionRef = {
    current: 'session-ref:test-session-1'
  };

  const capturarContextoSesion = () => ({

    version: versionSesionRef.current,

    referencia: referenciaSesionRef.current

  });

  const contextoSesionVigente = contexto => (

    Boolean(contexto?.referencia) &&

    contexto.version === versionSesionRef.current &&

    !transicionSesionRef.current &&

    contexto.referencia === referenciaSesionRef.current

  );

  const debeDescartarErrorSesion = (error, contexto) => (

    !contextoSesionVigente(contexto) ||

    esErrorSesionGestionado(error)

  );

  const base = {

    shareJsonRead,

    versionSesionRef,

    transicionSesionRef,

    capturarContextoSesion,

    contextoSesionVigente,

    debeDescartarErrorSesion,

    esErrorSesionGestionado,

    obtenerToken: async () =>
      referenciaSesionRef.current,

    eliminarToken: async () => {},

    setCurrentScreen: x =>
      state.screen = x,

    showAlert: (...x) =>
      state.alerts.push(x),

    confirmarLectura: (...x) =>
      state.confirmations.push(x),

    setLecturasConfirmadas: () => {}

  };

  return {

    state,

    base,

    versionSesionRef,

    transicionSesionRef,

    referenciaSesionRef

  };

}

function org(service) {
  const rt=runtime(),{state,base}=rt;
  rt.load=extract('cargarOportunidades','abrirGestionInscripciones',{
    ...base, solicitudOportunidadesOrgRef:{current:0}, consultaNormalOportunidadesOrgRef:{current:null}, setLoadingConsultaOportunidadesOrg:x=>state.loading=x, setErrorInicioOrg:x=>state.homeError=x,
    obtenerMisOportunidades:service,setOportunidades:x=>state.results=typeof x==='function'?x(state.results):x,setTiposActividad:()=>{},setOportunidadEditando:()=>{},
  });
  return rt;
}
test('organization reads retain data while refreshing and use their own loading flag', async()=>{
  const pending=deferred(),rt=org(()=>pending.promise);rt.state.results=[{id:1}];
  const p=rt.load();await tick();assert.equal(rt.state.loading,true);assert.deepEqual(rt.state.results,[{id:1}]);
  pending.resolve({oportunidades:[{id:2}]});await p;
  assert.deepEqual(rt.state.results,[{id:2}]);assert.equal(rt.state.loading,false);assert.equal(rt.state.confirmations.length,1);
});
test('older organization read cannot overwrite the latest result',async()=>{
  const a=deferred(),b=deferred();let i=0;const rt=org(()=>[a,b][i++].promise);
  const p=rt.load();await tick();const q=rt.load();await tick();
  a.resolve({oportunidades:['obsolete']});await p;assert.equal(rt.state.loading,true);assert.deepEqual(rt.state.results,[]);
  b.resolve({oportunidades:['current']});await q;assert.deepEqual(rt.state.results,['current']);assert.equal(rt.state.loading,false);
});
test('organization response after logout cannot restore previous data',async()=>{
  const pending=deferred(),rt=org(()=>pending.promise);const p=rt.load();await tick();rt.versionSesionRef.current++;
  pending.resolve({oportunidades:['private']});await p;assert.deepEqual(rt.state.results,[]);assert.equal(rt.state.confirmations.length,0);
});
test('organization 403 removes previous opportunities and preserves existing empty state policy',async()=>{
  const rt=org(async()=>{throw {response:{status:403}}});rt.state.results=['old'];await rt.load();
  assert.deepEqual(rt.state.results,[]);assert.equal(rt.state.loading,false);assert.equal(rt.state.homeError,true);
});

test(
  'organization response cannot overwrite data after session identity changes',
  async () => {

    const pending = deferred();

    const rt = org(() => pending.promise);

    const p = rt.load();

    await tick();

    rt.referenciaSesionRef.current =
      'session-ref:test-session-2';

    pending.resolve({

      oportunidades: ['private-old-session']

    });

    await p;

    assert.deepEqual(
      rt.state.results,
      []
    );

    assert.equal(
      rt.state.confirmations.length,
      0
    );

    assert.equal(
      rt.state.alerts.length,
      0
    );

  }
);
test(
  'organization read does not start during session transition',
  async () => {

    let consultas = 0;

    const rt = org(async () => {

      consultas += 1;

      return {
        oportunidades: []
      };

    });

    rt.transicionSesionRef.current = true;

    const resultado = await rt.load();

    assert.equal(
      resultado,
      false
    );

    assert.equal(
      consultas,
      0
    );

    assert.equal(
      rt.state.loading,
      false
    );

  }
);
test(
  'managed session error does not trigger duplicate organization alerts',
  async () => {

    const rt = org(async () => {

      throw {

        codigo: 'SESION_FINALIZADA'

      };

    });

    rt.state.results = [
      { id: 1 }
    ];

    const resultado = await rt.load();

    assert.equal(
      resultado,
      false
    );

    assert.equal(
      rt.state.alerts.length,
      0
    );

    assert.equal(
      rt.state.confirmations.length,
      0
    );

    assert.equal(
      rt.state.loading,
      false
    );

    assert.deepEqual(
      rt.state.results,
      [{ id: 1 }]
    );

  }
);

function donations(service) {
  const rt = runtime();
  const { state, base } = rt;

  rt.load = extract('cargarDonacionesRecibidas', 'cargarDetalleDonacionRecibida', {
    ...base,
    readKey,
    solicitudDonacionesRecibidasRef: { current: 0 },
    estadoFiltroDonacionesRecibidas: 'TODAS',
    setConsultaDonacionesRecibidasActiva: x => state.active = x,
    setLoadingDonacionesRecibidas: x => state.loading = x,
    setErrorListadoRecibido: x => state.error = x,
    obtenerDonacionesRecibidas: service,
    setDonacionesRecibidas: x => state.results = typeof x === 'function'
      ? x(state.results)
      : x,
    setEstadoFiltroDonacionesRecibidas: x => state.filter = x,
  });

  return rt;
}

test('donations only confirm the new filter after its response succeeds', async () => {
  const pending = deferred();
  const rt = donations(() => pending.promise);
  rt.state.results = ['old'];

  const p = rt.load('PENDIENTE');
  await tick();
  assert.equal(rt.state.filter, 'TODAS');
  assert.equal(rt.state.active, readKey(1, 'PENDIENTE'));

  pending.resolve({ donaciones: ['new'] });
  await p;
  assert.equal(rt.state.filter, 'PENDIENTE');
  assert.deepEqual(rt.state.results, ['new']);
  assert.equal(rt.state.error, null);
});

test('older donations filter cannot overwrite newer filter', async () => {
  const a = deferred();
  const b = deferred();
  const rt = donations((token, filter) => filter === 'TODAS' ? a.promise : b.promise);

  const p = rt.load('TODAS');
  await tick();
  const q = rt.load('PENDIENTE');
  await tick();
  b.resolve({ donaciones: ['new'] });
  await q;
  a.resolve({ donaciones: ['old'] });
  await p;

  assert.equal(rt.state.filter, 'PENDIENTE');
  assert.deepEqual(rt.state.results, ['new']);
});

test('failed donations filter keeps prior result and its corresponding filter', async () => {
  const rt = donations(async () => { throw Error('network'); });
  rt.state.results = ['old'];
  await rt.load('PENDIENTE');

  assert.deepEqual(rt.state.results, ['old']);
  assert.equal(rt.state.filter, 'TODAS');
  assert.equal(rt.state.loading, false);
  // El nuevo diseño presenta el error dentro del listado, no en una alerta.
  assert.equal(rt.state.error, 'Ocurrió un error al consultar las donaciones recibidas.');
  assert.equal(rt.state.alerts.length, 0);
});

test('donations from previous session are not committed',async()=>{
  const p=deferred(),rt=donations(()=>p.promise);const work=rt.load('TODAS');await tick();rt.versionSesionRef.current++;
  p.resolve({donaciones:['private']});await work;assert.deepEqual(rt.state.results,[]);
});

 test('failed organization read flags the dashboard without discarding confirmed data', async()=>{
  const rt=org(async()=>{throw new Error('offline')}); rt.state.results=[{id:1}];
  assert.equal(await rt.load(),false); assert.equal(rt.state.homeError,true); assert.deepEqual(rt.state.results,[{id:1}]);
});

test('F3C17 silent read updates without loading or alerts', async()=>{
  const pending=deferred(),rt=org(()=>pending.promise);rt.state.results=['old'];
  const p=rt.load({silenciosa:true});await tick();assert.equal(rt.state.loading,false);
  assert.deepEqual(rt.state.results,['old']);pending.resolve({oportunidades:['new']});
  assert.equal(await p,true);assert.deepEqual(rt.state.results,['new']);assert.equal(rt.state.alerts.length,0);
});
test('F3C17 silent error preserves confirmed data and does not alert',async()=>{
  const rt=org(async()=>{throw new Error('offline')});rt.state.results=['old'];
  assert.equal(await rt.load({silenciosa:true}),false);assert.deepEqual(rt.state.results,['old']);
  assert.equal(rt.state.alerts.length,0);assert.equal(rt.state.loading,false);
});
test('F3C17 silent read cannot displace an active normal read',async()=>{
  const pending=deferred();let calls=0;const rt=org(()=>{calls++;return pending.promise});
  const p=rt.load();await tick();assert.equal(await rt.load({silenciosa:true}),false);assert.equal(calls,1);
  pending.resolve({oportunidades:['normal']});assert.equal(await p,true);assert.deepEqual(rt.state.results,['normal']);
});
test('F3C17 normal read supersedes a pending silent read',async()=>{
  const a=deferred(),b=deferred();let calls=0;const rt=org(()=>[a,b][calls++].promise);
  const p=rt.load({silenciosa:true});await tick();const q=rt.load();await tick();
  b.resolve({oportunidades:['new']});assert.equal(await q,true);a.resolve({oportunidades:['old']});
  assert.equal(await p,false);assert.deepEqual(rt.state.results,['new']);
});
test('F3C17 invalidated silent context discards its result',async()=>{
  const pending=deferred(),rt=org(()=>pending.promise);let active=true;rt.state.results=['old'];
  const p=rt.load({silenciosa:true,sigueVigente:()=>active});await tick();active=false;
  pending.resolve({oportunidades:['stale']});assert.equal(await p,false);assert.deepEqual(rt.state.results,['old']);
});

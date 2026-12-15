// Simulación aislada del hook, con APIs nativas y ciclo de hooks simulados.
// No reemplaza pruebas de arbitraje táctil/Metro en un dispositivo Android.
// Node >= 22.15 (el entorno del proyecto usa Node 24).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { nextRetainedTabs, makeTabDeck } from '../src/utils/tabDeckUtils.js';

const hookUrl = new URL('../src/hooks/useSwipeNavigation.js', import.meta.url).href;
const utilsUrl = new URL('../src/utils/swipeNavigationUtils.js', import.meta.url).href;
const mockKey = '__voluntariadoSwipeTestRuntime';
const ref = `globalThis.${mockKey}`;
const moduleUrl = code => 'data:text/javascript,' + encodeURIComponent(code);
const mockedReact = moduleUrl(`
  export const useRef = (...a) => ${ref}.react.useRef(...a);
  export const useEffect = (...a) => ${ref}.react.useEffect(...a);
  export const useLayoutEffect = (...a) => ${ref}.react.useLayoutEffect(...a);
`);
const mockedNative = moduleUrl(`
  const proxy = name => new Proxy({}, {get: (_, key) => ${ref}.rn[name][key]});
  export const Animated = proxy('Animated');
  export const AppState = proxy('AppState');
  export const Easing = proxy('Easing');
  export const Keyboard = proxy('Keyboard');
  export const PanResponder = proxy('PanResponder');
  export const Platform = proxy('Platform');
  export const useWindowDimensions = () => ${ref}.rn.useWindowDimensions();
`);
const mockedMotion = moduleUrl(`export default () => ${ref}.reduceMotion;`);
const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === hookUrl) {
      const url = {react: mockedReact, 'react-native': mockedNative,
        './useReducedMotion': mockedMotion, '../utils/swipeNavigationUtils': utilsUrl}[specifier];
      if (url) return { url, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
const oldRAF = globalThis.requestAnimationFrame;
const oldCancelRAF = globalThis.cancelAnimationFrame;
globalThis.requestAnimationFrame = cb => globalThis[mockKey].requestFrame(cb);
globalThis.cancelAnimationFrame = id => globalThis[mockKey].cancelFrame(id);
const { default: useSwipeNavigation } = await import(hookUrl);
after(() => {
  loader.deregister();
  if (oldRAF === undefined) delete globalThis.requestAnimationFrame;
  else globalThis.requestAnimationFrame = oldRAF;
  if (oldCancelRAF === undefined) delete globalThis.cancelAnimationFrame;
  else globalThis.cancelAnimationFrame = oldCancelRAF;
  delete globalThis[mockKey];
});

let activeRuntime = null;
function setup({ screen = 'VOLUNTARIO_INICIO', reduceMotion = false, onNavigate, persistent = false, prepared = [] } = {}) {
  let slots = [], cursor = 0, effects = [], layout = [], id = 0;
  const frames = new Map();
  let appListener = null, blocked = false, keyboard = false, enabled = true;
  const version = { current: 10 }, actions = [], animations = [];
  const same = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  function useRef(value) {
    const i = cursor++;
    if (!slots[i]) slots[i] = { current: value };
    return slots[i];
  }
  function useEff(queue, fn, deps) {
    const i = cursor++, prev = slots[i];
    if (deps === undefined || !prev || !same(prev.deps, deps)) {
      queue.push(() => { prev?.cleanup?.(); slots[i] = { deps, cleanup: fn() }; });
    }
  }
  const react = {
    useRef,
    useEffect: (fn, deps) => useEff(effects, fn, deps),
    useLayoutEffect: (fn, deps) => useEff(layout, fn, deps),
  };
  class Value {
    constructor(value) { this.value = value; }
    setValue(value) { this.value = value; }
    stopAnimation() {}
  }
  const rn = {
    Animated: { Value, timing: (value, options) => ({
      start: cb => {
        animations.push({ from: value.value, to: options.toValue, duration: options.duration });
        value.setValue(options.toValue);
        cb?.({ finished: true });
      }, stop() {},
    }) },
    AppState: { currentState: 'active', addEventListener: (_, fn) => {
      appListener = fn; return { remove() {} };
    } },
    Easing: { out: x => x, cubic: x => x },
    Keyboard: { isVisible: () => keyboard },
    PanResponder: { create: config => ({ panHandlers: config }) },
    Platform: { OS: 'android' },
    useWindowDimensions: () => ({ width: 360 }),
  };
  globalThis[mockKey] = {
    react, rn, reduceMotion,
    requestFrame: cb => { frames.set(++id, cb); return id; },
    cancelFrame: id => frames.delete(id),
  };
  let result, beforeLayout, resetKey = 0;
  let deckState = { screen:null, session:null, group:null, pages:[], warm:false };
  if (persistent) for (const page of prepared) deckState = nextRetainedTabs(deckState,page,version.current);
  function render(next = screen) {
    screen = next; cursor = 0; layout = []; effects = [];
    if (persistent) deckState = nextRetainedTabs(deckState,screen,version.current);
    result = useSwipeNavigation({ screen, sessionVersion: version, enabled,
      deck: persistent ? makeTabDeck(deckState,360) : null, resetKey,
      canNavigate: () => !blocked,
      onNavigate: target => { actions.push(target); return onNavigate?.(target); },
    });
    beforeLayout = { value: result.translateX.value, object: result.translateX };
    layout.forEach(fn => fn()); effects.forEach(fn => fn());
    return result;
  }
  render();
  const h = result.panHandlers;
  const touch = (x, y, identifier = 0) => ({ identifier, pageX: x, pageY: y });
  const ev = (touches, changedTouches = touches) => ({ nativeEvent: { touches, changedTouches } });
  const start = (x = 180, y = 100) => h.onStartShouldSetPanResponderCapture(ev([touch(x, y)]));
  const move = (x, y = 100) => h.onMoveShouldSetPanResponderCapture(ev([touch(x, y)]));
  const grant = (x, y = 100) => h.onPanResponderGrant(ev([touch(x, y)]));
  const drag = (x, y = 100) => h.onPanResponderMove(ev([touch(x, y)]));
  const release = (x, y = 100) => h.onPanResponderRelease(ev([], [touch(x, y)]));
  const swipe = (x = 80) => {
    start(); const first = x < 180 ? 155 : 205;
    assert.equal(move(first), true); grant(first); drag(x); release(x);
  };
  const runtime = {
    h, ev, touch, start, move, grant, drag, release, swipe, actions, animations, version, render,
    resetDeck: next => { resetKey++; return render(next); },
    exclude: e => result.excludeTouch(e), touchStart: e => result.touchHandlers.onTouchStartCapture(e),
    touchEnd: e => result.touchHandlers.onTouchEnd(e), touchCancel: () => result.touchHandlers.onTouchCancel(),
    block: value => { blocked = value; }, keyboard: value => { keyboard = value; },
    enable: value => { enabled = value; render(); },
    appState: value => { rn.AppState.currentState = value; appListener(value); },
    flushFrames: () => { const pending = [...frames.values()]; frames.clear(); pending.forEach(fn => fn()); },
    value: () => result.translateX.value, beforeLayout: () => beforeLayout, valueObject: () => result.translateX,
    dispose: () => { slots.forEach(slot => slot?.cleanup?.()); frames.clear(); slots = []; },
  };
  activeRuntime = runtime;
  return runtime;
}
const tick = () => new Promise(resolve => setImmediate(resolve));
function scenario(name, fn) {
  test(name, { concurrency: false }, async () => {
    try { await fn(); }
    finally { activeRuntime?.dispose(); activeRuntime = null; await tick(); }
  });
}
scenario('01: el swipe izquierdo ejecuta un solo destino contiguo', () => {
  const t = setup(); t.swipe(); assert.deepEqual(t.actions, ['VOLUNTARIO_HOME']);
  t.release(60); assert.equal(t.actions.length, 1);
});
scenario('02: el swipe derecho vuelve a la pestaña anterior', () => {
  const t = setup({ screen: 'ORGANIZACION_DONACIONES' }); t.swipe(280);
  assert.deepEqual(t.actions, ['ORGANIZACION_HOME']);
});
scenario('03: una intención vertical no se convierte en swipe', () => {
  const t = setup(); t.start(); assert.equal(t.move(175, 120), false);
  assert.equal(t.move(80, 110), false); assert.equal(t.actions.length, 0);
});
scenario('04: el borde del sistema no se captura', () => {
  const t = setup(); t.start(29); assert.equal(t.move(120), false); assert.equal(t.actions.length, 0);
});
scenario('05: un gesto corto se cancela y centra la vista', () => {
  const t = setup(); t.start(); assert.equal(t.move(155), true); t.grant(155);
  t.drag(140); t.release(140); assert.equal(t.actions.length, 0); assert.equal(t.value(), 0);
});
scenario('06: añadir un segundo dedo cancela el cambio de pantalla', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150);
  t.h.onPanResponderStart(t.ev([t.touch(150, 100), t.touch(220, 100, 1)]));
  t.drag(70); t.release(70); assert.equal(t.actions.length, 0);
});
scenario('07: un cambio de versión de sesión invalida el gesto', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150); t.version.current++;
  t.release(70); assert.equal(t.actions.length, 0);
});
scenario('08: cambiar de pantalla antes de soltar invalida el gesto', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150);
  t.render('A01'); t.release(70); assert.equal(t.actions.length, 0);
});
scenario('09: una operación bloqueante durante el gesto evita navegar', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150);
  t.block(true); t.release(70); assert.equal(t.actions.length, 0);
});
scenario('10: con teclado visible no se inicia swipe', () => {
  const t = setup(); t.keyboard(true); t.start(); assert.equal(t.move(100), false);
});
scenario('11: la última pestaña no tiene siguiente', () => {
  const t = setup({ screen: 'VOLUNTARIO_PERFIL' }); t.start(); assert.equal(t.move(80), false);
});
scenario('12: terminar el responder cancela el gesto', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150); t.drag(70);
  t.h.onPanResponderTerminate(); t.release(70); assert.equal(t.actions.length, 0);
});
scenario('13: el destino montado permite deslizar sin esperar la lectura anterior', async () => {
  let resolve; const t = setup({ onNavigate: () => new Promise(r => { resolve = r; }) });
  t.swipe(); t.start(); assert.equal(t.move(100), false);
  t.render('VOLUNTARIO_HOME'); t.start(); assert.equal(t.move(100), true);
  resolve(); await tick(); assert.equal(t.move(100), true);
});
scenario('14: movimiento reducido no traslada ni anima la vista', () => {
  const t = setup({ reduceMotion: true }); t.start(); assert(t.move(150)); t.grant(150);
  t.drag(80); assert.equal(t.value(), 0); t.release(80); t.render('VOLUNTARIO_HOME');
  assert.equal(t.animations.length, 0);
});
scenario('15: la entrada se anima en la dirección del destino', () => {
  const t = setup(); t.swipe(); t.render('VOLUNTARIO_HOME');
  assert.equal(t.animations.at(-1).from, 56); assert.equal(t.animations.at(-1).to, 0);
});
scenario('16: enviar la app al fondo invalida el gesto', () => {
  const t = setup(); t.start(); assert(t.move(150)); t.grant(150);
  t.appState('background'); t.appState('active'); t.release(70); assert.equal(t.actions.length, 0);
});
scenario('17: una acción que no cambia pantalla no bloquea el siguiente intento', async () => {
  const t = setup({ onNavigate: () => false }); t.swipe(); await tick(); t.flushFrames();
  t.start(); assert.equal(t.move(100), true);
});
scenario('18: deshabilitar el gesto por edición cancela el arrastre', () => {
  const t = setup({ screen: 'VOLUNTARIO_PERFIL' }); t.start(); assert(t.move(210));
  t.grant(210); t.drag(280); t.enable(false); t.release(280);
  assert.equal(t.actions.length, 0); assert.equal(t.value(), 0);
});

scenario('19: una exclusión local impide capturar el gesto aunque el dedo salga de la zona', () => {
  const t = setup(); const e = t.ev([t.touch(180,100)]);
  t.start(); t.exclude(e); assert.equal(t.move(80), false);
  t.release(80); assert.equal(t.actions.length, 0);
  t.touchEnd(t.ev([])); t.start(); assert.equal(t.move(80), true);
});
scenario('20: el callback de inicio duplicado no reactiva un gesto excluido', () => {
  const t = setup(); const e = t.ev([t.touch(180,100)]);
  t.start(); t.exclude(e); t.touchStart(e); assert.equal(t.move(80), false);
});
scenario('21: el inicio de toque en captura funciona sin negociación previa', () => {
  const t = setup(); t.touchStart(t.ev([t.touch(180,100)]));
  assert.equal(t.move(165), true); t.grant(165); t.drag(120); t.release(120);
  assert.deepEqual(t.actions,['VOLUNTARIO_HOME']);
});
scenario('22: cancelar el toque impide navegar al soltarlo', () => {
  const t = setup(); t.start(); assert(t.move(160)); t.grant(160); t.drag(80);
  t.touchCancel(); t.release(80); assert.equal(t.actions.length,0); assert.equal(t.value(),0);
});
scenario('23: la nueva animación responde a un arrastre corto sin confirmar', () => {
  const t = setup(); t.start(); assert(t.move(165)); t.grant(165); t.drag(140);
  assert.equal(t.value(),-22); t.release(140); assert.equal(t.actions.length,0);
});
scenario('24: una operación bloqueante se respeta aun después de montar el destino', () => {
  const t = setup(); t.swipe(); t.render('VOLUNTARIO_HOME'); t.block(true);
  t.start(); assert.equal(t.move(100), false); t.block(false); t.start(); assert(t.move(100));
});

scenario('25: swipe caliente conserva el desplazamiento real hasta completar la pista', () => {
  const t=setup({persistent:true,prepared:['VOLUNTARIO_HOME']});
  t.start();assert(t.move(150));t.grant(150);t.drag(80);assert.equal(t.value(),-100);
  t.release(80);t.render('VOLUNTARIO_HOME');assert.equal(t.animations.at(-1).from,-100);assert.equal(t.animations.at(-1).to,-360);
});
scenario('26: swipe caliente inverso parte de la posición absoluta correcta', () => {
  const t=setup({screen:'VOLUNTARIO_HOME',persistent:true,prepared:['VOLUNTARIO_INICIO']});
  assert.equal(t.value(),-360);t.start();assert(t.move(210));t.grant(210);t.drag(280);assert.equal(t.value(),-260);
  t.release(280);t.render('VOLUNTARIO_INICIO');assert.equal(t.animations.at(-1).from,-260);assert.equal(t.value(),0);
});
scenario('27: cancelar un arrastre caliente devuelve la pista a su pestaña', () => {
  const t=setup({screen:'VOLUNTARIO_HOME',persistent:true,prepared:['VOLUNTARIO_INICIO']});
  t.start();assert(t.move(200));t.grant(200);t.drag(220);assert.equal(t.value(),-320);
  t.release(220);assert.equal(t.actions.length,0);assert.equal(t.value(),-360);
});
scenario('28: destino frío no muestra un panel inexistente durante el arrastre', () => {
  const t=setup({persistent:true});t.start();assert(t.move(150));t.grant(150);t.drag(80);assert.equal(t.value(),0);
  t.release(80);t.render('VOLUNTARIO_HOME');assert.equal(t.animations.at(-1).from,0);assert.equal(t.value(),-360);
});
scenario('29: botón adyacente comparte la animación de la pista', () => {
  const t=setup({persistent:true,prepared:['VOLUNTARIO_HOME']});t.render('VOLUNTARIO_HOME');
  assert.equal(t.animations.at(-1).from,0);assert.equal(t.value(),-360);
});
scenario('30: botón no adyacente no recorre espacios sin montar', () => {
  const t=setup({persistent:true});t.render('VOLUNTARIO_DONAR');assert.equal(t.value(),-720);assert.equal(t.animations.length,0);
});
scenario('31: logout invalida la pista y el gesto anterior', () => {
  const t=setup({persistent:true,screen:'VOLUNTARIO_HOME',prepared:['VOLUNTARIO_INICIO']});
  t.start();assert(t.move(210));t.grant(210);t.version.current++;t.render('A01');t.release(280);
  assert.equal(t.value(),0);assert.equal(t.actions.length,0);
});
scenario('32: movimiento reducido conserva los índices sin animar', () => {
  const t=setup({persistent:true,reduceMotion:true,prepared:['VOLUNTARIO_HOME']});
  t.swipe();t.render('VOLUNTARIO_HOME');assert.equal(t.value(),-360);assert.equal(t.animations.length,0);
});
scenario('33: perfil editable descartado no crea una transición hacia un hueco', () => {
  const t=setup({screen:'VOLUNTARIO_PERFIL',persistent:true,prepared:['MIS_INSCRIPCIONES']});
  t.swipe(280);t.render('MIS_INSCRIPCIONES');assert.equal(t.value(),-1080);assert.equal(t.animations.length,0);
});
scenario('34: cambiar sesión en la misma pestaña elimina el preview anterior', () => {
  const t=setup({persistent:true,prepared:['VOLUNTARIO_HOME']});
  t.start();assert(t.move(150));t.grant(150);t.drag(80);assert.equal(t.value(),-100);
  t.version.current++;t.render();t.release(80);assert.equal(t.value(),0);assert.equal(t.actions.length,0);
});

scenario('35: salida a donación secundaria no comparte el Animated.Value de la pista', () => {
  const t=setup({screen:'VOLUNTARIO_DONAR',persistent:true,prepared:['VOLUNTARIO_INICIO','VOLUNTARIO_HOME']});
  const track=t.valueObject(); assert.equal(t.value(),-720);
  t.render('REGISTRAR_DONACION'); assert.equal(t.beforeLayout().value,0);
  assert.notEqual(t.valueObject(),track); const secondary=t.valueObject();
  t.render('VOLUNTARIO_DONAR'); assert.equal(t.beforeLayout().value,-720);
  assert.notEqual(t.valueObject(),secondary); assert.notEqual(t.valueObject(),track);
  assert.equal(t.value(),-720);
});
scenario('36: retorno de detalle de organización pública nace centrado en Buscar', () => {
  const t=setup({screen:'VOLUNTARIO_HOME',persistent:true,prepared:['VOLUNTARIO_INICIO']});
  const track=t.valueObject(); t.render('ORGANIZACION_PUBLICA_DETALLE'); assert.equal(t.beforeLayout().value,0);
  t.render('VOLUNTARIO_HOME'); assert.equal(t.beforeLayout().value,-360); assert.notEqual(t.valueObject(),track);
});
scenario('37: cadena de donación desde ficha conserva posición al regresar al listado', () => {
  const t=setup({screen:'VOLUNTARIO_DONAR',persistent:true});
  for (const screen of ['DETALLE_ORGANIZACION_DONACION','REGISTRAR_DONACION','DETALLE_ORGANIZACION_DONACION']) {
    t.render(screen); assert.equal(t.beforeLayout().value,0); assert.equal(t.value(),0);
  }
  t.render('VOLUNTARIO_DONAR'); assert.equal(t.beforeLayout().value,-720);
});
scenario('38: detalle de donación recibida vuelve al slot correcto', () => {
  const t=setup({screen:'ORGANIZACION_DONACIONES',persistent:true});
  t.render('ORGANIZACION_DONACION_DETALLE'); assert.equal(t.beforeLayout().value,0);
  t.render('ORGANIZACION_DONACIONES'); assert.equal(t.beforeLayout().value,-720);
});
scenario('39: gestión y perfil consultado no heredan transformaciones', () => {
  const t=setup({screen:'ORGANIZACION_HOME',persistent:true});
  for (const screen of ['GESTION_INSCRIPCIONES','PERFIL_VOLUNTARIO_ORGANIZACION','GESTION_INSCRIPCIONES']) {
    t.render(screen); assert.equal(t.beforeLayout().value,0);
  }
  t.render('ORGANIZACION_HOME'); assert.equal(t.beforeLayout().value,-360);
});
scenario('40: formulario vuelve a Inicio u Oportunidades sin desplazamiento residual', () => {
  const t=setup({screen:'ORGANIZACION_INICIO',persistent:true});
  t.render('OPORTUNIDAD_FORM'); assert.equal(t.beforeLayout().value,0);
  t.render('ORGANIZACION_INICIO'); assert.equal(t.beforeLayout().value,0);
  t.render('ORGANIZACION_HOME');t.render('OPORTUNIDAD_FORM'); assert.equal(t.beforeLayout().value,0);
  t.render('ORGANIZACION_HOME'); assert.equal(t.beforeLayout().value,-360);
});
scenario('41: Comunidad vuelve a Voluntarios por swipe, sin sustituirlo por Organizaciones', () => {
  const t=setup({screen:'ADMIN_ESTADISTICAS',persistent:true,prepared:['ADMIN_HOME','ADMIN_VOLUNTARIOS']});
  t.start();assert(t.move(210));t.grant(210);t.drag(280);assert.equal(t.value(),-620);
  t.release(280);assert.deepEqual(t.actions,['ADMIN_VOLUNTARIOS']);t.render('ADMIN_VOLUNTARIOS');assert.equal(t.value(),-360);
});
scenario('42: callbacks de una pista antigua no desplazan la nueva al volver de un detalle', async () => {
  let settle;const t=setup({screen:'VOLUNTARIO_HOME',persistent:true,prepared:['VOLUNTARIO_INICIO'],onNavigate:()=>new Promise(r=>{settle=r})});
  t.swipe(80);const old=t.valueObject();t.render('ORGANIZACION_PUBLICA_DETALLE');t.render('VOLUNTARIO_HOME');
  assert.notEqual(t.valueObject(),old);settle();await tick();t.flushFrames();assert.equal(t.value(),-360);
});

scenario('43: retroceso nativo de Mi organización crea pista nueva centrada en Inicio', () => {
  const t=setup({screen:'ORGANIZACION_PERFIL',persistent:true,prepared:['ORGANIZACION_INICIO','ORGANIZACION_HOME']});
  const old=t.valueObject(); assert.equal(t.value(),-1440);
  t.resetDeck('ORGANIZACION_INICIO'); assert.notEqual(t.valueObject(),old);
  assert.equal(t.beforeLayout().value,0); assert.equal(t.value(),0); assert.equal(t.animations.length,0);
  old.setValue(-1440); t.start(); t.touchEnd(t.ev([])); assert.equal(t.value(),0);
  t.swipe(); assert.deepEqual(t.actions,['ORGANIZACION_HOME']); t.render('ORGANIZACION_HOME'); assert.equal(t.value(),-360);
});
scenario('44: reiniciar pista cancela solicitud anterior sin desplazar Inicio', async () => {
  let settle;const t=setup({screen:'ORGANIZACION_PERFIL',persistent:true,prepared:['ORGANIZACION_INICIO','ORGANIZACION_ESTADISTICAS'],onNavigate:()=>new Promise(r=>{settle=r})});
  t.swipe(280);const old=t.valueObject();t.resetDeck('ORGANIZACION_INICIO'); settle();await tick();t.flushFrames();
  assert.notEqual(t.valueObject(),old);assert.equal(t.value(),0);
});

// MF-02: el hook sigue posicionando la pista, pero no navega por gestos.
for (const screen of ['VOLUNTARIO_HOME', 'ORGANIZACION_HOME', 'ADMIN_ORGANIZACIONES']) {
  scenario(`MF02: gesto deshabilitado en ${screen}`, () => {
    const t = setup({ screen, persistent: true });
    t.enable(false);
    const position = t.value();
    for (const x of [80, 280]) {
      t.start(); assert.equal(t.move(x), false); t.release(x);
      assert.equal(t.value(), position);
    }
    assert.deepEqual(t.actions, []);
  });
}
scenario('MF02: botones conservan posición sin animar la pista con gestos deshabilitados', () => {
  const t = setup({ persistent: true, prepared: ['VOLUNTARIO_HOME'] });
  t.enable(false); t.render('VOLUNTARIO_HOME');
  assert.equal(t.value(), -360); assert.equal(t.animations.length, 0);
  t.render('MIS_INSCRIPCIONES'); assert.equal(t.value(), -1080);
  t.render('OPORTUNIDAD_DETALLE'); assert.equal(t.value(), 0);
  t.render('VOLUNTARIO_HOME'); assert.equal(t.value(), -360);
  assert.deepEqual(t.actions, []);
});
scenario('MF02: cambios en ambas direcciones y retrocesos largos no animan la pista', () => {
  const t = setup({ persistent: true });
  t.enable(false);
  for (const [screen, position] of [
    ['VOLUNTARIO_HOME', -360], ['VOLUNTARIO_DONAR', -720],
    ['MIS_INSCRIPCIONES', -1080], ['VOLUNTARIO_DONAR', -720],
    ['VOLUNTARIO_HOME', -360], ['VOLUNTARIO_DONAR', -720],
    ['VOLUNTARIO_INICIO', 0], ['VOLUNTARIO_PERFIL', -1440],
    ['VOLUNTARIO_INICIO', 0],
  ]) {
    t.render(screen);
    assert.equal(t.value(), position, screen);
  }
  assert.equal(t.animations.length, 0);
  assert.deepEqual(t.actions, []);
});

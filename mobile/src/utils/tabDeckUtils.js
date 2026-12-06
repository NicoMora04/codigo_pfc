// MOD-77: solamente vistas principales de consulta. Los perfiles editables
// y las pantallas secundarias conservan su ciclo de vida anterior.
import { SWIPE_GROUPS, swipeTabForScreen, swipeDestination } from './swipeNavigationUtils.js';

export const TAB_TRANSITION_MS = 200;
export const TAB_READ_DELAY_MS = 240;
const cacheable = screen => !['VOLUNTARIO_PERFIL', 'ORGANIZACION_PERFIL'].includes(screen);
export function tabGroup(screen) {
  return SWIPE_GROUPS.find(group => group.includes(swipeTabForScreen(screen))) || null;
}
export function tabSlot(screen) {
  return tabGroup(screen)?.indexOf(swipeTabForScreen(screen)) ?? -1;
}
export function nextRetainedTabs(previous, screen, session, enabled = true) {
  const group = enabled ? tabGroup(screen) : null;
  const sameDeck = !!group && previous.group === group && previous.session === session;
  if (previous.screen === screen && previous.session === session && previous.group === group) return previous;
  const retained = sameDeck ? previous.pages.filter(page => cacheable(page) &&
    (swipeTabForScreen(page) !== swipeTabForScreen(screen) || page === screen)) : [];
  if (group && !retained.includes(screen)) retained.push(screen);
  retained.sort((a, b) => tabSlot(a) - tabSlot(b));
  return { screen, session, group, pages: retained, warm: sameDeck && previous.pages.includes(screen) };
}
export function makeTabDeck(state, width) {
  if (!state?.group || !Number.isFinite(width) || width <= 0) return null;
  return { ...state, width, index: tabSlot(state.screen), trackWidth: state.group.length * width };
}
export function deckPosition(deck) { return deck && deck.index > 0 ? -deck.index * deck.width : 0; }
export function sameDeck(a, b) {
  return !!(a && b && a.session === b.session && a.group === b.group && a.width === b.width);
}
// La pantalla de origen debe seguir montada al confirmar el gesto. No
// mostramos una subvista incorrecta de Comunidad ni una pestaña no visitada.
// La subvista de Comunidad previamente elegida es el destino real de la
// pestaña. Tanto el preview como la confirmación usan ese mismo destino.
export function resolveDeckDestination(deck, target) {
  if (!target || !deck) return target;
  return deck.pages.find(page => swipeTabForScreen(page) === target) || target;
}
export function previewDeckPosition(deck, screen, dx, dy) {
  const base = deckPosition(deck);
  if (!deck || !cacheable(screen)) return base;
  const destination = resolveDeckDestination(deck, swipeDestination(screen, dx, dy, 0));
  if (!destination || !deck.pages.includes(destination)) return base;
  return base + Math.max(-deck.width, Math.min(deck.width, dx));
}
export function canSlideDeck(previous, next) {
  return sameDeck(previous, next) && Math.abs(previous.index - next.index) === 1 &&
    next.pages.includes(previous.screen) && next.pages.includes(next.screen);
}
export function canRunDeferredTabRead(ticket, active, session, transitioning) {
  return !!ticket && !transitioning && ticket.screen === active && ticket.session === session;
}
// Comparación de resultados JSON confirmados: no reemplaza datos distintos,
// no muta objetos existentes y no cambia el alcance de ninguna consulta.
export function shareJsonRead(previous, next) {
  if (Object.is(previous, next)) return previous;
  if (!previous || !next || typeof previous !== 'object' || typeof next !== 'object') return next;
  if (Array.isArray(previous) || Array.isArray(next)) {
    if (!Array.isArray(previous) || !Array.isArray(next)) return next;
    let equal = previous.length === next.length;
    const values = next.map((value, i) => {
      const shared = shareJsonRead(previous[i], value);
      if (!Object.is(shared, previous[i])) equal = false;
      return shared;
    });
    return equal ? previous : values;
  }
  if (Object.getPrototypeOf(previous) !== Object.prototype || Object.getPrototypeOf(next) !== Object.prototype) return next;
  const keys = Object.keys(next);
  let equal = Object.keys(previous).length === keys.length;
  const entries = keys.map(key => {
    const own = Object.prototype.hasOwnProperty.call(previous, key);
    const shared = own ? shareJsonRead(previous[key], next[key]) : next[key];
    if (!own || !Object.is(shared, previous[key])) equal = false;
    return [key, shared];
  });
  return equal ? previous : Object.fromEntries(entries);
}
export function navigationNow() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
}
export function reportTabPerformance(event, details) {
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.info('[NAV-PERF]', JSON.stringify({ event, ...details }));
}

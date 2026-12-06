// MOD-70: navegación horizontal entre pestañas principales, nunca entre roles.
export const SWIPE_GROUPS = Object.freeze([
  Object.freeze(['VOLUNTARIO_INICIO', 'VOLUNTARIO_HOME', 'VOLUNTARIO_DONAR', 'MIS_INSCRIPCIONES', 'VOLUNTARIO_PERFIL']),
  Object.freeze(['ORGANIZACION_INICIO', 'ORGANIZACION_HOME', 'ORGANIZACION_DONACIONES', 'ORGANIZACION_ESTADISTICAS', 'ORGANIZACION_PERFIL']),
  Object.freeze(['ADMIN_HOME', 'ADMIN_ORGANIZACIONES', 'ADMIN_ESTADISTICAS']),
]);

// Comunidad es una sola pestaña; Voluntarios es una subvista de Comunidad.
export function swipeTabForScreen(screen) {
  return screen === 'ADMIN_VOLUNTARIOS' ? 'ADMIN_ORGANIZACIONES' : screen;
}

export function getSwipeNeighbors(screen) {
  const tab = swipeTabForScreen(screen);
  const group = SWIPE_GROUPS.find(items => items.includes(tab));
  if (!group) return { available: false, previous: null, next: null };
  const i = group.indexOf(tab);
  return { available: true, previous: group[i - 1] || null, next: group[i + 1] || null };
}

// Todas las pestañas principales permiten deslizar sobre el cuerpo. Las
// superficies interactivas se excluyen individualmente al iniciar el toque.
export function canSwipeScreenBody(screen) { return getSwipeNeighbors(screen).available; }

export const SWIPE_RULES = Object.freeze({
  activation: 10,
  commit: 55,
  dominance: 1.35,
  edge: 30,
  verticalLock: 10,
  preview: 64,
  entrance: 56,
  duration: 180,
});

export function isSafeSwipeOrigin(x, width) {
  return Number.isFinite(x) && Number.isFinite(width) &&
    width > SWIPE_RULES.edge * 2 && x > SWIPE_RULES.edge && x < width - SWIPE_RULES.edge;
}

export function isHorizontalSwipe(dx, dy, minimum = SWIPE_RULES.activation) {
  return Number.isFinite(dx) && Number.isFinite(dy) &&
    Math.abs(dx) >= minimum && Math.abs(dx) >= Math.abs(dy) * SWIPE_RULES.dominance;
}

export function isVerticalIntent(dx, dy) {
  return Number.isFinite(dx) && Number.isFinite(dy) &&
    Math.abs(dy) >= SWIPE_RULES.verticalLock && Math.abs(dy) >= Math.abs(dx);
}

export function swipeDestination(screen, dx, dy, minimum = SWIPE_RULES.commit) {
  if (!isHorizontalSwipe(dx, dy, minimum)) return null;
  const neighbors = getSwipeNeighbors(screen);
  return dx < 0 ? neighbors.next : neighbors.previous;
}

export function isSameSwipeContext(gesture, screen, version) {
  return Boolean(gesture && gesture.screen === screen && gesture.version === version);
}

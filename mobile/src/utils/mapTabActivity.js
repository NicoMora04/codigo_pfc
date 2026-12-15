// Política de ciclo de vida para mapas dentro de pestañas retenidas.
// No altera rutas ni destinos de navegación.
export function nextMapActivityState(active, currentState) {
  if (!active) return currentState === 'ERROR' ? 'ERROR' : 'PAUSADO';
  return currentState === 'PAUSADO' ? 'CARGANDO' : currentState;
}

export function shouldRenderMapWebView(active, state) {
  return Boolean(active) && state !== 'ERROR';
}

export function shouldRenderMapSkeleton(active, state) {
  return Boolean(active) && (state === 'CARGANDO' || state === 'PAUSADO');
}

export function shouldRenderMapError(active, state) {
  return Boolean(active) && state === 'ERROR';
}

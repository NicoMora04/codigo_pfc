// MOD-75/78: reuse only a confirmed result for the same session and query.
export function normalizeReadKey(value) {
  if (value instanceof Date) return value.toJSON();
  if (Array.isArray(value)) return value.map(normalizeReadKey);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => [k, normalizeReadKey(value[k])]));
  }
  return value;
}
export function readKey(session, query = null) {
  return JSON.stringify([session, normalizeReadKey(query)]);
}
export function hasReusableRead(confirmed, session, query = null) {
  return typeof confirmed === 'string' && confirmed === readKey(session, query);
}
export function nextTabVisit(previous, screen, session, main) {
  const sameSession = previous.session === session && screen !== 'A01';
  if (previous.session === session && previous.screen === screen) return previous;
  const visited = sameSession ? previous.visited : [];
  return { session, screen, revisit: main && visited.includes(screen),
    visited: main && !visited.includes(screen) ? [...visited, screen] : visited };
}

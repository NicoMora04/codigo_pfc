import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('MF02: App deshabilita globalmente el gesto y conserva el deck', () => {
  const app = source('App.js');
  const call = app.match(/const swipe = useSwipeNavigation\(\{[\s\S]*?\n\s*\}\);/)[0];
  assert.match(call, /enabled:\s*false,/);
  assert.match(call, /\bdeck,/);
  assert.match(app, /translateX=\{swipe.translateX\}/);
  assert.match(app, /enabled=\{swipe.enabled\}/);
  assert.match(app, /<RetainedTabDeck deck=\{deck\}/);
});
test('MF02: contenedor no instala eventos táctiles ni exclusiones cuando está deshabilitado', () => {
  const container = source('src/components/navigation/SwipeScreenContainer.js');
  assert.match(container, /enabled \? panHandlers : \{\}/);
  assert.match(container, /enabled \? touchHandlers : \{\}/);
  assert.match(container, /enabled \? onExcludeTouch : null/);
  assert.match(container, /transform: \[\{ translateX \}\]/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('MF043-L01: login no recorta vistas al cambiar el área visible', () => {
  assert.match(source('App.js'), /removeClippedSubviews=\{\s*currentScreen === 'A01' \|\| getSwipeNeighbors\(currentScreen\)\.available\s*\? false\s*:\s*undefined\s*\}/);
});
test('MF043-L02: encabezado de login estable, sin animación de opacidad', () => {
  const login = source('src/screens/LoginScreen.js');
  assert.match(login, /<View style=\{styles.stableHeader\}>\s*<AuthHeader[\s\S]*?showBrand[\s\S]*?showSlogan[\s\S]*?showIllustration[\s\S]*?\/>\s*<\/View>/);
  assert.match(login, /stableHeader:\s*\{\s*width: '100%',\s*flexShrink: 0,/);
  assert.doesNotMatch(login, /<AnimatedEntrance index=\{0\}>/);
  assert.match(login, /<AnimatedEntrance\s+index=\{1\}/);
});

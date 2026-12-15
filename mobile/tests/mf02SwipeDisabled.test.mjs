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
test('MF02: sin gestos la presentación no depende de una traslación nativa', () => {
  const app = source('App.js');
  const container = source('src/components/navigation/SwipeScreenContainer.js');
  const deck = source('src/components/navigation/RetainedTabDeck.js');
  assert.match(app, /horizontal=\{swipe.enabled\}/);
  assert.match(container, /\{enabled \? \(\s*<Animated.View[\s\S]*?<\/Animated.View>\s*\) : \(\s*<View collapsable=\{false\} style=\{styles.staticScreen\}>\{children\}<\/View>/);
  assert.match(deck, /width: horizontal \? deck.trackWidth : '100%'/);
  assert.match(deck, /active=\{page === screen\} main stacked=\{!horizontal\}/);
  assert.match(deck, /stacked \? \[styles.stackedPage, active \? styles.visiblePage : styles.hiddenPage\]/);
  assert.match(deck, /visiblePage: \{ opacity: 1, zIndex: 1 \}/);
  assert.match(deck, /hiddenPage: \{ opacity: 0, zIndex: 0 \}/);
  assert.match(deck, /pointerEvents=\{active \? 'auto' : 'none'\}/);
});

test('MF02: entrada visual no controla visibilidad ni navegación y respeta movimiento reducido', () => {
  const deck = source('src/components/navigation/RetainedTabDeck.js');
  assert.match(deck, /if \(!stacked \|\| !active \|\| reduceMotion\) return/);
  assert.match(deck, /entryOpacity\.setValue\(0\.85\)/);
  assert.match(deck, /toValue: 1,/);
  assert.match(deck, /useNativeDriver: true/);
  assert.match(deck, /animation\.stop\(\); entryOpacity\.setValue\(1\)/);
  assert.match(deck, /<Animated.View style=\{\[styles.content, \{ opacity: entryOpacity \}\]\}>/);
});

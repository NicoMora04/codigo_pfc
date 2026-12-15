import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  nextMapActivityState,
  shouldRenderMapWebView,
  shouldRenderMapSkeleton,
  shouldRenderMapError,
} from '../src/utils/mapTabActivity.js';

const component = readFileSync(new URL('../src/components/MapaLeaflet.js', import.meta.url), 'utf8');

test('inactive retained tab pauses and releases the native WebView', () => {
  const state = nextMapActivityState(false, 'LISTO');
  assert.equal(state, 'PAUSADO');
  assert.equal(shouldRenderMapWebView(false, state), false);
  assert.equal(shouldRenderMapSkeleton(false, state), false);
  assert.equal(shouldRenderMapError(false, state), false);
});

test('returning to a paused map remounts it with its loading skeleton', () => {
  const state = nextMapActivityState(true, 'PAUSADO');
  assert.equal(state, 'CARGANDO');
  assert.equal(shouldRenderMapWebView(true, state), true);
  assert.equal(shouldRenderMapSkeleton(true, state), true);
  assert.equal(shouldRenderMapError(true, state), false);
});

test('an active ready map remains mounted without showing a skeleton', () => {
  assert.equal(nextMapActivityState(true, 'LISTO'), 'LISTO');
  assert.equal(shouldRenderMapWebView(true, 'LISTO'), true);
  assert.equal(shouldRenderMapSkeleton(true, 'LISTO'), false);
});

test('a map error is preserved while inactive and shown again on return', () => {
  assert.equal(nextMapActivityState(false, 'ERROR'), 'ERROR');
  assert.equal(shouldRenderMapWebView(false, 'ERROR'), false);
  assert.equal(shouldRenderMapError(false, 'ERROR'), false);
  assert.equal(shouldRenderMapWebView(true, 'ERROR'), false);
  assert.equal(shouldRenderMapError(true, 'ERROR'), true);
});

test('map timers and opportunity clock are scoped to the active tab', () => {
  assert.match(component, /if \(!tabActive \|\| estadoMapa !== 'CARGANDO'\)/);
  assert.match(component, /useOpportunityClock\(tabActive &&/);
  assert.match(component, /shouldRenderMapWebView\(tabActive, estadoMapa\)/);
  assert.match(component, /shouldRenderMapSkeleton\(tabActive, estadoMapa\)/);
  assert.match(component, /revisionActividadMapa/);
  assert.match(component, /previousTabActive\.current === tabActive/);
});

test('late initialization messages from an inactive WebView are ignored', () => {
  assert.match(component, /!tabActivity\.current\.active[\s\S]*\['MAPA_LISTO', 'MAPA_ERROR'\]/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('shared donation screen mounts an immediate skeleton only for an empty loading list', () => {
  const code = source('src/screens/MisDonacionesScreen.js');
  assert.match(code, /function DonationGridLoading\(\)\s*\{\s*const visible = useDeferredSkeleton\(\);\s*if \(!visible\) return null;/);
  assert.match(code, /if \(loading && listado.length === 0\)\s*\{\s*return <DonationGridLoading \/>;/);
  assert.match(code, /if \(errorConsulta \|\| !cargadas\)/);
  assert.match(code, /<DonationCardSkeleton/);
  const app = source('App.js');
  assert.match(app, /<MisDonacionesScreen\s+role="ORGANIZACION"/);
  assert.match(app, /<MisDonacionesScreen\s+donaciones=\{donacionesVoluntario\}/);
});
for (const screen of ['OrganizacionesPendientesScreen', 'VoluntariosAdminScreen']) {
  test(`${screen}: pending empty results show loading, cached nonempty results remain`, () => {
    const code = source(`src/screens/${screen}.js`);
    const expression = code.match(/\{(loading && \(!conservarResultados \|\| resultados.length === 0\)) \? \(/)?.[1];
    assert.ok(expression);
    const show = new Function('loading','conservarResultados','resultados',`return ${expression}`);
    assert.equal(show(true, false, [1]), true);
    assert.equal(show(true, true, []), true);
    assert.equal(show(true, true, [1]), false);
    assert.equal(show(false, true, []), false);
    assert.match(code, /: error \? \(/);
  });
}

test('initial skeletons are immediate by default, explicit delay remains optional', () => {
  assert.match(source('src/hooks/useDeferredSkeleton.js'), /delayMs = 0/);
  for (const path of ['src/components/feedback/SkeletonLoader.js','src/components/statistics/StatisticsSkeleton.js']) {
    const code = source(path);
    assert.match(code, /useDeferredSkeleton\(delayMs \?\? 0\)/);
    assert.match(code, /shouldAnimateSkeleton\(active, visible,/);
  }
});

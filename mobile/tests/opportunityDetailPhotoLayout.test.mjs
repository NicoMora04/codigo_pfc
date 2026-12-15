import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8');
const hero = read('src/components/detail/OpportunityDetailHero.js');
const layer = read('src/components/opportunities/OpportunityPhotoLayer.js');
test('detalle separa fotografía de categoría y usa cover con proporción del tema', () => {
  assert.match(hero, /!!oportunidad\.imagen_version && \([\s\S]*?styles\.photoFrame[\s\S]*?resizeMode="cover"/);
  assert.match(hero, /aspectRatio: dimensions\.opportunityImageRatio/);
  assert.ok(hero.indexOf('resizeMode="cover"') < hero.indexOf('styles.categoryBanner'));
  assert.match(hero, /minHeight: 48/);
});
test('tarjetas mantienen cover y se conserva protección de sesión y fallback', () => {
  assert.match(layer, /resizeMode = "cover"/);
  assert.match(layer, /resizeMode=\{resizeMode\}/);
  assert.match(layer, /snapshot\(\) === session/);
  assert.match(layer, /result\?\.key !== key/);
  assert.match(layer, /onError=/);
  assert.match(hero, /<AppIcon name=\{visual.icon\} size=\{42\}/);
});

for (const [path, model] of [['src/components/cards/OpportunityCard.js','oportunidad'],['src/screens/MisOportunidadesScreen.js','oportunidad'],['src/components/enrollments/EnrollmentCard.js','inscripcion']]) {
  test(`${path}: photo occupies its own header only when present`, () => {
    const code = read(path);
    assert.ok(code.includes(`{!!${model}.imagen_version && (`));
    assert.match(code, /styles\.photoHeader[\s\S]*?<OpportunityPhotoLayer/);
    assert.match(code, /photoHeader: \{ height: 88,/);
    assert.match(code, /photoCategoryRow:/);
    assert.ok(!code.includes('alignSelf: \'flex-start\', borderRadius: 6'));
  });
}

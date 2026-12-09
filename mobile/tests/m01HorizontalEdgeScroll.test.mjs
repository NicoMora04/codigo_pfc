import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  horizontalEdgeStyles,
  horizontalRevealOffset,
} from '../src/utils/horizontalEdgeScrollUtils.js';

const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

for (const inset of [12, 16, 20]) {
  test(`M01: el margen ${inset} pasa del viewport al contenido`, () => {
    const { viewport, content } = horizontalEdgeStyles(inset);
    assert.equal(viewport.marginHorizontal, -inset);
    assert.equal(viewport.alignSelf, 'stretch');
    assert.equal(content.paddingLeft, inset);
    assert.equal(content.paddingRight, inset);
  });
}

test('M01: sin compensación conserva el padding original y rechaza márgenes inválidos', () => {
  for (const inset of [0, -1, NaN, Infinity, undefined]) {
    assert.deepEqual(horizontalEdgeStyles(inset), { viewport: null, content: null });
  }
});

test('M01: revelar el primer filtro mantiene la posición inicial', () => {
  assert.equal(horizontalRevealOffset(20, 20, 12), 0);
  assert.equal(horizontalRevealOffset(16, 16, 8), 0);
  assert.equal(horizontalRevealOffset(0, 0, 8), 0);
});

test('M01: revelar filtros posteriores conserva el desplazamiento anterior', () => {
  assert.equal(horizontalRevealOffset(220, 20, 12), 188);
  assert.equal(horizontalRevealOffset(200, 0, 12), 188);
});

test('M01: el componente conserva ref, props y exclusión de gestos sin contenedor adicional', () => {
  const code = source('src/components/ui/HorizontalEdgeScroll.js');
  assert.match(code, /forwardRef\(function HorizontalEdgeScroll/);
  assert.match(code, /<SwipeExcludedScrollView\s+\{\.\.\.props\}\s+ref=\{ref\}\s+horizontal/);
  assert.match(code, /style=\{\[style, viewport\]\}/);
  assert.match(code, /contentContainerStyle=\{\[contentContainerStyle, content\]\}/);
  assert.doesNotMatch(code, /<View\b/);
});

test('M01: filtros y categorías compartidos usan compensación y donaciones conserva su padding', () => {
  for (const path of [
    'src/components/enrollments/EnrollmentFilters.js',
    'src/components/home/CategoryCarousel.js',
    'src/components/search/SearchCategoryChips.js',
  ]) {
    assert.match(source(path), /<HorizontalEdgeScroll\b[^>]*inset=\{spacing\.lg\}/);
  }
  const donations = source('src/components/donations/DonationFilters.js');
  assert.match(donations, /<HorizontalEdgeScroll\b/);
  assert.doesNotMatch(donations, /<HorizontalEdgeScroll\b[^>]*inset=/);
  assert.match(donations, /content:\s*\{[^}]*paddingHorizontal:\s*20/);
});

test('M01: organización y administración reutilizan el mismo scroll', () => {
  for (const name of ['MisOportunidadesScreen', 'OrganizacionesPendientesScreen', 'VoluntariosAdminScreen']) {
    assert.match(source(`src/screens/${name}.js`), /<HorizontalEdgeScroll\b[^>]*inset=\{spacing\.lg\}/);
  }
  assert.match(source('src/screens/GestionInscripcionesScreen.js'), /<HorizontalEdgeScroll\s+inset=\{16\}/);
});

test('M01: se conserva el paginado y el borde de validación del formulario', () => {
  const home = source('src/screens/InicioOrganizacionScreen.js');
  assert.match(home, /<SwipeExcludedScrollView\b[^>]*pagingEnabled/);
  assert.match(home, /<HorizontalEdgeScroll inset=\{spacing\.lg\}/);
  assert.match(source('src/screens/OportunidadFormScreen.js'), /inset=\{error \? 0 : 20\}/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/services/perfilModularDocumento');

for (const ancho of ['estrecho', 'normal', 'amplio', 'completo']) {
  test(`Ancho ${ancho}: compatible en tema, sección y publicación`, () => {
    const d = M.crearDocumento('libre', { nombre_visible: 'Prueba', descripcion_publica: null });
    const b = M.nuevoBloque('TEXTO', 0);
    b.contenido.texto = 'Contenido institucional';
    d.bloques.push(b);
    d.tema.ancho = ancho;
    b.estilo.ancho = ancho;
    M.validarDocumento(d);
    const p = M.consolidar(d, []);
    assert.equal(p.tema.ancho, ancho);
    assert.equal(p.bloques[0].estilo.ancho, ancho);
  });
}
test('Rechaza un ancho arbitrario en tema o sección', () => {
  const d = M.crearDocumento('libre', { nombre_visible: 'Prueba', descripcion_publica: null });
  d.tema.ancho = 'calc(200vw)';
  assert.throws(() => M.validarDocumento(d), e => e.status === 400);
  d.tema.ancho = 'normal';
  const b = M.nuevoBloque('TEXTO', 0);
  b.estilo.ancho = '2000px';
  d.bloques.push(b);
  assert.throws(() => M.validarDocumento(d), e => e.status === 400);
});

const { puedeCancelarInscripcion } = require('../src/utils/inscripcionRules');

const ahora = new Date('2026-12-08T12:00:00Z');
const hora = 3600000;
const base = { estado: 'ACEPTADA', oportunidad_estado: 'CERRADA',
  fecha_inicio: new Date(+ahora + 24 * hora), fecha_fin: new Date(+ahora + 48 * hora) };

describe('F3.C.17 - límites de cancelación', () => {
  test.each([[-1000, false], [0, true], [1000, true]])('límite de 24 horas, diferencia %i ms', (delta, esperado) => {
    expect(puedeCancelarInscripcion({ ...base, fecha_inicio: new Date(+base.fecha_inicio + delta) }, ahora)).toBe(esperado);
  });
  test.each(['PENDIENTE', 'ACEPTADA'])('publicada vigente admite baja de %s', estado => {
    expect(puedeCancelarInscripcion({ ...base, estado, oportunidad_estado: 'PUBLICADA', fecha_inicio: ahora }, ahora)).toBe(true);
  });
  test.each(['PENDIENTE', 'ACEPTADA'])('vencimiento exacto bloquea baja de %s', estado => {
    expect(puedeCancelarInscripcion({ ...base, estado, oportunidad_estado: 'PUBLICADA', fecha_fin: ahora }, ahora)).toBe(false);
  });
  test.each(['RECHAZADA', 'CANCELADA', 'COMPLETADA', 'AUSENTE'])('estado terminal %s no admite baja', estado => {
    expect(puedeCancelarInscripcion({ ...base, estado, oportunidad_estado: 'PUBLICADA' }, ahora)).toBe(false);
  });
  test.each(['FINALIZADA', 'CANCELADA', 'BORRADOR'])('oportunidad %s no admite baja', oportunidad_estado => {
    expect(puedeCancelarInscripcion({ ...base, oportunidad_estado }, ahora)).toBe(false);
  });
  test('cerrada no admite baja de pendiente', () => {
    expect(puedeCancelarInscripcion({ ...base, estado: 'PENDIENTE' }, ahora)).toBe(false);
  });
});

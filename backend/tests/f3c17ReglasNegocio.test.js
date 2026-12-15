const { puedeCancelarInscripcion } = require('../src/utils/inscripcionRules');

const ahora = new Date('2026-12-08T12:00:00Z');
const hora = 60 * 60 * 1000;
const base = {
  estado: 'ACEPTADA',
  oportunidad_estado: 'PUBLICADA',
  fecha_inicio: new Date(+ahora - hora),
  fecha_fin: new Date(+ahora + 48 * hora),
};

describe('F3.C.17 - reglas de cancelación de inscripciones', () => {
  test.each(['PENDIENTE', 'ACEPTADA'])(
    'una oportunidad PUBLICADA permite cancelar %s incluso si ya comenzó',
    estado => {
      expect(
        puedeCancelarInscripcion(
          { ...base, estado, fecha_inicio: new Date(+ahora - hora) },
          ahora
        )
      ).toBe(true);
    }
  );

  test.each(['PENDIENTE', 'ACEPTADA'])(
    'una oportunidad CERRADA no permite cancelar %s',
    estado => {
      expect(
        puedeCancelarInscripcion(
          { ...base, estado, oportunidad_estado: 'CERRADA' },
          ahora
        )
      ).toBe(false);
    }
  );

  test.each(['PENDIENTE', 'ACEPTADA'])(
    'el vencimiento exacto bloquea la cancelación de %s aunque siga PUBLICADA',
    estado => {
      expect(
        puedeCancelarInscripcion(
          { ...base, estado, fecha_fin: ahora },
          ahora
        )
      ).toBe(false);
    }
  );

  test.each(['RECHAZADA', 'CANCELADA', 'COMPLETADA', 'AUSENTE'])(
    'una inscripción en estado %s no admite cancelación',
    estado => {
      expect(
        puedeCancelarInscripcion({ ...base, estado }, ahora)
      ).toBe(false);
    }
  );

  test.each(['FINALIZADA', 'CANCELADA', 'BORRADOR'])(
    'una oportunidad %s no admite cancelaciones',
    oportunidad_estado => {
      expect(
        puedeCancelarInscripcion({ ...base, oportunidad_estado }, ahora)
      ).toBe(false);
    }
  );

  test('rechaza fechas de finalización ausentes o inválidas', () => {
    expect(puedeCancelarInscripcion({ ...base, fecha_fin: null }, ahora)).toBe(false);
    expect(puedeCancelarInscripcion({ ...base, fecha_fin: 'fecha-invalida' }, ahora)).toBe(false);
  });
});

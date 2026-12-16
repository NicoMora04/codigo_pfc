const {
  resolverActivacionVersionada,
} = require('../src/config/perfilVersionadoActivacion');
const {
  habilitada: identidadPublicaHabilitada,
} = require('../src/services/identidadInstitucionalPublicada');
const {
  disponible: sincronizacionDisponible,
} = require('../src/services/perfilSincronizacionInstitucional');

const produccion = {
  DB_NAME: 'geovoluntario',
  DB_HOST: 'db',
  NODE_ENV: 'production',
  MF046A_INTEGRACION: 'true',
  MF046A_ACTIVAR_PRODUCCION: 'true',
  MF047_ACTIVAR_MODULAR_PRODUCCION: 'true',
  MF048_ACTIVAR_PRODUCCION: 'true',
  MF046A_BASE_PRODUCCION_CONFIRMADA: 'geovoluntario',
  MF048_IDENTIDAD_PUBLICA: 'true',
  MF048_SINCRONIZACION: 'true',
};

describe('activación explícita de perfiles versionados en producción', () => {
  test('habilita constructor, lectura pública y sincronización con todas las confirmaciones', () => {
    expect(resolverActivacionVersionada(produccion)).toEqual({
      baseIntegracion: 'geovoluntario',
      habilitada: true,
      habilitarModular: true,
    });
    expect(identidadPublicaHabilitada(produccion)).toBe(true);
    expect(sincronizacionDisponible(produccion)).toBe(true);
  });

  test.each([
    'MF046A_ACTIVAR_PRODUCCION',
    'MF047_ACTIVAR_MODULAR_PRODUCCION',
    'MF048_ACTIVAR_PRODUCCION',
  ])('rechaza el despliegue si %s no está confirmado', (nombre) => {
    const env = { ...produccion, [nombre]: 'false' };
    expect(identidadPublicaHabilitada(env)).toBe(false);
    expect(sincronizacionDisponible(env)).toBe(false);
  });

  test('rechaza una confirmación que no coincide con DB_NAME', () => {
    const env = {
      ...produccion,
      MF046A_BASE_PRODUCCION_CONFIRMADA: 'otra_base',
    };
    expect(() => resolverActivacionVersionada(env)).toThrow(
      'base no autorizada'
    );
    expect(identidadPublicaHabilitada(env)).toBe(false);
  });
});

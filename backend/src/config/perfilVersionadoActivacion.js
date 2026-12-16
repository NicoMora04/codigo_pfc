'use strict';

function produccionConfirmada(env) {
  const nombre = typeof env.DB_NAME === 'string' ? env.DB_NAME.trim() : '';
  return env.NODE_ENV === 'production' &&
    env.MF046A_ACTIVAR_PRODUCCION === 'true' &&
    nombre !== '' &&
    !['postgres', 'codigo_pfc_test'].includes(nombre) &&
    env.MF046A_BASE_PRODUCCION_CONFIRMADA === nombre;
}

// Solo bases autorizadas. Desarrollo y producción requieren consentimientos
// independientes para evitar activar el esquema versionado por accidente.
function resolverActivacionVersionada(env = process.env) {
  const baseIntegracion = env.DB_NAME;
  if (env.MF046A_INTEGRACION !== 'true') {
    return { baseIntegracion, habilitada: false, habilitarModular: false };
  }
  const pruebas = baseIntegracion === 'codigo_pfc_test' && env.NODE_ENV === 'test';
  const local = baseIntegracion === 'voluntariado_db' &&
    env.MF046A_ACTIVAR_BASE_LOCAL === 'true' && env.NODE_ENV !== 'production';
  const produccion = produccionConfirmada(env);
  if (!pruebas && !local && !produccion) {
    throw new Error('MF046A: base no autorizada para integración');
  }
  return { baseIntegracion, habilitada: true,
    habilitarModular: pruebas ||
      (local && env.MF047_ACTIVAR_MODULAR_LOCAL === 'true') ||
      (produccion && env.MF047_ACTIVAR_MODULAR_PRODUCCION === 'true') };
}
module.exports = { produccionConfirmada, resolverActivacionVersionada };

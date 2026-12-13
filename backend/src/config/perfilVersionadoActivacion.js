'use strict';
// Solo bases autorizadas; la base habitual exige dos consentimientos explícitos.
// No habilita despliegues de producción ni modifica datos.
function resolverActivacionVersionada(env = process.env) {
  const baseIntegracion = env.DB_NAME;
  if (env.MF046A_INTEGRACION !== 'true') {
    return { baseIntegracion, habilitada: false, habilitarModular: false };
  }
  const pruebas = baseIntegracion === 'codigo_pfc_test';
  const local = baseIntegracion === 'voluntariado_db' &&
    env.MF046A_ACTIVAR_BASE_LOCAL === 'true' && env.NODE_ENV !== 'production';
  if (!pruebas && !local) throw new Error('MF046A: base no autorizada para integración');
  return { baseIntegracion, habilitada: true,
    habilitarModular: pruebas || (local && env.MF047_ACTIVAR_MODULAR_LOCAL === 'true') };
}
module.exports = { resolverActivacionVersionada };

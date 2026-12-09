import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DONATION_STATES,
  normalizarEstadoDonacion,
  muestraCoordinacionDonacion,
  construirEtapasDonacion,
} from '../src/utils/donationLifecycle.js';

const states = estado => construirEtapasDonacion(estado).map(step => step.visualState);

test('F3D: filters expose only current states', () => {
  assert.deepEqual(DONATION_STATES.map(item => item.value), [null, 'PENDIENTE', 'ACEPTADA', 'RECIBIDA', 'RECHAZADA']);
});
test('F3D: lifecycle has three steps, with no separate coordination phase', () => {
  assert.deepEqual(construirEtapasDonacion('PENDIENTE').map(step => step.id), ['REGISTRADA', 'ACEPTADA', 'RECIBIDA']);
  assert.deepEqual(states('PENDIENTE'), ['current', 'pending', 'pending']);
  assert.deepEqual(states('ACEPTADA'), ['completed', 'current', 'pending']);
  assert.deepEqual(states('RECIBIDA'), ['completed', 'completed', 'current']);
});
test('F3D: rejected donations have their own terminal path', () => {
  assert.deepEqual(construirEtapasDonacion('RECHAZADA').map(step => step.id), ['REGISTRADA', 'RECHAZADA']);
  assert.deepEqual(states('RECHAZADA'), ['completed', 'rejected']);
});
test('F3D: coordination is visible starting at acceptance', () => {
  for (const estado of ['ACEPTADA', 'RECIBIDA', 'COORDINADA']) assert.equal(muestraCoordinacionDonacion(estado), true);
  for (const estado of ['PENDIENTE', 'RECHAZADA', null, undefined, 'OTHER']) assert.equal(muestraCoordinacionDonacion(estado), false);
});
test('F3D: legacy coordinated status is rendered as accepted', () => {
  assert.equal(normalizarEstadoDonacion('COORDINADA'), 'ACEPTADA');
  assert.deepEqual(construirEtapasDonacion('COORDINADA'), construirEtapasDonacion('ACEPTADA'));
});
test('F3D: migrated pending donations do not infer acceptance from historical events', () => {
  const donacion = { estado: 'PENDIENTE', historial: [{ estado: 'ACEPTADA' }, { estado: 'COORDINADA' }] };
  assert.deepEqual(states(donacion.estado), ['current', 'pending', 'pending']);
  assert.equal(muestraCoordinacionDonacion(donacion.estado), false);
});
test('F3D: unknown states do not falsely mark progress', () => {
  assert.deepEqual(states(undefined), ['pending', 'pending', 'pending']);
  assert.deepEqual(states('OTHER'), ['pending', 'pending', 'pending']);
});

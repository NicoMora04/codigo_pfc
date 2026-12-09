import test from 'node:test';
import assert from 'node:assert/strict';
import { getNotificationAction } from '../src/components/notifications/notificationActions.js';

const tipos = [
  'DONACION_COORDINADA',
  'DONACION_COORDINACION_ACTUALIZADA',
  'DONACION_RECHAZADA',
  'DONACION_RECIBIDA',
];

for (const tipo of tipos) {
  test(`${tipo}: acceso directo a la donación del voluntario`, () => {
    const aviso = { tipo, id_donacion: 'donacion-1' };
    let recibido = null;
    const onVerDonaciones = dato => { recibido = dato; };
    const accion = getNotificationAction(aviso, { onVerDonaciones });

    assert.equal(accion.label, 'Ver donación');
    accion.onPress(aviso);
    assert.deepEqual(recibido, aviso);
  });

  test(`${tipo}: no ofrece la acción a Organización`, () => {
    assert.equal(getNotificationAction({ tipo, id_donacion: 'donacion-1' }, {
      modoOrganizacion: true,
      onVerDonaciones: () => {},
    }), null);
  });
}

test('aviso histórico sin referencia conserva acceso al listado', () => {
  const accion = getNotificationAction({ tipo: 'DONACION_COORDINADA' }, {
    onVerDonaciones: () => {},
  });
  assert.equal(accion.label, 'Ver mis donaciones');
});

test('la nueva donación conserva el acceso de Organización', () => {
  const aviso = { tipo: 'NUEVA_DONACION_ORGANIZACION', id_donacion: 'donacion-1' };
  const abrir = () => {};
  const accion = getNotificationAction(aviso, {
    modoOrganizacion: true,
    onVerDonacion: abrir,
  });
  assert.equal(accion.label, 'Ver donación');
  assert.equal(accion.onPress, abrir);
});

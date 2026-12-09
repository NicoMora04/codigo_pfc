import test from 'node:test';
import assert from 'node:assert/strict';
import { validarCantidad, normalizarCantidad } from '../src/utils/donationFormValidation.js';

// Contrato de la cantidad persistida como NUMERIC(10,2).
for (const valor of ['0.01', '1,25', '1.2300', '5', 99999999.99]) {
  test(`F3.D: acepta cantidad representable ${valor}`, () => {
    assert.equal(validarCantidad(valor), null);
    assert.ok(normalizarCantidad(valor) > 0);
  });
}

for (const valor of ['0.001', '0,004', '1.234', '1,001', 0, -1, 100000000, true, [1]]) {
  test(`F3.D: rechaza cantidad inválida ${JSON.stringify(valor)}`, () => {
    assert.ok(validarCantidad(valor));
  });
}

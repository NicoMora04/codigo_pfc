import test from 'node:test';
import assert from 'node:assert/strict';

import {
  clasificarErrorPerfilDonante,
} from '../src/utils/donationDonorErrors.js';


const errorHttp = (status, data) => ({ response: { status, data } });


test('un 404 HTML no se confunde con un donante inexistente', () => {
  const resultado = clasificarErrorPerfilDonante(
    errorHttp(404, '<html>Cannot GET /api/donaciones/recibidas/id/donante</html>')
  );

  assert.equal(resultado.tipo, 'RUTA_NO_DISPONIBLE');
  assert.doesNotMatch(resultado.mensaje, /<html>|Cannot GET/);
});


test('un 404 genérico JSON tampoco afirma que el donante no existe', () => {
  const resultado = clasificarErrorPerfilDonante(
    errorHttp(404, { error: 'Not found' })
  );

  assert.equal(resultado.tipo, '404_NO_IDENTIFICADO');
});


test('el error de dominio explícito distingue un perfil no disponible', () => {
  const resultado = clasificarErrorPerfilDonante(
    errorHttp(404, { codigo: 'DONANTE_NO_ENCONTRADO' })
  );

  assert.equal(resultado.tipo, 'DONANTE_NO_ENCONTRADO');
});


test('la respuesta de dominio anterior mantiene compatibilidad', () => {
  const resultado = clasificarErrorPerfilDonante(
    errorHttp(404, { error: 'Donación no encontrada' })
  );

  assert.equal(resultado.tipo, 'DONANTE_NO_ENCONTRADO');
});


test('un error de conexión no se presenta como perfil inexistente', () => {
  assert.equal(clasificarErrorPerfilDonante(new Error('network')).tipo, 'SIN_RESPUESTA');
});


test('400, 401 y 403 conservan categorías diferentes', () => {
  assert.equal(clasificarErrorPerfilDonante(errorHttp(400)).tipo, 'SOLICITUD_INVALIDA');
  assert.equal(clasificarErrorPerfilDonante(errorHttp(401)).tipo, 'SIN_AUTORIZACION');
  assert.equal(clasificarErrorPerfilDonante(errorHttp(403)).tipo, 'SIN_AUTORIZACION');
});


test('un error interno no expone detalles técnicos del servidor', () => {
  const resultado = clasificarErrorPerfilDonante(
    errorHttp(500, { error: 'internal database error' })
  );

  assert.equal(resultado.tipo, 'ERROR_SERVIDOR');
  assert.doesNotMatch(resultado.mensaje, /database/);
});


test('una respuesta exitosa sin perfil no se confunde con un error de conexión', () => {
  const error = new Error('El servidor no devolvió un perfil');
  error.code = 'RESPUESTA_PERFIL_INVALIDA';
  assert.equal(clasificarErrorPerfilDonante(error).tipo, 'RESPUESTA_PERFIL_INVALIDA');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FILTROS_INSCRIPCIONES, filtrarInscripciones, obtenerEstadoVisualInscripcion,
  puedeCancelarInscripcion, puedeOcultarInscripcion, puedeCalificarInscripcion,
  inscripcionCalificada,
} from '../src/utils/enrollmentUtils.js';

const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const ahora = new Date('2026-12-09T12:00:00Z');
const base = { estado: 'ACEPTADA', oportunidad_estado: 'PUBLICADA',
  fecha_inicio: '2026-12-10T12:00:00Z', fecha_fin: '2026-12-11T12:00:00Z' };

test('M04: filtros cuentan estados efectivos sin duplicar actividad cancelada', () => {
  const items = [base, { ...base, estado: 'PENDIENTE' }, { ...base, oportunidad_estado: 'CANCELADA' }];
  assert.equal(filtrarInscripciones(items, 'TODAS').length, 3);
  assert.equal(filtrarInscripciones(items, 'ACEPTADA').length, 1);
  assert.equal(filtrarInscripciones(items, 'ACTIVIDAD_CANCELADA').length, 1);
  assert.equal(FILTROS_INSCRIPCIONES.reduce((sum, f) => sum + (f.key === 'TODAS' ? 0 : filtrarInscripciones(items, f.key).length), 0), 3);
});
test('M04: retirar pendiente y cancelar aceptada durante vigencia', () => {
  assert.equal(puedeCancelarInscripcion(base, ahora), true);
  assert.equal(puedeCancelarInscripcion({ ...base, estado: 'PENDIENTE' }, ahora), true);
  assert.equal(puedeCancelarInscripcion(base, new Date(base.fecha_fin)), false);
});
test('M04: oportunidad cerrada conserva el límite de 24 horas', () => {
  const cerrada = { ...base, oportunidad_estado: 'CERRADA' };
  assert.equal(puedeCancelarInscripcion(cerrada, ahora), true);
  assert.equal(puedeCancelarInscripcion(cerrada, new Date(ahora.getTime() + 1)), false);
  assert.equal(puedeCancelarInscripcion({ ...cerrada, estado: 'PENDIENTE' }, ahora), false);
});
test('M04: ocultar solo los estados admitidos por la regla vigente', () => {
  for (const estado of ['PENDIENTE', 'ACEPTADA', 'COMPLETADA', 'AUSENTE']) assert.equal(puedeOcultarInscripcion({ ...base, estado }), false);
  for (const estado of ['RECHAZADA', 'CANCELADA']) assert.equal(puedeOcultarInscripcion({ ...base, estado }), true);
  assert.equal(puedeOcultarInscripcion({ ...base, oportunidad_estado: 'CANCELADA' }), true);
});
test('M04: solo una inscripción completada sin calificar permite opinar', () => {
  for (const estado of ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA', 'AUSENTE']) assert.equal(puedeCalificarInscripcion({ ...base, estado }), false);
  assert.equal(puedeCalificarInscripcion({ ...base, estado: 'COMPLETADA' }), true);
  assert.equal(puedeCalificarInscripcion({ ...base, estado: 'COMPLETADA', calificada_por_voluntario: true }), false);
  assert.equal(inscripcionCalificada({ ...base, estado: 'COMPLETADA', calificada_por_voluntario: true }), true);
});
test('M04: una actividad cancelada conserva su distinción visual', () => {
  assert.equal(obtenerEstadoVisualInscripcion({ ...base, oportunidad_estado: 'CANCELADA' }), 'ACTIVIDAD_CANCELADA');
  assert.equal(obtenerEstadoVisualInscripcion({ ...base, estado: 'CANCELADA' }), 'CANCELADA');
});
test('M04: filtros de una fila mantienen desplazamiento de borde a borde', () => {
  const code = source('src/components/enrollments/EnrollmentFilters.js');
  assert.match(code, /FILTROS_INSCRIPCIONES\.map\(\(\{ key \}\) => \[key\]\)/);
  assert.match(code, /<HorizontalEdgeScroll\b[^>]*inset=\{spacing\.lg\}/);
  assert.match(code, /cantidad=\{cantidades\[filtro\.key\]\}/);
});
test('M04: tarjeta muestra portada y solamente detalle y calificación', () => {
  const code = source('src/components/enrollments/EnrollmentCard.js');
  assert.match(code, /getCategoryVisual\(categoria\)/);
  assert.match(code, /<EnrollmentStatusBadge/);
  assert.match(code, /puedeCalificarInscripcion\(inscripcion\)/);
  assert.doesNotMatch(code, /onCancelar|onOcultar/);
});
test('M04: gestión reutiliza guardas y confirma acciones antes de invocarlas', () => {
  const code = source('src/components/enrollments/EnrollmentManagement.js');
  assert.match(code, /tipo === 'CANCELAR' && puedeCancelarInscripcion\(inscripcion\)/);
  assert.match(code, /tipo === 'QUITAR' && puedeOcultarInscripcion\(inscripcion\)/);
  assert.match(code, /<ConfirmModal/);
  assert.match(code, /<CalificacionModal/);
});
test('M04: detalle inicia en participación únicamente desde mis inscripciones', () => {
  const code = source('src/screens/DetalleOportunidadScreen.js');
  assert.match(code, /origenDetalle === 'MIS_INSCRIPCIONES'\s*\? DETAIL_TABS\.PARTICIPACION\s*: DETAIL_TABS\.INFORMACION/);
  assert.match(code, /origenDetalle === 'MIS_INSCRIPCIONES' && inscripcionPropia/);
});
test('M04: navegación tras acciones comprueba vigencia de sesión y pantalla', () => {
  const code = source('App.js');
  const block = code.slice(code.indexOf('onCancelarInscripcion={async id =>'), code.indexOf('onVerOrganizacion=', code.indexOf('onCancelarInscripcion={async id =>')));
  assert.match(block, /handleCancelarInscripcion\(id\)/);
  assert.match(block, /handleOcultarInscripcion\(id\)/);
  assert.equal((block.match(/epoch === navegacionEpochRef\.current/g) || []).length, 2);
  assert.match(block, /volverNativo_OPORTUNIDAD_DETALLE\(\)/);
});

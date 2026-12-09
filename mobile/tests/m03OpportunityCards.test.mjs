import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { obtenerPresentacionPopup } from '../src/components/map/mapOpportunityPresentation.js';
import { admiteInscripciones } from '../src/utils/opportunityAvailability.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const base = { estado: 'PUBLICADA', fecha_inicio: '2026-12-10T09:00:00Z', fecha_fin: '2026-12-10T18:00:00Z', cupo_total: 5, cupos_ocupados: 1, cupos_disponibles: 4 };
const estado = (o, fecha) => obtenerPresentacionPopup(o, 'VOLUNTARIO', new Date(fecha)).estado;

test('M03: próxima y con cupos muestra inscripciones abiertas', () => {
  assert.equal(estado(base, '2026-12-10T08:59:59Z').label, 'Inscripciones abiertas');
});
test('M03: en curso tiene prioridad y no bloquea inscripciones', () => {
  const ahora = new Date(base.fecha_inicio);
  assert.deepEqual(estado(base, ahora), { label: 'En curso', variant: 'info' });
  assert.equal(admiteInscripciones(base, 4, ahora), true);
});
test('M03: sin cupos o vencida no anuncia inscripciones abiertas', () => {
  assert.equal(estado({ ...base, cupos_ocupados: 5, cupos_disponibles: 0 }, '2026-12-10T08:00:00Z').label, 'Sin cupos disponibles');
  assert.equal(estado(base, base.fecha_fin).label, 'Inscripciones cerradas');
});
test('M03: tarjeta voluntaria usa una etiqueta operativa, sin urgencia', () => {
  const card = read('src/components/cards/OpportunityCard.js');
  assert.match(card, /obtenerPresentacionPopup\(oportunidad\)/);
  assert.match(card, /label=\{estadoOperativo.label\}/);
  assert.doesNotMatch(card, /getUrgencyVisual|OpportunityTemporalBadge|oportunidad\.urgencia/);
});
test('M03: organización conserva estado administrativo y quita urgencia', () => {
  const card = read('src/screens/MisOportunidadesScreen.js');
  assert.match(card, /<OpportunityStateBadge\s+estado=\{oportunidad.estado\}/);
  assert.doesNotMatch(card, /getUrgencyVisual|oportunidad\.urgencia|estadoOperativo/);
});
test('M03: el detalle mantiene urgencia', () => {
  assert.match(read('src/components/detail/OpportunityDetailHero.js'), /getUrgencyVisual/);
});

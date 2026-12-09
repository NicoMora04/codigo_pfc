import test from 'node:test';
import assert from 'node:assert/strict';
import { obtenerInformacionCupos } from '../src/utils/capacityUtils.js';
import { initialOpportunityForm, validateOpportunityStep, opportunityPayload } from '../src/utils/organizationOpportunityUtils.js';
import { obtenerPresentacionPopup } from '../src/components/map/mapOpportunityPresentation.js';
import { admiteInscripciones } from '../src/utils/opportunityAvailability.js';
import { summarizeOrganization, planningCardData } from '../src/utils/organizationHomeUtils.js';

const ahora = new Date('2026-12-09T12:00:00Z');
const ilimitada = {estado:'PUBLICADA', fecha_inicio:'2026-12-10T12:00:00Z', fecha_fin:'2026-12-11T12:00:00Z', cupo_total:null, cupo_ilimitado:true, cupos_disponibles:null, cupos_ocupados:8};
const limitada = {...ilimitada, cupo_total:20, cupo_ilimitado:false, cupos_disponibles:12};

test('MF01-M01: ilimitado, desconocido y completo son distintos', () => {
  const i = obtenerInformacionCupos({cupoIlimitado:true,cupoTotal:null,cuposOcupados:8,cuposDisponibles:null});
  assert.equal(i.ilimitado,true); assert.equal(i.ocupados,8); assert.equal(i.disponibilidadConfirmada,null); assert.equal(i.porcentajeOcupacion,null); assert.equal(i.sinCupos,false);
  const desconocido = obtenerInformacionCupos({cupoTotal:null,cuposOcupados:null,cuposDisponibles:null});
  assert.equal(desconocido.ilimitado,false); assert.equal(desconocido.sinCupos,false); assert.equal(desconocido.datosValidos,false);
  const completo = obtenerInformacionCupos({cupoTotal:1,cuposOcupados:1,cuposDisponibles:0});
  assert.equal(completo.ilimitado,false); assert.equal(completo.sinCupos,true);
});
test('MF01-M02: capacidad finita mantiene cálculo y porcentaje', () => {
  const c = obtenerInformacionCupos({cupoTotal:20,cuposOcupados:8,cuposDisponibles:12});
  assert.equal(c.datosValidos,true); assert.equal(c.porcentajeOcupacion,40); assert.equal(c.disponibilidadConfirmada,12);
});
test('MF01-M03: creación y edición precargan modalidad y envían null solo si está activada', () => {
  const base = initialOpportunityForm(); assert.equal(base.cupoIlimitado,false);
  assert.equal(validateOpportunityStep(base,2).field,'cupo');
  const f = {...base,cupoIlimitado:true,cupo:''};
  assert.equal(validateOpportunityStep(f,2),null); assert.equal(opportunityPayload(f,null).cupoTotal,null);
  assert.equal(initialOpportunityForm(ilimitada).cupoIlimitado,true);
  assert.equal(initialOpportunityForm(limitada).cupo,'20');
  const cambiado = {...f,cupoIlimitado:false,cupo:'10'};
  assert.equal(validateOpportunityStep(cambiado,2),null); assert.equal(opportunityPayload(cambiado,null).cupoTotal,10);
});
test('MF01-M04: valores limitados inválidos no pasan validación', () => {
  for(const cupo of ['', ' ', '0', '-1', '1.5', '2147483648', 'abc']) assert.equal(validateOpportunityStep({...initialOpportunityForm(),cupo},2).field,'cupo');
});
test('MF01-M05: mapa y tarjeta identifican cupos ilimitados y mantienen fechas', () => {
  const p = obtenerPresentacionPopup(ilimitada,'VOLUNTARIO',ahora);
  assert.equal(p.cuposTexto,'Cupos ilimitados'); assert.equal(p.estado.label,'Inscripciones abiertas');
  assert.equal(obtenerPresentacionPopup(ilimitada,'ORGANIZACION',ahora).cuposTexto,'8 / ∞ cupos ocupados');
  assert.equal(obtenerPresentacionPopup(limitada,'VOLUNTARIO',ahora).cuposTexto,'12 cupos disponibles');
  assert.equal(obtenerPresentacionPopup(ilimitada,'VOLUNTARIO',new Date(ilimitada.fecha_fin)).cuposTexto,null);
  assert.equal(obtenerPresentacionPopup({...ilimitada,estado:'CERRADA'},'VOLUNTARIO',ahora).estado.label,'Inscripciones cerradas');
});
test('MF01-M06: cupos ilimitados no habilitan inscripciones fuera de vigencia', () => {
  assert.equal(admiteInscripciones(ilimitada,null,ahora),true);
  for(const estado of ['BORRADOR','CERRADA','CANCELADA','FINALIZADA']) assert.equal(admiteInscripciones({...ilimitada,estado},null,ahora),false);
  assert.equal(admiteInscripciones(ilimitada,null,new Date(ilimitada.fecha_fin)),false);
  assert.equal(admiteInscripciones({...ilimitada,eliminado_en:ahora.toISOString()},null,ahora),false);
  assert.equal(admiteInscripciones(limitada,0,ahora),false);
});
test('MF01-M07: planificación distingue ilimitado de capacidad desconocida', () => {
  const p=planningCardData(summarizeOrganization([ilimitada],ahora.getTime()));
  assert.equal(p.ilimitado,true); assert.equal(p.capacityKnown,false); assert.equal(p.occupied,8);
  const f=planningCardData(summarizeOrganization([limitada],ahora.getTime()));
  assert.equal(f.ilimitado,false); assert.equal(f.capacityKnown,true); assert.equal(f.progress,0.4);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { obtenerSituacionTemporal, esOportunidadPublicadaVigente, admiteInscripciones, filtrarOportunidadesPublicadasVigentes } from '../src/utils/opportunityAvailability.js';
import { FILTROS_INSCRIPCIONES, obtenerEstadoVisualInscripcion, filtrarInscripciones, puedeCancelarInscripcion, obtenerMotivoCancelacionNoDisponible, puedeOcultarInscripcion, puedeCalificarInscripcion } from '../src/utils/enrollmentUtils.js';
import { getNotificationAction } from '../src/components/notifications/notificationActions.js';
const now=new Date('2026-12-08T12:00:00Z');
const date=ms=>new Date(+now+ms).toISOString();
const h=3600000;
const op={estado:'PUBLICADA',fecha_inicio:date(24*h),fecha_fin:date(48*h)};
const ins={estado:'ACEPTADA',oportunidad_estado:'PUBLICADA',fecha_inicio:op.fecha_inicio,fecha_fin:op.fecha_fin};
test('F3C17 temporal boundaries',()=>{
  assert.equal(obtenerSituacionTemporal(op,now),'PROXIMA');
  assert.equal(obtenerSituacionTemporal({...op,fecha_inicio:date(0)},now),'EN_CURSO');
  assert.equal(obtenerSituacionTemporal({...op,fecha_inicio:date(-h),fecha_fin:date(0)},now),'VENCIDA');
  assert.equal(obtenerSituacionTemporal({...op,fecha_inicio:'invalid'},now),null);
});
test('F3C17 public visibility includes ongoing and full opportunities',()=>{
  const full={...op,fecha_inicio:date(-h),cupos_disponibles:0};
  assert.deepEqual(filtrarOportunidadesPublicadasVigentes([op,full,{...op,fecha_fin:date(0)},{...op,estado:'CERRADA'}],now),[op,full]);
  assert.equal(admiteInscripciones(full,0,now),false);assert.equal(admiteInscripciones(full,1,now),true);
});
test('F3C17 unavailable states and expiration block enrollment',()=>{
  for(const estado of ['BORRADOR','CERRADA','FINALIZADA','CANCELADA'])assert.equal(admiteInscripciones({...op,estado},5,now),false);
  assert.equal(esOportunidadPublicadaVigente({...op,eliminado_en:date(0)},now),false);
  assert.equal(admiteInscripciones({...op,fecha_fin:date(0)},5,now),false);
});
test('F3C17 published cancellation permits pending and accepted even in progress',()=>{
  for(const estado of ['PENDIENTE','ACEPTADA'])assert.equal(puedeCancelarInscripcion({...ins,estado,fecha_inicio:date(-h)},now),true);
});
test('F3C17 closed opportunity blocks cancellation for accepted and pending',()=>{
  for(const estado of ['PENDIENTE','ACEPTADA']){
    const row={...ins,estado,oportunidad_estado:'CERRADA',fecha_inicio:date(10*24*h)};
    assert.equal(puedeCancelarInscripcion(row,now),false);
  }
  const accepted={...ins,oportunidad_estado:'CERRADA'};
  assert.equal(obtenerMotivoCancelacionNoDisponible(accepted,now),'La organización cerró las inscripciones. Ya no podés cancelar tu participación.');
});
test('F3C17 terminal or expired enrollments cannot cancel',()=>{
  for(const estado of ['RECHAZADA','CANCELADA','COMPLETADA','AUSENTE'])assert.equal(puedeCancelarInscripcion({...ins,estado},now),false);
  for(const oportunidad_estado of ['FINALIZADA','CANCELADA'])assert.equal(puedeCancelarInscripcion({...ins,oportunidad_estado},now),false);
  assert.equal(puedeCancelarInscripcion({...ins,fecha_fin:date(0)},now),false);
  assert.equal(puedeCancelarInscripcion({...ins,fecha_fin:null},now),false);
});
test('F3C17 finalized accepted stays accepted and cannot hide',()=>{
  const row={...ins,oportunidad_estado:'FINALIZADA'};
  assert.equal(obtenerEstadoVisualInscripcion(row),'ACEPTADA');assert.deepEqual(filtrarInscripciones([row],'ACEPTADA'),[row]);
  assert.equal(puedeOcultarInscripcion(row),false);assert.equal(puedeCalificarInscripcion(row),false);
  assert.equal(FILTROS_INSCRIPCIONES.some(f=>f.key==='ACTIVIDAD_FINALIZADA'),false);
});
test('F3C17 cancelled activity remains separate from personal cancellation',()=>{
  const a={...ins,estado:'RECHAZADA',oportunidad_estado:'CANCELADA'},b={...ins,estado:'CANCELADA'};
  assert.deepEqual(filtrarInscripciones([a,b],'ACTIVIDAD_CANCELADA'),[a]);assert.deepEqual(filtrarInscripciones([a,b],'CANCELADA'),[b]);
  assert.equal(puedeOcultarInscripcion(a),true);
});
test('F3C17 rating requires completed participation and is not repeated',()=>{
  for(const estado of ['PENDIENTE','ACEPTADA','AUSENTE','RECHAZADA','CANCELADA'])assert.equal(puedeCalificarInscripcion({...ins,estado}),false);
  assert.equal(puedeCalificarInscripcion({...ins,estado:'COMPLETADA'}),true);assert.equal(puedeCalificarInscripcion({...ins,estado:'COMPLETADA',calificada_por_voluntario:true}),false);
});
test('F3C17 rejected notification links volunteer enrollments only',()=>{
  const onVerInscripciones=()=>{};const n={tipo:'INSCRIPCION_RECHAZADA'};
  assert.equal(getNotificationAction(n,{onVerInscripciones}).onPress,onVerInscripciones);
  assert.equal(getNotificationAction(n,{onVerInscripciones,modoOrganizacion:true}),null);
});
test('F3C17 automatic finalization notification opens activity management for organization',()=>{
  const onGestionarInscripciones=()=>{};
  const action=getNotificationAction(
    {tipo:'OPORTUNIDAD_FINALIZADA_AUTOMATICAMENTE',id_oportunidad:'op'},
    {modoOrganizacion:true,onGestionarInscripciones}
  );
  assert.equal(action.label,'Registrar asistencia');
  assert.equal(action.onPress,onGestionarInscripciones);
  assert.equal(getNotificationAction(
    {tipo:'OPORTUNIDAD_FINALIZADA_AUTOMATICAMENTE',id_oportunidad:'op'},
    {modoOrganizacion:false,onGestionarInscripciones}
  ),null);
});

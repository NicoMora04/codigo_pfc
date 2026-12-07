import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeOrganization, capacityProgress, resolveInstitutionalPhoto, planningCardData } from '../src/utils/organizationHomeUtils.js';
const now = Date.parse('2026-12-07T12:00:00Z');
test('F3A summary counts every state without inferring cancellations', () => {
  const s = summarizeOrganization([{estado:'PUBLICADA',inscripciones_pendientes:'2'},{estado:'CANCELADA'},{estado:'BORRADOR'},{estado:'CERRADA'},{estado:'FINALIZADA'},{estado:'OTHER'}],now);
  assert.equal(s.total,6); assert.equal(s.pending,2); assert.equal(s.metrics.find(m=>m.value==='CANCELADA').count,1); assert.equal(s.metrics.reduce((n,m)=>n+m.count,0),6);
});
test('F3A upcoming excludes past, invalid, draft and closed dates and sorts nearest three', () => {
  const rows=[['late','PUBLICADA','2026-12-20'],['first','PUBLICADA','2026-12-08'],['second','PUBLICADA','2026-12-09'],['third','PUBLICADA','2026-12-10'],['past','PUBLICADA','2026-12-06'],['invalid','PUBLICADA','bad'],['draft','BORRADOR','2026-12-08'],['closed','CERRADA','2026-12-08']].map(([id,estado,fecha_inicio])=>({id,estado,fecha_inicio}));
  assert.deepEqual(summarizeOrganization(rows,now).upcoming.map(o=>o.id),['first','second','third']);
  assert.equal(rows[0].id,'late');
});
test('F3A empty data and capacity progress',()=>{
  const s=summarizeOrganization([],now); assert.equal(s.total,0);assert.equal(s.pending,0);assert.equal(s.upcoming.length,0);assert.ok(s.metrics.every(m=>m.count===0));
  assert.equal(capacityProgress(2,10),.2);assert.equal(capacityProgress(15,10),1);assert.equal(capacityProgress(-1,10),0);assert.equal(capacityProgress(1,0),0);assert.equal(capacityProgress(undefined,5),0);
});

test('planning totals include all future opportunities, not just the three preview rows',()=>{
  const rows=Array.from({length:5},(_,i)=>({estado:'PUBLICADA',fecha_inicio:`2026-12-${10+i}`,cupo_total:10,cupos_ocupados:i}));
  const s=summarizeOrganization(rows,now);
  assert.equal(s.upcomingCount,5);assert.equal(s.upcoming.length,3);assert.equal(s.upcomingAvailableCapacity,40);
  assert.equal(summarizeOrganization([...rows,{estado:'PUBLICADA',fecha_inicio:'2026-12-20',cupo_total:5}],now).upcomingAvailableCapacity,null);
});


test('institutional photo supports trimmed absolute and uploads paths, with no public fallback',()=>{
  const origin='http://192.168.1.18:3000/';
  assert.equal(resolveInstitutionalPhoto(' /uploads/a.png ',origin),origin+'uploads/a.png');
  assert.equal(resolveInstitutionalPhoto('uploads/a.png',origin),origin+'uploads/a.png');
  assert.equal(resolveInstitutionalPhoto('https://example.org/logo.png',origin),'https://example.org/logo.png');
  for(const value of [null,'','javascript:alert(1)','/other/a.png',{},'https://']) assert.equal(resolveInstitutionalPhoto(value,origin),null);
});
test('planning shows nearest opportunity, real occupancy and remaining count',()=>{
  const rows=[{estado:'PUBLICADA',titulo:'Segunda',fecha_inicio:'2026-12-10',cupo_total:10,cupos_ocupados:1},{estado:'PUBLICADA',titulo:'Primera',fecha_inicio:'2026-12-09',localidad:'Santa Fe',provincia:'Santa Fe',cupo_total:20,cupos_ocupados:5}];
  const p=planningCardData(summarizeOrganization(rows,now));
  assert.equal(p.title,'Primera');assert.equal(p.additionalCount,1);assert.equal(p.progress,.25);assert.equal(p.location,'Santa Fe, Santa Fe');assert.equal(p.capacityKnown,true);
  assert.equal(planningCardData(summarizeOrganization([],now)),null);
  assert.equal(planningCardData(summarizeOrganization([{...rows[0],cupos_ocupados:null}],now)).capacityKnown,false);
});

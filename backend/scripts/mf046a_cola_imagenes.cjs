'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {crearCola}=require('../src/services/colaProcesamientoImagen');
const turno=()=>new Promise(r=>setImmediate(r));
const diferido=()=>{let resolver;const promesa=new Promise(r=>resolver=r);return {promesa,resolver};};
test('CP01 seis solicitudes simultáneas completan en FIFO con máximo dos activas',async()=>{
 const cola=crearCola(), puertas=Array.from({length:6},diferido), inicio=[];let activos=0,pico=0;
 const trabajos=puertas.map((p,i)=>cola(async()=>{inicio.push(i);pico=Math.max(pico,++activos);await p.promesa;activos--;return i;}));
 await turno();assert.deepEqual(inicio,[0,1]);
 for(let i=0;i<6;i++){puertas[i].resolver();await turno();}
 assert.deepEqual(await Promise.all(trabajos),[0,1,2,3,4,5]);assert.deepEqual(inicio,[0,1,2,3,4,5]);assert.equal(pico,2);
});
test('CP02 cola llena rechaza 503 sin ejecutar tarea sobrante',async()=>{
 const cola=crearCola({concurrencia:1,maxPendientes:1}),p=diferido();let extra=false;
 const a=cola(()=>p.promesa),b=cola(()=>2);
 await assert.rejects(cola(()=>{extra=true;}),{status:503});p.resolver(1);assert.deepEqual(await Promise.all([a,b]),[1,2]);assert.equal(extra,false);
});
test('CP03 espera agotada no ejecuta tarea tardía',async()=>{
 const cola=crearCola({concurrencia:1,esperaMs:20}),p=diferido();let ejecutada=false;
 const a=cola(()=>p.promesa);await assert.rejects(cola(()=>{ejecutada=true;}),{status:503});p.resolver();await a;await turno();assert.equal(ejecutada,false);assert.equal(await cola(()=>3),3);
});
test('CP04 fallo libera cupo y no bloquea siguientes imágenes',async()=>{
 const cola=crearCola({concurrencia:1});const a=cola(()=>{throw Error('fallo');}),b=cola(()=>42);await assert.rejects(a,/fallo/);assert.equal(await b,42);
});

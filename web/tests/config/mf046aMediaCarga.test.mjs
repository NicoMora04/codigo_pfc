import test from 'node:test'
import assert from 'node:assert/strict'
import { cargarMediaConReintentos, esperarMedia } from '../../src/services/borradorMediaCarga.js'
const error = status => Object.assign(new Error('HTTP'), {status})
const pausa = async () => {}
test('PV01 recupera 503 transitorio sin cambiar ruta', async () => {
 let n=0; const p=[]; const blob=new Blob(['a']);
 assert.equal(await cargarMediaConReintentos('/privada',undefined,async r=>{assert.equal(r,'/privada');if(++n<3)throw error(503);return blob},async ms=>p.push(ms)),blob)
 assert.equal(n,3);assert.deepEqual(p,[250,600])
})
test('PV02 no reintenta permisos ni recurso inexistente', async () => {
 for(const status of [401,403,404,400]) {let n=0; await assert.rejects(cargarMediaConReintentos('x',undefined,async()=>{n++;throw error(status)},pausa),{status});assert.equal(n,1)}
})
test('PV03 agota presupuesto y no entra en bucle', async () => {
 let n=0;await assert.rejects(cargarMediaConReintentos('x',undefined,async()=>{n++;throw error(503)},pausa),{status:503});assert.equal(n,5)
})
test('PV04 cancelación durante espera impide nuevas solicitudes', async () => {
 const a=new AbortController();let n=0;const p=cargarMediaConReintentos('x',a.signal,async()=>{n++;throw error(503)},async(ms,s)=>{a.abort();await esperarMedia(ms,s)});await assert.rejects(p,{name:'AbortError'});assert.equal(n,1)
})
test('PV05 respuesta tardía tras desmontaje no se devuelve', async () => {
 const a=new AbortController();await assert.rejects(cargarMediaConReintentos('x',a.signal,async()=>{a.abort();return new Blob(['a'])},pausa),{name:'AbortError'})
})
test('PV06 fallo temporal de red se recupera', async () => {
 let n=0;assert.equal(await cargarMediaConReintentos('x',undefined,async()=>{if(++n===1)throw new TypeError('network');return 'ok'},pausa),'ok')
})

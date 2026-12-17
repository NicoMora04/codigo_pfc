import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('solo los registros solicitan aceptación y el arranque de sesión no monta un aviso legal',()=>{
 const app=read('App.js')
 assert.doesNotMatch(app,/LegalSessionNotice|LegalSessionGate/)
 for(const f of ['RegisterVoluntario','RegisterOrganizacion']){
   const source=read('src/screens/'+f+'.js')
   assert.match(source,/aceptacion_legal:\s*legal\.payload/)
   assert.match(source,/if \(!legal\.ready\) return/)
 }
})
test('perfiles usan filas estándar y un lector bajo demanda sin casillas ni actualización manual',()=>{
 const component=read('src/components/legal/LegalConsent.js')
 assert.doesNotMatch(component,/Actualizar documentos|\/aceptacion|LegalSessionNotice/)
 const reader=component.slice(component.indexOf('export function LegalDocumentReader'),component.indexOf('export function LegalFields'))
 assert.doesNotMatch(reader,/checkbox|aceptar/i)
 const profiles=component.slice(component.indexOf('export function LegalProfileLinks'),component.indexOf('const styles='))
 assert.match(profiles,/if \(!tipo\) return/)
 assert.match(profiles,/<ProfileActionRow/)
 assert.match(profiles,/<LegalDocumentReader/)
 for(const f of ['MiPerfilVoluntarioScreen','MiOrganizacionScreen']) assert.match(read('src/screens/'+f+'.js'),/<LegalProfileLinks\/>/)
})

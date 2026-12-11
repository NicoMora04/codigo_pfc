import { test } from 'node:test'
import assert from 'node:assert/strict'
import { featuredOrganizations, organizationDestination } from '../../src/components/home/organizationFeatured.js'
const org = (n, extra={}) => ({id_organizacion:`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`,nombre_visible:`Org ${n}`, ...extra})
test('destino publicado usa slug confirmado',()=>assert.equal(organizationDestination(org(1,{slug:'cruz-azul',tiene_perfil_publico:true})),'/organizaciones/cruz-azul'))
test('sin página publicada usa ID incluso con slug antiguo',()=>assert.equal(organizationDestination(org(1,{slug:'viejo',tiene_perfil_publico:false})),`/organizaciones/id/${org(1).id_organizacion}`))
test('slug inválido no construye ruta arbitraria',()=>assert.equal(organizationDestination(org(1,{slug:'../mi-perfil',tiene_perfil_publico:true})),`/organizaciones/id/${org(1).id_organizacion}`))
test('ID inválido no genera enlace',()=>assert.equal(organizationDestination({id_organizacion:'../foo',slug:'foo',tiene_perfil_publico:true}),null))
test('preserva orden de servidor, elimina duplicados y limita a seis',()=>assert.deepEqual(featuredOrganizations([org(9),org(9),null,...Array.from({length:8},(_,i)=>org(i))]).map(o=>o.nombre_visible),['Org 9','Org 0','Org 1','Org 2','Org 3','Org 4']))
test('no rellena ni inventa organizaciones',()=>{assert.deepEqual(featuredOrganizations([]),[]);assert.throws(()=>featuredOrganizations(null))})

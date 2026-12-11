import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicLocation, opportunityDetailLocation, organizationDetailLocation, initials, publicImageUrl, opportunityBadges } from '../../src/components/ui/portalPresentation.js'
const now = Date.parse('2026-12-10T12:00:00Z')
const active = { estado: 'PUBLICADA', fecha_inicio: '2026-12-09T12:00:00Z', fecha_fin: '2026-12-11T12:00:00Z' }
test('ubicación pública parcial y vacía', () => { assert.equal(publicLocation({ localidad: 'Santa Fe', provincia: null }), 'Santa Fe'); assert.equal(publicLocation(null), ''); assert.equal(initials(' Fundación Esperanza '), 'FE') })
test('URLs relativas y absolutas válidas; rechaza esquemas y credenciales', () => { assert.equal(publicImageUrl('/uploads/a.png'), '/uploads/a.png'); assert.equal(publicImageUrl('/uploads/a.png','https://example.org'), 'https://example.org/uploads/a.png'); assert.equal(publicImageUrl('https://example.org/a.png'), 'https://example.org/a.png'); for (const value of ['javascript:alert(1)','//example.org/a','https://u:p@example.org/a','/private/a',null]) assert.equal(publicImageUrl(value),null) })
test('cupos ilimitados y actividad en curso', () => { assert.deepEqual(opportunityBadges({...active,cupo_ilimitado:true,cupos_disponibles:null},now).map(x=>x.label),['En curso','Cupos ilimitados']) })
test('cupo completo, unitario y desconocido', () => { assert.equal(opportunityBadges({...active,cupos_disponibles:0},now).at(-1).label,'Sin cupos'); assert.equal(opportunityBadges({...active,cupos_disponibles:1},now).at(-1).label,'1 cupo disponible'); assert.deepEqual(opportunityBadges({...active,cupos_disponibles:null},now).map(x=>x.label),['En curso']) })
test('cancelada, eliminada, vencida o fecha inválida no anuncia cupos', () => { for (const changes of [{estado:'CANCELADA'},{eliminado_en:'2026-12-09'},{fecha_fin:'2026-12-10T12:00:00Z'},{fecha_fin:'invalid'}]) assert.deepEqual(opportunityBadges({...active,cupo_ilimitado:true,cupos_disponibles:20,...changes},now),[{label:'No vigente',tone:'neutral'}]) })

test('dirección de oportunidad exacta, aproximada y datos parciales sin duplicados', () => {
  const base = {direccion:'Calle 123',localidad:'Santa Fe',provincia:' Santa Fe '}
  assert.equal(opportunityDetailLocation({...base,ubicacion_publica:{tipo:'EXACTA',radio_km:null}}),'Calle 123, Santa Fe')
  assert.equal(opportunityDetailLocation({...base,ubicacion_publica:{tipo:'RADIO',radio_km:2}}),'Santa Fe')
  assert.equal(opportunityDetailLocation({...base,direccion:'Calle 123, Santa Fe',ubicacion_publica:{tipo:'EXACTA',radio_km:null}}),'Calle 123, Santa Fe')
  assert.equal(opportunityDetailLocation(base),'Santa Fe')
  assert.equal(opportunityDetailLocation(null),'')
})
test('dirección institucional solo exacta y compatibilidad con perfil anterior', () => {
  const loc={direccion:'Calle 123',localidad:'Rosario',provincia:'Santa Fe'}
  assert.equal(organizationDetailLocation({ubicacion_institucional:{...loc,es_aproximada:false}}),'Calle 123, Rosario, Santa Fe')
  for (const es_aproximada of [true,null,undefined]) assert.equal(organizationDetailLocation({ubicacion_institucional:{...loc,es_aproximada}}),'Rosario, Santa Fe')
  assert.equal(organizationDetailLocation({ubicacion_aproximada:{localidad:'Santa Fe',provincia:'Santa Fe'}}),'Santa Fe')
})

test('detalle carga Leaflet de forma diferida solo con coordenadas públicas válidas', () => {
  const page = readFileSync(new URL('../../src/pages/PublicOpportunityPage.jsx', import.meta.url), 'utf8')
  assert.match(page, /lazy\(\(\) => import\('..\/components\/map\/PublicLocationMap.jsx'\)\)/)
  assert.match(page, /publicMapLocation\(o.ubicacion_publica\) \? <MapLoadBoundary>/)
  assert.doesNotMatch(page, /import PublicLocationMap from/)
})

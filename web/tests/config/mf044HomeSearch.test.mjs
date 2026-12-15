import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { organizationSearchUrl, readOrganizationSearch, organizationSearchParams } from '../../src/components/home/homeSearch.js'
test('búsqueda vacía abre el directorio', () => assert.equal(organizationSearchUrl({nombre:'  '}), '/organizaciones'))
test('nombre, categoría y localidad se codifican juntos', () => {
  const url = new URL(organizationSearchUrl({nombre:' Acción & ayuda ', idTipoActividad:3, ubicacion:' Santa Fe '}), 'https://localhost')
  assert.equal(url.pathname,'/organizaciones')
  assert.deepEqual(Object.fromEntries(url.searchParams), {nombre:'Acción & ayuda',id_tipo_actividad:'3',ubicacion:'Santa Fe'})
})
test('localidad independiente', () => assert.equal(organizationSearchUrl({ubicacion:'Laguna Paiva'}), '/organizaciones?ubicacion=Laguna+Paiva'))
test('recurso WebP local incluido', () => {
  const bytes=readFileSync(new URL('../../public/images/hero-voluntariado-costanera.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',0,4),'RIFF'); assert.equal(bytes.toString('ascii',8,12),'WEBP')
})

test('restaura los tres filtros aplicados desde la URL', () => {
  const filtros = {nombre:'Acción & ayuda',idTipoActividad:'3',ubicacion:'Santa Fe'}
  const url = new URL(organizationSearchUrl(filtros), 'https://localhost')
  assert.deepEqual(readOrganizationSearch(url.search), filtros)
  assert.equal(organizationSearchParams(readOrganizationSearch(url.search)).toString(), url.search.slice(1))
})
test('URL vacía y parámetros ajenos no inventan filtros', () => {
  assert.deepEqual(readOrganizationSearch('?otro=1&nombre=%20'), {nombre:'',idTipoActividad:'',ubicacion:''})
})
test('la foto conserva el texto alternativo sin leyenda visible', () => {
  const source = readFileSync(new URL('../../src/components/home/HomeHero.jsx',import.meta.url),'utf8')
  assert.match(source, /alt="Personas voluntarias preparando donaciones de alimentos junto al río"/)
  assert.doesNotMatch(source, /<figcaption|Imagen ilustrativa de voluntariado/)
})

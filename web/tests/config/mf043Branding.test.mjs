import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = p => readFileSync(new URL('../../'+p, import.meta.url), 'utf8')
test('MF043-01 logo web idéntico al recurso móvil', () => {
  assert.equal(read('public/geovoluntario-logo.svg'), read('../mobile/assets/geovolunteer-logo.svg'))
  assert.match(read('src/components/branding/BrandLogo.jsx'), /src="\/geovoluntario-logo.svg"/)
})
test('MF043-02 metadatos y favicon', () => {
  assert.match(read('index.html'), /<title>GeoVoluntario<\/title>/)
  assert.match(read('index.html'), /rel="icon"[^>]+geovoluntario-logo.svg/)
})
test('MF043-03 navegación preserva destinos y sesión', () => {
  const s=read('src/components/AppLayout.jsx')
  assert.match(s,/useSesion\(\)/)
  assert.match(s,/sesion.inicializada/)
  for (const p of ['/organizaciones','/mi-perfil','/acceso-organizacion']) assert.ok(s.includes(p))
  assert.match(s,/aria-expanded=\{menuOpen\}/)
})
test('MF043-04 sistema visual cargado y paleta', () => {
  assert.match(read('src/main.jsx'),/design-system.css/)
  for (const color of ['#1F6F5C','#164C40','#369B7C','#E6F2EF','#F4B942','#FFFFFF','#F6F8F7','#1F2937']) assert.ok(read('src/styles/design-system.css').includes(color))
})

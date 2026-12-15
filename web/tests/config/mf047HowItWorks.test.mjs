import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url),'utf8')
const page=read('../../src/pages/HomePage.jsx')
const component=read('../../src/components/home/HomeHowItWorks.jsx')
const css=read('../../src/components/home/home-how-it-works.css')
test('Inicio conserva orden organizaciones, mapa y cómo funciona; registro independiente',()=>{
  const positions=['<HomeOrganizations />','<HomeMap />','<HomeHowItWorks />'].map(x=>page.indexOf(x)); assert.ok(positions.every((p,i)=>p>=0&&(i===0||p>positions[i-1]))); assert.doesNotMatch(page,/onSubmit=\{manejarRegistroVoluntario\}/); assert.match(read('../../src/pages/RegistroVoluntarioPage.jsx'),/onSubmit=\{manejarRegistroVoluntario\}/); assert.doesNotMatch(page,/className="participation-grid"/)
})
test('recorridos cerrados inicialmente, exclusivos y desmontables',()=>{
  assert.match(component,/useState\(null\)/); assert.match(component,/current === journey.key \? null : journey.key/); assert.match(component,/hidden=\{open !== journey.key\}/); assert.match(component,/open === journey.key &&/); assert.match(css,/\.gv-how-panel\[hidden\]\s*\{\s*display:\s*none/)
})
test('diseño adaptable, foco visible y movimiento reducido',()=>{
  assert.match(css,/repeat\(3, minmax\(0, 1fr\)\)/); assert.match(css,/max-width: 700px/); assert.match(css,/:focus-visible/); assert.match(css,/prefers-reduced-motion: reduce/)
})

test('mapa abierto inicialmente, carga diferida y desmontaje al cerrar', () => {
  const map = read('../../src/components/home/HomeMap.jsx')
  const style = read('../../src/components/home/home-map.css')

  assert.match(map, /\[open,setOpen\]=useState\(true\)/)
  assert.match(map, /hidden=\{!open\}/)
  assert.match(map, /open&&\(near\?<HomeMapContent\/>/)
  assert.match(map, /aria-expanded=\{open\}/)
  assert.match(map, /new IntersectionObserver/)
  assert.match(map, /observer.disconnect\(\)/)
  assert.match(style, /#gv-home-map-panel\[hidden\]\{display:none!important\}/)
})

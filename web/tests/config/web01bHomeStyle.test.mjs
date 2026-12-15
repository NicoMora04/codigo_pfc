import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('Inicio tiene una superficie blanca continua y decoración local continua a lo largo de la página',()=>{
 const css=read('src/styles/portal-refinement.css')
 assert.match(css, /gv-home-ambient > main\s*\{\s*background: var\(--gv-glow-home\);/)
 assert.match(css,/\.gv-home-faq,\.gv-home-final\)\{background:transparent\}/)
 assert.match(css,/\.gv-home-hero\{background:transparent\}/)
 assert.match(read('public/images/home-hero-lines.svg'), /stroke-opacity="\.13"/)
})
test('pie centrado conserva enlaces y descarga sin referencia académica',()=>{
 const footer=read('src/components/AppFooter.jsx')
 assert.doesNotMatch(footer,/Proyecto Final de Carrera|<span>Voluntariado Geolocalizado<\/span>/)
 assert.match(footer,/Todos los derechos reservados/)
 assert.match(footer,/id="gv-app-download"/)
 assert.match(footer,/QRCodeSVG value=\{pageUrl\}/)
 for(const path of ['/organizaciones','/registro-voluntario','/acceso-organizacion']) assert.ok(footer.includes(`to="${path}"`))
 assert.match(read('src/styles/portal-refinement.css'),/footer-bottom\{justify-content:center;align-items:center;text-align:center\}/)
})
test('tarjeta compartida sin etiqueta visual, sin ficha básica',()=>{
 const card=read('src/components/ui/PortalUI.jsx').split('export function OrganizationCard')[1].split('function OpportunityMetaIcon')[0]
 assert.doesNotMatch(card,/Verificada|verified/)
 assert.match(card,/className="gv-card-logo"/)
 assert.match(card,/to=\{to\}/)
 assert.match(card,/todavía no tiene una página personalizada publicada/)
 assert.match(read('src/routes/AppRoutes.jsx'), /<Navigate to="\/organizaciones" replace \/>/)
})

test('WEB-07F aplica difuminados localizados y conserva la decoración adaptable', () => {
  const ambient = read('src/styles/portal-ambient.css').split('/* WEB-07F:')[1]
  assert.match(ambient, /--gv-glow-home:[\s\S]*?radial-gradient/)
  assert.match(ambient, /--gv-glow-directory:[\s\S]*?radial-gradient/)
  assert.match(ambient, /--gv-glow-auth:[\s\S]*?radial-gradient/)
  assert.match(ambient, /home-hero-lines\.svg/)
  assert.match(ambient, /repeat-y/)
  assert.match(ambient, /@media \(max-width: 650px\)/)
  assert.match(ambient, /\.vg-auth-page \.vg-auth-background\s*\{\s*background: var\(--gv-glow-auth\)/)
  for (const path of ['login-organizacion.css', 'registro-voluntario.css']) {
    const css = read(`src/pages/${path}`)
    assert.match(css, /background: var\(--gv-glow-auth\)/)
    assert.doesNotMatch(css, /background-size:\s*900px 650px/)
  }
  assert.doesNotMatch(ambient, /position:\s*fixed|animation:|https?:|\.gv-opportunity-page|\.gv-editor-surface/)
})

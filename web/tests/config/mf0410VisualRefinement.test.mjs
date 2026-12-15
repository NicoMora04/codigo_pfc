import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('acceso institucional comparte estructura visual y mantiene autenticación y destinos',()=>{
  const s=read('src/pages/LoginOrganizacionPage.jsx')
  for(const token of ['gv-register-grid','gv-register-brand','gv-register-card','BrandLogo','await iniciarSesion(','email.trim()','ESTADOS_SESION.AUTENTICANDO','ESTADOS_SESION.RESTAURANDO','ESTADOS_SESION.CERRANDO',"sesion.usuario?.rol === 'ORGANIZACION'",'to="/mi-perfil"','to="/restablecer-contrasena"','to="/#gv-home-app"','disabled={autenticacionEnCurso}','role="alert"'])assert.ok(s.includes(token),token)
})
test('acceso permite mostrar contraseña sin enviar formulario, diseño adaptable y foco',()=>{
  const s=read('src/pages/LoginOrganizacionPage.jsx'),css=read('src/pages/login-organizacion.css')
  assert.match(s,/type=\{passwordVisible \? 'text' : 'password'\}/);assert.match(s,/type="button" className="gv-institution-eye"/);assert.match(s,/aria-busy=\{autenticacionEnCurso\}/)
  assert.match(css,/max-width:\s*850px/);assert.match(css,/prefers-reduced-motion: reduce/);assert.match(css,/:focus-within/);assert.match(css,/min-height:\s*52px/)
})
test('fondo estático compartido en Inicio y directorio sin alterar plantillas',()=>{
  const s=read('src/styles/portal-ambient.css'),layout=read('src/components/AppLayout.jsx')
  assert.match(read('src/main.jsx'),/portal-ambient.css/);assert.match(layout,/gv-home-ambient/);assert.match(layout,/location.pathname === '\/organizaciones'/)
  assert.match(s,/radial-gradient/);assert.match(s,/gv-home-ambient > main/);assert.match(s,/gv-directory > main/);assert.match(s,/portal-ambient.svg/);assert.match(s,/\.gv-shell\.gv-ambient \.gv-opportunity-page\{background:transparent/);assert.match(s,/\.vg-auth-page \.vg-auth-background/)
  assert.doesNotMatch(s,/animation:|position:\s*fixed|https?:|\.template-(classic|community)/);assert.match(read('public/images/portal-ambient.svg'),/<svg/)
  assert.match(read('src/pages/RegistroVoluntarioPage.jsx'),/gv-register-page gv-ambient/);assert.match(read('src/routes/AppRoutes.jsx'),/gv-ambient gv-editor-surface/)
})
test('información de Android mantiene ancla y navegación desde autenticación',()=>{
  assert.match(read('src/components/AppFooter.jsx'),/id="gv-app-download"/);assert.match(read('src/components/AppLayout.jsx'),/['"]#gv-app-download['"]:/);assert.match(read('src/components/AppLayout.jsx'),/scrollIntoView\?\./)
})

test('anclas de app y FAQ únicas, abiertas por enlace y alineadas tras cambios de tamaño',()=>{const home=read('src/pages/HomePage.jsx'),app=read('src/components/home/HomeAppPresentation.jsx'),faq=read('src/components/home/HomeFaq.jsx'),layout=read('src/components/AppLayout.jsx');assert.match(app,/id="gv-home-app"/);assert.match(faq,/id="gv-home-faq"/);assert.match(home,/openFromLink=\{hash === '#gv-home-app'\}/);assert.match(home,/openFromLink=\{hash === '#gv-home-faq'\}/);assert.match(layout,/ResizeObserver/);assert.match(layout,/observer\?\.disconnect/);assert.match(read('src/pages/LoginOrganizacionPage.jsx'),/to="\/#gv-home-faq"/)})

import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(raiz, 'dist')
const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'))
const keys = Object.keys(manifest)
const principal = keys.find(k => manifest[k].isEntry && (k==='index.html' || manifest[k].src==='index.html'))
assert.ok(principal, 'No se encontró la entrada de index.html')
function entrada(sufijo) {
  const k = keys.find(k => k.endsWith(sufijo))
  assert.ok(k, `No existe entrada separada: ${sufijo}`)
  assert.equal(manifest[k].isDynamicEntry, true, `${sufijo} no es dinámica`)
  return k
}
const gestion = entrada('pages/MiPerfilOrganizacionPage.jsx')
const publico = entrada('pages/PerfilOrganizacionPage.jsx')
const preview = entrada('pages/PrevisualizacionPerfilPage.jsx')
const editor = entrada('studio/ConstructorInstitucional.jsx')
function cierre(k, visitados=new Set()) {
  if (visitados.has(k)) return visitados
  assert.ok(manifest[k], `Importación ausente: ${k}`)
  visitados.add(k)
  for (const dep of manifest[k].imports || []) cierre(dep, visitados)
  return visitados
}
const inicial=cierre(principal), soloGestion=cierre(gestion), soloPublico=cierre(publico), soloPreview=cierre(preview)
for (const k of [gestion,publico,preview,editor]) assert.ok(!inicial.has(k), `Entrada inicial incluye ${k}`)
for (const [nombre,g] of [['gestión',soloGestion],['perfil público',soloPublico],['vista previa',soloPreview]]) assert.ok(!g.has(editor), `${nombre} arrastra el constructor`)
assert.ok([...soloGestion].some(k => (manifest[k].dynamicImports || []).includes(editor)), 'Gestión no carga editor mediante importación dinámica')
// Además de la topología del manifest, detectar código o CSS de Studio que
// hubiese sido promovido accidentalmente a un chunk compartido estático.
const archivosDe = g => new Set([...g].flatMap(k => [manifest[k].file,...(manifest[k].css||[])]))
for (const [nombre,g] of [['inicio',inicial],['gestión',soloGestion],['perfil público',soloPublico],['vista previa',soloPreview]]) {
  for (const f of archivosDe(g)) {
    if (!/\.(?:m?js|css)$/.test(f)) continue
    const contenido = readFileSync(resolve(dist,f),'utf8')
    assert.ok(!contenido.includes('Constructor de perfiles institucionales') && !contenido.includes('.gv-studio{') && !contenido.includes('.gvs-topbar'), `${nombre} contiene código/estilos de Studio: ${f}`)
  }
}
const editorArchivos=archivosDe(cierre(editor))
assert.ok([...editorArchivos].filter(f=>/\.m?js$/.test(f)).some(f=>readFileSync(resolve(dist,f),'utf8').includes('Constructor de perfiles institucionales')), 'No se encontró el constructor real en su carga diferida')
// CSS y JS se contabilizan una sola vez, incluso si hay dependencias compartidas.
function medir(g) {
  const archivos = archivosDe(g)
  const js=[...archivos].filter(f=>/\.m?js$/.test(f)), css=[...archivos].filter(f=>f.endsWith('.css'))
  const bytes=files=>files.reduce((n,f)=>n+statSync(resolve(dist,f)).size,0)
  const gzip=files=>files.reduce((n,f)=>n+gzipSync(readFileSync(resolve(dist,f))).length,0)
  return {js:js.length,js_kB: +(bytes(js)/1000).toFixed(2),js_gzip_kB: +(gzip(js)/1000).toFixed(2),css_kB: +(bytes(css)/1000).toFixed(2)}
}
console.log('F.8 — manifest de producción: separación correcta')
console.table({inicio:medir(inicial),gestion:medir(soloGestion),perfilPublico:medir(soloPublico),vistaPrevia:medir(soloPreview),editor:medir(cierre(editor))})
console.log('JS inicial (entrada e imports estáticos): no incluye rutas privadas ni constructor.')
console.log('Las cifras no suman descargas dinámicas posteriores ni recursos multimedia.')

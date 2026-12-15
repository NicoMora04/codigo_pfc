import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {directoryUrl, readDirectorySearch, directoryApiFilters, appliedChips, normalizeOrder} from '../../src/components/directory/directoryFilters.js'

const filters={nombre:'Ayuda & acción',idTipoActividad:['2','3'],ubicacion:'Santa Fe',orden:'disponibilidad'}

test('URL conserva filtros y orden sin alterar contrato de Inicio',()=>{
  const url=new URL(directoryUrl(filters),'https://localhost')
  assert.deepEqual(readDirectorySearch(url.search),filters)
  assert.deepEqual(url.searchParams.getAll('id_tipo_actividad'),['2','3'])
  assert.equal(url.searchParams.get('orden'),'disponibilidad')
})

test('orden predeterminado omite parámetro y preserva contrato anterior',()=>{
  assert.equal(directoryUrl({orden:'nombre_asc'}),'/organizaciones')
  assert.deepEqual(directoryApiFilters({nombre:'Ayuda'}),{nombre:'Ayuda',idTipoActividad:[],ubicacion:''})
})

test('orden inválido vuelve al predeterminado',()=>{
  assert.equal(normalizeOrder('invalido'),'nombre_asc')
  assert.equal(readDirectorySearch('?orden=otro').orden,'nombre_asc')
})

test('orden explícito llega al servicio con filtros normalizados',()=>assert.deepEqual(directoryApiFilters(filters),filters))

test('chips representan filtros aplicados y múltiples etiquetas',()=>{
  assert.deepEqual(
    appliedChips(filters,[{id_tipo_actividad:2,nombre:'Educación'},{id_tipo_actividad:3,nombre:'Salud'}]),
    [
      {key:'nombre',label:'Nombre: Ayuda & acción'},
      {key:'idTipoActividad',value:'2',label:'Etiqueta: Educación'},
      {key:'idTipoActividad',value:'3',label:'Etiqueta: Salud'},
      {key:'ubicacion',label:'Ubicación: Santa Fe'},
    ]
  )
  assert.deepEqual(appliedChips({}),[])
})

test('hero visual, campos blancos y selector compacto de etiquetas',()=>{
  const page=readFileSync(new URL('../../src/pages/OrganizacionesPage.jsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../../src/pages/organizaciones-directory.css',import.meta.url),'utf8')
  assert.match(page,/Directorio solidario/)
  assert.match(page,/gv-directory-tag-filter__toggle/)
  assert.match(page,/aria-controls="gv-directory-tags-panel"/)
  assert.match(page,/id="nombre"/)
  assert.match(page,/id="ubicacion"/)
  assert.match(css,/input\[type="search"\]\s*\{[^}]*background:\s*#fff[^}]*color:\s*#183a30/s)
  assert.match(css,/gv-directory-hero__content/)
  assert.match(css,/@media \(max-width: 760px\)/)
  assert.doesNotMatch(page,/Los filtros aplicados se conservan al recargar o volver atrás/)
  assert.doesNotMatch(css,/@keyframes|animation:/)
})


test('portada editorial única, foto local, contraste explícito y sin mensajes técnicos',()=>{
  const page=readFileSync(new URL('../../src/pages/OrganizacionesPage.jsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../../src/pages/organizaciones-directory.css',import.meta.url),'utf8')
  assert.match(page,/src="\/images\/hero-voluntariado-costanera\.webp" alt=""/)
  assert.doesNotMatch(page,/Explorá sin fricción|Encontrá más fácil|gv-directory-hero__panel|gv-directory-hero__badges/)
  assert.match(css,/gv-directory-hero__copy h1\s*\{\s*color: #fff;/)
  assert.match(css,/gv-directory-hero__copy p\s*\{\s*color: #eaf5ef;/)
})


test('directorio reutiliza tarjeta completa y hover accesible, sin mapa ni animación de aparición',()=>{
  const page=readFileSync(new URL('../../src/pages/OrganizacionesPage.jsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../../src/pages/organizaciones-directory.css',import.meta.url),'utf8')
  assert.match(page,/<OrganizationCard[\s\S]*?to=\{organizationDestination\(organizacion\)\}[\s\S]*?wholeCard/)
  assert.doesNotMatch(page,/HomeDiscoveryMap|PublicLocationMap|<MapContainer/)
  assert.match(css,/@media \(hover:hover\) and \(pointer:fine\)/)
  assert.match(css,/translateY\(-5px\)/)
  assert.match(css,/prefers-reduced-motion: reduce/)
  assert.match(css,/gv-organization-link:focus-visible/)
  assert.doesNotMatch(css,/@keyframes|animation:/)
})


test('WEB-02 reutiliza portada, fondo, iconos y skeleton de Inicio',()=>{
  const page=readFileSync(new URL('../../src/pages/OrganizacionesPage.jsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../../src/pages/organizaciones-directory.css',import.meta.url),'utf8')
  assert.match(page,/<OpportunityCategoryCover category=\{tipo.nombre\}/)
  assert.match(page,/<Skeleton label="Cargando organizaciones"/ )
  assert.match(page,/gv-directory-results-bar/)
  assert.match(css, /background: var\(--gv-glow-directory\)/)
  assert.match(css,/var\(--gv-max-width\)/)
})


test('WEB-02B filtros abiertos y compactos, con iconos y acciones accesibles',()=>{
  const page=readFileSync(new URL('../../src/pages/OrganizacionesPage.jsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../../src/pages/organizaciones-directory.css',import.meta.url),'utf8')
  assert.match(page,/className="gv-directory-filters"/)
  assert.doesNotMatch(page,/className="panel filters/)
  assert.match(page,/className="gv-directory-search-button">Buscar/)
  assert.match(page,/Categorías de actividad/)
  assert.match(page,/className="gv-directory-clear" onClick=\{limpiarFiltros\}>Limpiar filtros/)
  assert.match(css,/\.gv-directory-applied:empty \{ display: none;/)
})

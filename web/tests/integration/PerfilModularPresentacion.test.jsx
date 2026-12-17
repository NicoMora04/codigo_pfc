import { describe,it,expect } from 'vitest'
import { render,screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import { crearDocumento,nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
const id='11111111-1111-4111-8111-111111111111'
const identidad={nombre_visible:'Fundación de prueba',descripcion_publica:'Presentación de prueba'}
const montar=(d,props={})=>render(<MemoryRouter><RenderizadorModular documento={d} {...props}/></MemoryRouter>)
const agregar=(d,tipo,contenido={},estilo={})=>{const b=nuevoBloque(tipo,d.bloques.length);Object.assign(b,{contenido:{...b.contenido,...contenido},estilo});d.bloques.push(b);return b}
const imagen={id_recurso:id,tipo:'GALERIA',visible:true,orden:0,texto_alternativo:'Foto institucional'}
describe('MF04.7.C.1 — presentación',()=>{
  it.each([['comunidad','imagen_derecha'],['impacto','panoramica'],['institucional','editorial']])('portada inicial %s', (codigo,variante)=>{const d=crearDocumento(codigo,identidad);const {container}=montar(d);expect(container.querySelector(`.mp-hero-${variante}`)).not.toBeNull();expect(screen.getByRole('heading',{level:1,name:identidad.nombre_visible})).toBeInTheDocument()})
  it('variante explícita prevalece sobre plantilla',()=>{const d=crearDocumento('libre',identidad);agregar(d,'PORTADA',{}, {distribucion:'imagen_izquierda'});const {container}=montar(d);expect(container.querySelector('.mp-hero-imagen_izquierda')).not.toBeNull();expect(container.querySelector('.mp-hero-photo')).toBeNull()})
  it.each(['SOBRE_NOSOTROS','HISTORIA','MISION','VISION'])('%s resuelve imagen propia y texto',tipo=>{const d=crearDocumento('libre',identidad);d.imagenes=[imagen];agregar(d,tipo,{texto:'Contenido propio',imagen:id});montar(d,{modo:'previa',resolverImagen:()=> 'blob:presentacion'});expect(screen.getByText('Contenido propio')).toBeInTheDocument();expect(screen.getByAltText('Foto institucional')).toHaveAttribute('src','blob:presentacion')})
  it('documento anterior sin imagen sigue visible',()=>{const d=crearDocumento('libre',identidad);const b=agregar(d,'MISION',{texto:'Texto anterior'});delete b.contenido.imagen;montar(d);expect(screen.getByText('Texto anterior')).toBeInTheDocument();expect(screen.queryByRole('img')).not.toBeInTheDocument()})
  it('valores conservan contenido real y fotografía',()=>{const d=crearDocumento('libre',identidad);d.imagenes=[imagen];agregar(d,'VALORES',{items:[{titulo:'Solidaridad',texto:'Ayuda mutua',imagen:id,enlace:''}]});montar(d);expect(screen.getByRole('heading',{name:'Solidaridad'})).toBeInTheDocument();expect(screen.getByText('Ayuda mutua')).toBeInTheDocument();expect(screen.getByAltText('Foto institucional')).toHaveAttribute('src',`/api/public/perfiles/recursos/${id}`)})
})

it.each(['publico','preview','edicion'])('firma de plataforma discreta en %s, separada del contenido institucional',modo=>{
 const d=crearDocumento('libre',identidad)
 agregar(d,'MISION',{texto:'Nuestra misión'})
 const before=JSON.stringify(d)
 const {container}=montar(d,{modo})
 const firma=container.querySelector('.mp-footer-signature')
 expect(firma).toBeVisible()
 expect(firma).toHaveTextContent('Página creada con GeoVoluntario')
 expect(firma.querySelector('img')).toHaveAttribute('src','/geovoluntario-logo.svg')
 expect(firma.querySelector('img')).toHaveAttribute('aria-hidden','true')
 expect(screen.getByText('Nuestra misión')).toBeVisible()
 expect(JSON.stringify(d)).toBe(before)
})

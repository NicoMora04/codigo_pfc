import {describe,it,expect,vi} from 'vitest'
import {render,screen,within,fireEvent} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import ConstructorStudio,{ConstructorStudioDemo} from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import {crearDocumento,nuevoBloque} from '../../src/components/perfiles/modular/modelo.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
const doc=()=>crearDocumento('comunidad',{nombre_visible:'Organización de prueba',descripcion_publica:null})
const mount=d=>render(<MemoryRouter><ConstructorStudio documento={d} demo/></MemoryRouter>)
const lienzo=()=>screen.getByRole('region',{name:'Lienzo del perfil'})
const props=()=>screen.getByRole('complementary',{name:'Propiedades del bloque'})
const abrir=()=>{fireEvent.click(screen.getByRole('button',{name:'Cambiar diseño'}));return screen.getByRole('dialog',{name:'Elegir diseño'})}
const choose=(id)=>fireEvent.click(within(lienzo()).getByText(id,{selector:'button.mp-edit-label'}))
describe('MF04.7.E.1 — correcciones de diseño y colores guiados',()=>{
 it('aplica el diseño desde el ejemplo completo y conserva los textos, formatos y colores',()=>{const d=doc();d.bloques[0].contenido.titulo='Título propio';d.bloques[0].estilo={distribucion:'fondo',color_primario:'#294B55',textos:{'contenido.titulo':{base:{tamano:32}}}};mount(d);const modal=abrir();fireEvent.click(within(modal).getByRole('button',{name:'Ver ejemplo de Impacto'}));fireEvent.click(within(modal).getByRole('button',{name:'Aplicar Impacto a mi página'}));expect(screen.queryByRole('dialog',{name:'Elegir diseño'})).toBeNull();expect(lienzo().querySelector('.mp-root')).toHaveAttribute('data-plantilla','impacto');expect(lienzo().querySelector('.mp-hero-panoramica')).not.toBeNull();expect(within(lienzo()).getByText('Título propio')).toHaveStyle({fontSize:'32px'});expect(lienzo().querySelector('.mp-type-portada').style.getPropertyValue('--mp-primary')).toBe('#294B55');expect(d.bloques[0].estilo.distribucion).toBe('fondo')})
 it('traslada contenido al orden de la plantilla y conserva los bloques sin equivalencia',()=>{const d=doc();d.bloques[0].estilo.distribucion='fondo';const b=nuevoBloque('TEXTO',d.bloques.length);b.contenido.texto='Texto adicional';d.bloques.push(b);mount(d);const modal=abrir();expect(within(modal).getByRole('checkbox',{name:/Trasladar mi contenido/})).toBeChecked();fireEvent.click(within(modal).getByRole('button',{name:'Usar Institucional'}));expect(lienzo().querySelector('.mp-root')).toHaveAttribute('data-plantilla','institucional');expect(lienzo().querySelector('.mp-hero-editorial')).not.toBeNull();expect(lienzo().querySelector('.mp-type-mision')).not.toBeNull();expect(within(lienzo()).getByText('Texto adicional')).toBeInTheDocument()})
 it('la primera elección de demo muestra la composición completa de Impacto',()=>{render(<MemoryRouter><ConstructorStudioDemo/></MemoryRouter>);fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Usar Impacto'}));expect(lienzo().querySelector('.mp-hero-panoramica')).not.toBeNull();expect(lienzo().querySelector('.mp-impact-franja')).not.toBeNull()})
 it('las variantes de texto con imagen llegan al lienzo y a vista previa',()=>{const d=doc();const b=d.bloques.find(x=>x.tipo==='SOBRE_NOSOTROS');b.contenido.texto='Texto institucional';mount(d);fireEvent.click(lienzo().querySelector(`#mp-${b.id} .mp-edit-label`));fireEvent.click(within(props()).getByRole('button',{name:'Imagen y texto'}));expect(lienzo().querySelector(`#mp-${b.id} .mp-imagen_izquierda`)).not.toBeNull();fireEvent.click(within(props()).getByRole('button',{name:'Texto e imagen'}));expect(lienzo().querySelector(`#mp-${b.id} .mp-imagen_derecha`)).not.toBeNull();fireEvent.click(screen.getByRole('button',{name:'Vista previa'}));expect(lienzo().querySelector(`#mp-${b.id} .mp-imagen_derecha`)).not.toBeNull()})
 it('el modo guiado usa paleta global y local y el avanzado conserva el selector libre',()=>{
  const d=doc();const b=d.bloques.find(x=>x.tipo==='SOBRE_NOSOTROS');const p=d.bloques.find(x=>x.tipo==='PROYECTOS');
  p.contenido.items=[{titulo:'Proyecto de prueba',texto:'Contenido de prueba',imagen:null,enlace:''}];
  mount(d);fireEvent.click(within(props()).getByRole('button',{name:'Identidad'}));
  expect(props().querySelector('input[type=color]')).toBeNull();
  fireEvent.click(within(props()).getByRole('button',{name:'Fondo de la página: #F8F2E7'}));
  expect(lienzo().querySelector('.mp-root').style.getPropertyValue('--mp-bg')).toBe('#F8F2E7');
  fireEvent.click(lienzo().querySelector(`#mp-${b.id} .mp-edit-label`));
  fireEvent.click(within(props()).getByRole('button',{name:'Fondo de la sección: #E5EFF7'}));
  expect(lienzo().querySelector(`#mp-${b.id}`).style.getPropertyValue('--mp-bg')).toBe('#E5EFF7');
  expect(within(props()).queryByRole('group',{name:'Fondo de tarjetas y superficies'})).not.toBeInTheDocument();
  const anterior=lienzo().querySelector(`#mp-${b.id}`).style.getPropertyValue('--mp-secondary');
  fireEvent.click(lienzo().querySelector(`#mp-${p.id} .mp-edit-label`));
  expect(lienzo().querySelector(`#mp-${p.id} .mp-layout-cuadricula .mp-initiative`)).toBeInTheDocument();
  fireEvent.click(within(props()).getByRole('button',{name:'Fondo de tarjetas y superficies: #C7DEC9'}));
  expect(lienzo().querySelector(`#mp-${p.id}`).style.getPropertyValue('--mp-secondary')).toBe('#C7DEC9');
  expect(lienzo().querySelector(`#mp-${b.id}`).style.getPropertyValue('--mp-secondary')).toBe(anterior);
  fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));
  fireEvent.click(within(props()).getByRole('button',{name:'Estilo'}));
  expect(props().querySelector('input[type=color]')).not.toBeNull();
 })
 it('la distribución explícita de galería no queda bloqueada por una columna anterior',()=>{const d=doc();const b=d.bloques.find(x=>x.tipo==='GALERIA')||nuevoBloque('GALERIA',d.bloques.length);if(!d.bloques.includes(b))d.bloques.push(b);b.estilo.columnas=1;mount(d);fireEvent.click(lienzo().querySelector(`#mp-${b.id} .mp-edit-label`));fireEvent.click(within(props()).getByRole('button',{name:'Carrusel horizontal'}));expect(lienzo().querySelector(`#mp-${b.id} .mp-gallery-carrusel`)).not.toBeNull()})
})

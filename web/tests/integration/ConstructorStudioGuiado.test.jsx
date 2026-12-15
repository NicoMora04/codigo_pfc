import {describe,it,expect,vi} from 'vitest'
import {render,screen,within,fireEvent} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import {crearDocumento,cambiarPlantilla,nuevoBloque} from '../../src/components/perfiles/modular/modelo.js'
import {disenoBloque} from '../../src/components/perfiles/modular/disenos.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
const mount=d=>render(<MemoryRouter><ConstructorStudio documento={d} demo/></MemoryRouter>)
const doc=()=>crearDocumento('comunidad',{nombre_visible:'Organización de prueba',descripcion_publica:null})
const panel=()=>screen.getByRole('complementary',{name:'Biblioteca y estructura'})
const props=()=>screen.getByRole('complementary',{name:'Propiedades del bloque'})
const lienzo=()=>screen.getByRole('region',{name:'Lienzo del perfil'})
describe('MF04.7.E — biblioteca compartida y diseños estructurales',()=>{
 it('inicia en Básica y comparte la biblioteca con Avanzada, salvo el espaciador',()=>{
  const {container}=mount(doc());
  expect(container.querySelector('.gv-studio')).toHaveAttribute('data-ux','basico');
  expect(within(panel()).getByRole('button',{name:'Estructura'})).toHaveAttribute('aria-pressed','true');
  fireEvent.click(within(panel()).getByRole('button',{name:/Agregar sección/}));
  const cards=[...panel().querySelectorAll('.gvs-block-tile')];
  expect(cards).toHaveLength(27);expect(cards.every(c=>c.querySelector('svg'))).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));
  fireEvent.click(within(panel()).getByRole('button',{name:'Biblioteca'}));
  const avanzadas=[...panel().querySelectorAll('.gvs-block-tile')];
  expect(avanzadas).toHaveLength(28);expect(avanzadas.every(c=>c.querySelector('svg'))).toBe(true);
  expect(avanzadas.map(c=>c.textContent.trim())).toEqual(expect.arrayContaining(cards.map(c=>c.textContent.trim())));
 })
 it('agrega video desde Básica y mantiene los controles avanzados',()=>{
  const {container}=mount(doc());
  fireEvent.click(within(panel()).getByRole('button',{name:'Biblioteca'}));
  fireEvent.click(within(panel()).getByRole('button',{name:'Video',exact:true}));
  const contextual=screen.getByRole('complementary',{name:'Edición contextual'});
  fireEvent.click(within(contextual).getByRole('button',{name:'Elegir video'}));
  const dialogo=screen.getByRole('dialog',{name:'Editar video'});
  fireEvent.click(within(dialogo).getByRole('button',{name:'YouTube o Vimeo'}));
  fireEvent.change(within(dialogo).getByRole('textbox',{name:'Enlace de YouTube o Vimeo'}),{target:{value:'https://www.youtube.com/watch?v=WqzDbwr9mi0'}});
  fireEvent.click(within(dialogo).getByRole('button',{name:'Aplicar enlace'}));
  expect(lienzo().querySelector('.mp-video-panel')).not.toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));
  expect(container.querySelector('.gv-studio')).toHaveAttribute('data-ux','avanzado');
  fireEvent.click(within(props()).getByRole('button',{name:'Tipografía'}));
  expect(within(props()).getByRole('combobox',{name:'Texto a editar'})).toBeInTheDocument();
 })
 it('cambio visual de diseño conserva el contenido, los formatos y el mismo borrador',()=>{const d=doc();d.bloques[0].contenido.titulo='Título propio';d.bloques[0].estilo.textos={'contenido.titulo':{base:{tamano:32}}};mount(d);fireEvent.click(screen.getByRole('button',{name:'Cambiar diseño'}));const dialog=screen.getByRole('dialog',{name:'Elegir diseño'});expect(dialog.querySelectorAll('.gvs-design-card')).toHaveLength(4);fireEvent.click(within(dialog).getByRole('button',{name:'Usar Impacto'}));expect(lienzo().querySelector('.mp-hero-panoramica')).not.toBeNull();expect(within(lienzo()).getByText('Título propio')).toHaveStyle({fontSize:'32px'});expect(d.plantilla.codigo).toBe('comunidad')})
 it('un lienzo vacío puede empezar con secciones sin datos ficticios',()=>{const d=crearDocumento('libre',{nombre_visible:'Mi organización',descripcion_publica:null});mount(d);fireEvent.click(screen.getByRole('button',{name:'Cambiar diseño'}));fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Usar Institucional'}));expect(lienzo().querySelector('.mp-type-mision')).not.toBeNull();expect(lienzo().querySelector('.mp-hero-editorial')).not.toBeNull();expect(within(lienzo()).queryByText(/Puentes Solidarios/)).not.toBeInTheDocument();expect(d.bloques).toHaveLength(0)})
 it('edita contacto desde su sección y conserva datos al cambiar distribución y vista previa',()=>{const d=doc();mount(d);fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));fireEvent.click(within(panel()).getByRole('button',{name:'Contacto'}));fireEvent.change(within(props()).getByRole('textbox',{name:'Correo público'}),{target:{value:'equipo@ejemplo.invalid'}});fireEvent.click(within(props()).getByRole('button',{name:'Distribución'}));fireEvent.click(within(props()).getByRole('button',{name:'Directorio'}));expect(lienzo().querySelector('.mp-contact-directorio')).not.toBeNull();fireEvent.click(screen.getByRole('button',{name:'Vista previa'}));expect(within(lienzo()).getByRole('link',{name:'equipo@ejemplo.invalid'})).toHaveAttribute('href','mailto:equipo@ejemplo.invalid')})
 it('las distribuciones heredadas cambian según plantilla y las explícitas prevalecen',()=>{const d=doc(),b=nuevoBloque('PROYECTOS');expect(disenoBloque(b,'comunidad')).toBe('cuadricula');expect(disenoBloque(b,'impacto')).toBe('destacado');expect(disenoBloque(b,'institucional')).toBe('directorio');b.estilo.distribucion='vertical';expect(disenoBloque(b,'institucional')).toBe('vertical');const n=cambiarPlantilla(d,'impacto');expect(n.bloques).toEqual(d.bloques)})
 it('perfil público y vista previa comparten las mismas clases de distribución',()=>{const d=crearDocumento('impacto',{nombre_visible:'Organización de prueba',descripcion_publica:null});d.contacto.email_contacto_publico='equipo@ejemplo.invalid';const r=render(<MemoryRouter><RenderizadorModular documento={d}/></MemoryRouter>);for(const selector of ['.mp-hero-panoramica','.mp-impact-franja','.mp-contact-panel','.mp-initiatives.mp-layout-destacado'])expect(r.container.querySelector(selector)).not.toBeNull();r.rerender(<MemoryRouter><RenderizadorModular documento={d} modo="preview"/></MemoryRouter>);for(const selector of ['.mp-hero-panoramica','.mp-impact-franja','.mp-contact-panel','.mp-initiatives.mp-layout-destacado'])expect(r.container.querySelector(selector)).not.toBeNull();expect(r.container.querySelector('.mp-edit-label')).toBeNull()})
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import PublicOpportunityPage from '../../src/pages/PublicOpportunityPage.jsx'
import { crearDocumento, nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
import { obtenerOportunidad } from '../../src/services/publicOpportunityService.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
vi.mock('../../src/services/publicOpportunityService.js',()=>({obtenerOportunidad:vi.fn(),listarDestacadas:vi.fn()}))
const id='11111111-1111-4111-8111-111111111111', otra='22222222-2222-4222-8222-222222222222', recurso='33333333-3333-4333-8333-333333333333'
const ahora=Date.parse('2026-12-12T12:00:00Z')
const identidad={nombre_visible:'Organización de prueba',descripcion_publica:'Presentación propia'}
const doc=()=>crearDocumento('libre',identidad)
const op=(c={})=>({id_oportunidad:id,titulo:'Jornada de prueba',tipo_actividad:'Medio ambiente',fecha_inicio:'2027-01-01T00:00:00Z',fecha_fin:'2099-01-01T00:00:00Z',estado:'PUBLICADA',cupos_disponibles:3,localidad:'Santo Tomé',provincia:'Santa Fe',...c})
function agregar(d,tipo,c={},estilo={}){const b=nuevoBloque(tipo,d.bloques.length);Object.assign(b,{contenido:{...b.contenido,...c},estilo});d.bloques.push(b);return b}
function imagen(d){d.imagenes.push({id_recurso:recurso,tipo:'GALERIA',visible:true,orden:0,texto_alternativo:'Fotografía propia'})}
const montar=(d,props={})=>render(<MemoryRouter><RenderizadorModular documento={d} ahora={ahora} {...props}/></MemoryRouter>)
beforeEach(()=>obtenerOportunidad.mockReset())
describe('MF04.7.C.2 — participación e impacto',()=>{
  it('equipo admite imagen privada e iniciales sin inventar retratos',()=>{const d=doc();imagen(d);agregar(d,'EQUIPO',{items:[{nombre:'Ana Pérez',cargo:'Coordinación',texto:'Integrante',imagen:recurso},{nombre:'Luis Díaz',cargo:'Equipo',texto:'',imagen:null}]},{distribucion:'imagen_izquierda'});const {container}=montar(d,{modo:'previa',resolverImagen:()=> 'blob:equipo'});expect(screen.getByAltText('Fotografía propia')).toHaveAttribute('src','blob:equipo');expect(screen.getByText('LD')).toBeInTheDocument();expect(container.querySelector('.mp-layout-imagen_izquierda')).not.toBeNull()})
  it.each(['AREAS','PROYECTOS'])('%s muestra información, fotografía y enlace autorizado',tipo=>{const d=doc();imagen(d);agregar(d,tipo,{items:[{titulo:'Iniciativa propia',texto:'Descripción propia',imagen:recurso,enlace:'https://example.org/proyecto'}]});montar(d);expect(screen.getByRole('heading',{name:'Iniciativa propia'})).toBeInTheDocument();expect(screen.getByAltText('Fotografía propia')).toHaveAttribute('src',`/api/public/perfiles/recursos/${recurso}`);expect(screen.getByRole('link')).toHaveAttribute('href','https://example.org/proyecto')})
  it('impacto representa datos propios y unidades',()=>{const d=doc();agregar(d,'IMPACTO',{items:[{valor:'+1.200',unidad:'personas',etiqueta:'Participantes'}]});montar(d);expect(screen.getByText('Participantes')).toBeInTheDocument();expect(screen.getByText('personas').parentElement).toHaveTextContent('+1.200 personas')})
  it('impacto vacío no inventa estadísticas ni acciones',()=>{const d=doc();agregar(d,'IMPACTO');const {container}=montar(d);expect(container.querySelectorAll('.mp-stats strong')).toHaveLength(0)})
  it('tarjeta completa muestra imagen propia, ubicación de actividad y cupos',()=>{const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{oportunidades:[op({imagen_version:`${recurso}.jpg`})]}});const link=screen.getByRole('link',{name:'Ver oportunidad: Jornada de prueba'});expect(link).toHaveAttribute('href',`/oportunidades/${id}`);expect(link.querySelector('img')).toHaveAttribute('src',`/api/public/oportunidades/${id}/imagen?v=${recurso}.jpg`);expect(within(link).getByText('Santo Tomé, Santa Fe')).toBeInTheDocument();expect(within(link).getByText('3 cupos disponibles')).toBeInTheDocument();expect(link.querySelectorAll('a')).toHaveLength(0)})
  it('fotografía fallida recupera el icono de la categoría',()=>{const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{oportunidades:[op({imagen_version:`${recurso}.jpg`})]}});const link=screen.getByRole('link',{name:/Jornada de prueba/});fireEvent.error(link.querySelector('img'));expect(link.querySelector('[data-category-icon]')).toHaveAttribute('data-category-icon','leaf-outline')})
  it('sin ubicación no muestra una localidad institucional inventada y usa cupo ilimitado',()=>{const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{ubicacionPublica:'Sede privada',oportunidades:[op({localidad:null,provincia:null,cupo_ilimitado:true,cupos_disponibles:null})]}});expect(screen.getByText('Cupos ilimitados')).toBeInTheDocument();expect(screen.queryByText('Sede privada')).not.toBeInTheDocument();expect(screen.queryByText('Sin cupos')).not.toBeInTheDocument()})
  it('excluye vencidas, canceladas, eliminadas e identificadores inválidos',()=>{const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{oportunidades:[op(),op({id_oportunidad:otra,titulo:'Cancelada',estado:'CANCELADA'}),op({id_oportunidad:otra,titulo:'Vencida',fecha_fin:'2020-01-01'}),op({id_oportunidad:otra,titulo:'Eliminada',eliminado_en:'2020-01-01'}),op({id_oportunidad:'invalido',titulo:'Inválida'})]}});expect(screen.getAllByRole('link',{name:/Ver oportunidad/})).toHaveLength(1)})
  it('filtro configurable admite completas sin confundir disponibilidad',()=>{const d=doc();agregar(d,'OPORTUNIDADES',{solo_disponibles:false});montar(d,{datos:{oportunidades:[op({cupos_disponibles:0})]}});expect(screen.getByText('Sin cupos')).toBeInTheDocument();expect(screen.getByRole('link',{name:/Ver oportunidad/})).toHaveAttribute('href',`/oportunidades/${id}`)})
  it('modo edición selecciona el bloque sin navegar al detalle',()=>{const d=doc(),b=agregar(d,'OPORTUNIDADES'),onSeleccionar=vi.fn();montar(d,{modo:'edicion',onSeleccionar,datos:{oportunidades:[op()]}});fireEvent.click(screen.getByRole('heading',{name:'Jornada de prueba'}));expect(onSeleccionar).toHaveBeenCalledWith(b.id);expect(screen.queryByRole('link',{name:/Ver oportunidad/})).not.toBeInTheDocument()})
  it('donaciones informativas y CTA no inventan pagos ni enlaces a destinos ocultos',()=>{const d=doc();const b=agregar(d,'DONACIONES',{texto:'Aportes de alimentos'});b.visible=false;agregar(d,'CTA',{texto:'Colaborá',boton:'Donar ahora',destino:'donaciones'});const first=montar(d);expect(screen.queryByRole('link',{name:'Donar ahora'})).not.toBeInTheDocument();first.unmount();b.visible=true;montar(d);expect(screen.getByText('Aportes de alimentos')).toBeInTheDocument();expect(screen.getByRole('link',{name:'Donar ahora'})).toHaveAttribute('href',`#mp-${b.id}`);expect(screen.getAllByRole('link')).toHaveLength(1)})
  it('navegación desde tarjeta al componente real de detalle y regreso por historial',async()=>{const d=doc();agregar(d,'OPORTUNIDADES');const o=op({organizacion:'Organización de prueba',organizacion_slug:'prueba',descripcion:'Detalle existente'});obtenerOportunidad.mockResolvedValue(o);function Detalle(){const navegar=useNavigate();return <><button onClick={()=>navegar(-1)}>Atrás de prueba</button><PublicOpportunityPage/></>}render(<MemoryRouter initialEntries={['/organizaciones/prueba']}><Routes><Route path="/organizaciones/:slug" element={<RenderizadorModular documento={d} datos={{oportunidades:[o]}} ahora={ahora}/>}/><Route path="/oportunidades/:id" element={<Detalle/>}/></Routes></MemoryRouter>);fireEvent.click(screen.getByRole('heading',{name:o.titulo}));expect(await screen.findByRole('heading',{level:1,name:o.titulo})).toBeInTheDocument();expect(obtenerOportunidad).toHaveBeenCalledWith(id,expect.any(Object));fireEvent.click(screen.getByRole('button',{name:'Atrás de prueba'}));expect(screen.getByRole('link',{name:`Ver oportunidad: ${o.titulo}`})).toBeInTheDocument()})
  it.each(['comunidad','impacto','institucional','libre'])('la plantilla %s admite los siete bloques',codigo=>{const d=crearDocumento(codigo,identidad);d.bloques=[];for(const t of ['EQUIPO','AREAS','PROYECTOS','OPORTUNIDADES','IMPACTO','DONACIONES','CTA'])agregar(d,t,t==='DONACIONES'?{texto:'Recibimos alimentos'}:{});const {container}=montar(d);for(const t of ['equipo','areas','proyectos','oportunidades','impacto','donaciones','cta'])expect(container.querySelector(`.mp-type-${t}`)).not.toBeNull()})
})


describe('MF04.7.F.5.5 — acceso a todas las oportunidades',()=>{
 it.each(['publico','preview','edicion'])('respeta selección inicial y expande todas las vigentes en %s',modo=>{
  const d=doc();agregar(d,'OPORTUNIDADES',{limite:2,solo_disponibles:true});
  const oportunidades=Array.from({length:15},(_,i)=>op({id_oportunidad:crypto.randomUUID(),titulo:`Actividad ${i+1}`,cupos_disponibles:i===14?0:3}));
  oportunidades.push(op({id_oportunidad:crypto.randomUUID(),titulo:'Vencida excluida',fecha_fin:'2020-01-01'}));
  const {container}=montar(d,{modo,datos:{oportunidades}});expect(container.querySelectorAll('.mp-opportunities .gv-card')).toHaveLength(2);
  const ver=screen.getByRole('button',{name:'Ver todas las oportunidades (15)'});expect(ver).toHaveAttribute('aria-expanded','false');fireEvent.click(ver);
  expect(container.querySelectorAll('.mp-opportunities .gv-card')).toHaveLength(15);expect(screen.getByText('Sin cupos')).toBeInTheDocument();expect(screen.queryByText('Vencida excluida')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Mostrar selección inicial'}));expect(container.querySelectorAll('.mp-opportunities .gv-card')).toHaveLength(2);
 })
 it('ofrece todas las vigentes aun cuando la selección inicial no tiene cupos',()=>{
  const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{oportunidades:[op({cupos_disponibles:0})]}});
  fireEvent.click(screen.getByRole('button',{name:'Ver todas las oportunidades (1)'}));expect(screen.getByText('Sin cupos')).toBeInTheDocument();
 })
 it('no agrega un botón redundante cuando toda la lista ya es visible',()=>{
  const d=doc();agregar(d,'OPORTUNIDADES');montar(d,{datos:{oportunidades:[op()]}});expect(screen.queryByRole('button',{name:/Ver todas las oportunidades/})).not.toBeInTheDocument();
 })
})

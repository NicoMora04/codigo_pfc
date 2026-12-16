import {describe,it,expect,vi,beforeEach} from 'vitest'
import {render,screen,within,fireEvent} from '@testing-library/react'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import {OrganizationCard} from '../../src/components/ui/PortalUI.jsx'
import MiPerfilOrganizacionPage from '../../src/pages/MiPerfilOrganizacionPage.jsx'
import {crearDocumento} from '../../src/components/perfiles/modular/modelo.js'
import {editarPortadaPrincipal,cambiarTexto} from '../../src/components/perfiles/studio/edicionStudio.js'
import {obtenerMiPerfilOrganizacion,obtenerPerfilOrganizacion,listarOportunidadesMiPerfil,listarPlantillasPerfil,listarTiposActividad} from '../../src/services/publicPortalService.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
vi.mock('../../src/services/publicPortalService.js',async importOriginal=>({...await importOriginal(),obtenerMiPerfilOrganizacion:vi.fn(),obtenerPerfilOrganizacion:vi.fn(),listarOportunidadesMiPerfil:vi.fn(),listarPlantillasPerfil:vi.fn(),listarTiposActividad:vi.fn()}))
const id='11111111-1111-4111-8111-111111111111'
const doc=()=>crearDocumento('impacto',{nombre_visible:'Fundación real',descripcion_publica:'Descripción anterior'})
const mount=(d,props={demo:true})=>{const r=render(<MemoryRouter><ConstructorStudio documento={d} {...props}/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));return r}
const panel=()=>screen.getByRole('complementary',{name:'Propiedades del bloque'})
const lienzo=()=>screen.getByRole('region',{name:'Lienzo del perfil'})
const oportunidad={id_oportunidad:id,titulo:'Actividad pública vigente',estado:'PUBLICADA',fecha_inicio:'2026-01-01T00:00:00Z',fecha_fin:'2099-01-01T00:00:00Z',cupos_disponibles:3,tipo_actividad:'Medio ambiente'}
beforeEach(()=>{obtenerMiPerfilOrganizacion.mockReset();obtenerPerfilOrganizacion.mockReset();listarOportunidadesMiPerfil.mockReset();listarOportunidadesMiPerfil.mockResolvedValue([]);listarPlantillasPerfil.mockResolvedValue([]);listarTiposActividad.mockResolvedValue([])})
describe('MF04.7.F.5 — gestión institucional y coherencia de publicación',()=>{
 it('la portada muestra los valores heredados en los controles; borrar el subtítulo no recupera otra descripción',()=>{
  mount(doc());expect(within(panel()).getByRole('textbox',{name:'Título',exact:true})).toHaveValue('Fundación real');
  const subtitulo=within(panel()).getByRole('textbox',{name:'Subtítulo',exact:true});expect(subtitulo).toHaveValue('Descripción anterior');
  fireEvent.change(subtitulo,{target:{value:''}});expect(within(lienzo()).queryByText('Descripción anterior')).not.toBeInTheDocument();
  fireEvent.click(within(lienzo()).getByRole('button',{name:'Identidad'}));expect(within(panel()).queryByRole('textbox',{name:'Nombre público'})).not.toBeInTheDocument();
  fireEvent.click(within(panel()).getByRole('button',{name:'Editar portada principal'}));expect(within(panel()).getByRole('textbox',{name:'Subtítulo',exact:true})).toHaveValue('');
 })
 it('edita los datos de identidad desde la portada sin perder los formatos de fragmentos',()=>{
  const d=doc(),b=d.bloques[0];editarPortadaPrincipal(d,b.id,x=>cambiarTexto(x,'contenido.titulo','Nuevo título'));
  expect(d.identidad.nombre_visible).toBe('Nuevo título');expect(b.contenido.titulo).toBe('Nuevo título');
  editarPortadaPrincipal(d,b.id,x=>cambiarTexto(x,'contenido.subtitulo',''));expect(d.identidad.descripcion_publica).toBeNull();
  editarPortadaPrincipal(d,b.id,x=>{x.estilo.textos={'contenido.titulo':{fragmentos:[{inicio:0,fin:5,estilo:{peso:700}}]}}});
  expect(b.estilo.textos['contenido.titulo'].fragmentos[0].fin).toBe(5);
 })
 it.each(['edicion','preview','publico'])('una portada no duplica encabezado y muestra el logo en %s',modo=>{
  const d=doc();d.imagenes=[{id_recurso:id,tipo:'LOGO',visible:true,orden:0,texto_alternativo:'Logo propio'}];
  const {container}=render(<MemoryRouter><RenderizadorModular documento={d} modo={modo} resolverImagen={()=> 'blob:logo'}/></MemoryRouter>);
  expect(container.querySelector('.mp-header')).toBeNull();expect(container.querySelector('.mp-hero-logo')).not.toBeNull();expect(screen.getAllByRole('heading',{level:1,name:'Fundación real'})).toHaveLength(1);
 })
 it('unifica datos de un borrador anterior solo por acción explícita',()=>{
  const d=doc();d.bloques[0].contenido.titulo='Título histórico distinto';mount(d);expect(within(panel()).getByRole('button',{name:'Unificar identidad con portada'})).toBeInTheDocument();fireEvent.click(within(panel()).getByRole('button',{name:'Unificar identidad con portada'}));expect(within(panel()).queryByRole('button',{name:'Unificar identidad con portada'})).not.toBeInTheDocument();expect(within(lienzo()).getByText('Título histórico distinto')).toBeInTheDocument();expect(d.identidad.nombre_visible).toBe('Fundación real');
 })
 it('sin portada visible conserva el nombre institucional y no inventa uno',()=>{
  const d=doc();d.bloques[0].visible=false;const {container,rerender}=render(<MemoryRouter><RenderizadorModular documento={d}/></MemoryRouter>);
  expect(container.querySelector('.mp-header h1')).toHaveTextContent('Fundación real');d.identidad.nombre_visible=null;d.identidad.descripcion_publica=null;
  rerender(<MemoryRouter><RenderizadorModular documento={d}/></MemoryRouter>);expect(container.querySelector('.mp-header')).toBeNull();expect(screen.queryByText('Mi organización')).not.toBeInTheDocument();
 })
 it.each(['PUBLICADO','BORRADOR'])('carga oportunidades propias en %s sin navegar desde edición',async(estado)=>{
  listarOportunidadesMiPerfil.mockResolvedValue([oportunidad]);mount(doc(),{slugPublico:'prueba',persistencia:{habilitado:true,revision:'1',estado}});
  expect(await within(lienzo()).findByRole('heading',{name:oportunidad.titulo})).toBeInTheDocument();expect(listarOportunidadesMiPerfil).toHaveBeenCalledWith(expect.objectContaining({signal:expect.anything()}));
  expect(within(lienzo()).queryByRole('link',{name:/Ver oportunidad/})).not.toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Vista previa'}));expect(within(lienzo()).getByRole('link',{name:/Ver oportunidad/})).toHaveAttribute('href',`/oportunidades/${id}`);
 })
 it('si no hay proyección pública explica el carácter dinámico del bloque',()=>{
  mount(doc());expect(within(lienzo()).getByText(/Cuando la organización publique oportunidades de voluntariado/)).toBeInTheDocument();
 })
 it('Mi perfil muestra gestión y abre o cierra el editor explícitamente',{timeout:20000},async()=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'PUBLICADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});obtenerPerfilOrganizacion.mockResolvedValue({oportunidades:[]});
  render(<MemoryRouter><MiPerfilOrganizacionPage/></MemoryRouter>);
  const editar=await screen.findByRole('button',{name:'Editar perfil visual'});expect(screen.getByRole('link',{name:'Ver página web'})).not.toHaveAttribute('target');expect(screen.getByRole('link',{name:'Ver página web'})).toHaveAttribute('href','/organizaciones/prueba');expect(screen.queryByRole('main',{name:'Constructor de perfiles institucionales'})).not.toBeInTheDocument();fireEvent.click(editar);
  expect((await screen.findByRole('main',{name:'Constructor de perfiles institucionales'},{timeout:10000})).querySelector('.gvs-brand-mark img')).toHaveAttribute('src','/geovoluntario-logo.svg');expect(screen.getByRole('button',{name:'Guardar borrador'})).toBeInTheDocument();expect(screen.getByRole('button',{name:'Publicar perfil'})).toBeInTheDocument();expect(screen.queryByRole('button',{name:'Retirar'})).not.toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Ver perfil público'})).toHaveAttribute('target','_blank');fireEvent.click(screen.getByRole('button',{name:'Volver a Mi perfil'}));expect(await screen.findByRole('button',{name:'Editar perfil visual'})).toBeInTheDocument();expect(screen.getByRole('button',{name:'Retirar publicación'})).toBeInTheDocument();
 })
 it('desde gestión navega al perfil público en la misma pestaña',async()=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'PUBLICADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});
  render(<MemoryRouter initialEntries={['/mi-perfil']}><Routes><Route path="/mi-perfil" element={<MiPerfilOrganizacionPage/>}/><Route path="/organizaciones/prueba" element={<h1>Perfil público de prueba</h1>}/></Routes></MemoryRouter>);
  const enlace=await screen.findByRole('link',{name:'Ver página web'});expect(screen.getByText('/organizaciones/prueba')).toBeInTheDocument();expect(enlace).not.toHaveAttribute('target');fireEvent.click(enlace);expect(await screen.findByRole('heading',{name:'Perfil público de prueba'})).toBeInTheDocument();
 })
 it('la tarjeta completa del constructor es un único botón y se abre al pulsar su descripción',{timeout:20000},async()=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'PUBLICADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});obtenerPerfilOrganizacion.mockResolvedValue({oportunidades:[]});
  render(<MemoryRouter><MiPerfilOrganizacionPage/></MemoryRouter>);
  const tarjeta=await screen.findByRole('button',{name:'Editar perfil visual'});expect(tarjeta).toHaveClass('gv-dashboard-action-clickable');expect(tarjeta.querySelector('button,a')).toBeNull();fireEvent.click(within(tarjeta).getByText(/Personalizá las secciones/));expect(await screen.findByRole('main',{name:'Constructor de perfiles institucionales'},{timeout:10000})).toBeInTheDocument();
 })
 it('la vista previa del borrador se abre desde el constructor visual',{timeout:20000},async()=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'PUBLICADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});obtenerPerfilOrganizacion.mockResolvedValue({oportunidades:[]});
  render(<MemoryRouter><MiPerfilOrganizacionPage/></MemoryRouter>);
  expect(screen.queryByRole('link',{name:'Previsualizar borrador'})).not.toBeInTheDocument();
  fireEvent.click(await screen.findByRole('button',{name:'Editar perfil visual'}));
  const constructor=await screen.findByRole('main',{name:'Constructor de perfiles institucionales'},{timeout:10000});
  fireEvent.click(within(constructor).getByRole('button',{name:'Vista previa'}));
  expect(within(constructor).getByText('Vista previa del borrador')).toBeInTheDocument();
 })
 it.each([['Ver página web','Perfil público','/organizaciones/prueba']])('la tarjeta %s navega al pulsar su título',async(nombre,titulo,ruta)=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'PUBLICADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});
  render(<MemoryRouter initialEntries={['/mi-perfil']}><Routes><Route path="/mi-perfil" element={<MiPerfilOrganizacionPage/>}/><Route path={ruta} element={<h1>Destino de tarjeta</h1>}/></Routes></MemoryRouter>);
  const tarjeta=await screen.findByRole('link',{name:nombre});expect(tarjeta).toHaveClass('gv-dashboard-action-clickable');expect(tarjeta).not.toHaveAttribute('target');expect(tarjeta.querySelector('a,button')).toBeNull();fireEvent.click(within(tarjeta).getByText(titulo,{exact:true}));expect(await screen.findByRole('heading',{name:'Destino de tarjeta'})).toBeInTheDocument();
 })
 it('el perfil no publicado no ofrece una tarjeta de navegación activa',async()=>{
  const d=doc();obtenerMiPerfilOrganizacion.mockResolvedValue({documento_modular:d,editor_modular_habilitado:true,estado_publicacion:'RETIRADO',revision_borrador:'1',slug:'prueba',nombre_visible:d.identidad.nombre_visible,imagenes:[],secciones:[],tipos_actividad:[],organizacion:{razon_social:'Fundación real'}});
  render(<MemoryRouter><MiPerfilOrganizacionPage/></MemoryRouter>);
  const aviso=await screen.findByText('Perfil no disponible');expect(aviso.closest('article')).not.toHaveClass('gv-dashboard-action-clickable');expect(aviso.closest('article').querySelector('button,a')).toBeNull();expect(screen.queryByRole('link',{name:'Ver página web'})).not.toBeInTheDocument();
  expect(screen.queryByText('/organizaciones/prueba')).not.toBeInTheDocument();
 })
})


describe('MF04.7.F.5.5 — logo institucional',()=>{
 it('elige una imagen existente como logo desde Identidad y permite reemplazarla sin quitar la portada',()=>{
  const d=doc(),foto='22222222-2222-4222-8222-222222222222';
  d.imagenes=[{id_recurso:id,tipo:'GALERIA',visible:true,orden:0,texto_alternativo:'Logo propio'},{id_recurso:foto,tipo:'PORTADA',visible:true,orden:1,texto_alternativo:'Portada propia'}];d.bloques[0].contenido.imagen=foto;
  mount(d,{demo:true,resolverImagen:x=>`blob:${x}`});fireEvent.click(within(lienzo()).getByRole('button',{name:'Identidad'}));
  const selector=within(panel()).getByRole('combobox',{name:'Logo institucional'});expect(selector).toHaveValue('');fireEvent.change(selector,{target:{value:id}});
  expect(lienzo().querySelector('.mp-hero-logo')).toHaveAttribute('src',`blob:${id}`);expect(lienzo().querySelector('.mp-hero-photo')).toHaveAttribute('src',`blob:${foto}`);
  fireEvent.change(selector,{target:{value:''}});expect(lienzo().querySelector('.mp-hero-logo')).toBeNull();expect(lienzo().querySelector('.mp-hero-photo')).toHaveAttribute('src',`blob:${foto}`);
  expect(d.imagenes[0].tipo).toBe('GALERIA');
 })
 it('la tarjeta del directorio representa ambos recursos públicos independientes',()=>{
  const foto='22222222-2222-4222-8222-222222222222',url=x=>`/api/public/perfiles/recursos/${x}`;
  render(<MemoryRouter><OrganizationCard organization={{nombre_visible:'Fundación real',logo:{url:url(id),texto_alternativo:'Logo real'},portada:{url:url(foto),texto_alternativo:'Portada real'}}}/></MemoryRouter>);
  expect(screen.getByAltText('Logo real')).toHaveAttribute('src',url(id));expect(screen.getByAltText('Portada real')).toHaveAttribute('src',url(foto));
 })
})

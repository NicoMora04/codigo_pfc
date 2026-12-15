import { afterEach, beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import HomeOpportunities from '../../src/components/home/HomeOpportunities.jsx'
import PublicOpportunityPage from '../../src/pages/PublicOpportunityPage.jsx'
import { listarDestacadas, obtenerOportunidad } from '../../src/services/publicOpportunityService.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
vi.mock('../../src/services/publicOpportunityService.js',()=>({listarDestacadas:vi.fn(),obtenerOportunidad:vi.fn()}))
const activity=(changes={})=>({id_oportunidad:'a',titulo:'Plantar árboles',descripcion:'Una actividad comunitaria',requisitos:'Llevar guantes',estado:'PUBLICADA',fecha_inicio:new Date(Date.now()+3600000).toISOString(),fecha_fin:new Date(Date.now()+7200000).toISOString(),tipo_actividad:'Medio ambiente',organizacion:'Organización A',organizacion_slug:'org-a',localidad:'Santa Fe',cupo_ilimitado:true,cupos_disponibles:null,...changes})
beforeEach(()=>{vi.stubEnv('VITE_APP_DOWNLOAD_URL','');listarDestacadas.mockReset().mockResolvedValue([]);obtenerOportunidad.mockReset().mockResolvedValue(activity())})
afterEach(()=>vi.unstubAllEnvs())
function mount(path='/'){return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/" element={<HomeOpportunities/>}/><Route path="/oportunidades/:id" element={<PublicOpportunityPage/>}/></Routes></MemoryRouter>)}
it('destacadas muestran datos reales, icono de categoría y tarjeta completa',async()=>{
  listarDestacadas.mockResolvedValue([activity(),activity({id_oportunidad:'b',titulo:'Colecta',tipo_actividad:'Alimentos y donaciones',cupo_ilimitado:false,cupos_disponibles:3})]);mount();
  const link=await screen.findByRole('link',{name:'Ver oportunidad: Plantar árboles'});expect(link).toHaveAttribute('href','/oportunidades/a');expect(link.querySelector('[data-category-icon]')).toHaveAttribute('data-category-icon','leaf-outline');expect(screen.getByRole('link',{name:'Ver oportunidad: Colecta'}).querySelector('[data-category-icon]')).toHaveAttribute('data-category-icon','basket-outline');expect(screen.getByText('Cupos ilimitados')).toBeInTheDocument();expect(screen.getByText('3 cupos disponibles')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('heading',{name:'Plantar árboles'}));expect(await screen.findByRole('heading',{level:1,name:'Plantar árboles'})).toBeInTheDocument();expect(obtenerOportunidad).toHaveBeenCalledWith('a',expect.any(Object));
})
it('no muestra canceladas, vencidas o completas aunque lleguen al cliente',async()=>{
  listarDestacadas.mockResolvedValue([activity({estado:'CANCELADA'}),activity({fecha_fin:'2000-01-01'}),activity({cupo_ilimitado:false,cupos_disponibles:0})]);mount();expect(await screen.findByText('Por ahora no hay oportunidades disponibles')).toBeInTheDocument();expect(screen.queryByRole('link',{name:/Ver oportunidad/})).not.toBeInTheDocument();
})
it('permite reintentar una consulta fallida',async()=>{
  listarDestacadas.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([activity()]);mount();expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar las oportunidades');fireEvent.click(screen.getByRole('button',{name:'Reintentar'}));expect(await screen.findByRole('link',{name:'Ver oportunidad: Plantar árboles'})).toBeInTheDocument();
})
it('detalle directo con cupo completo conserva datos sin invitar a inscribirse',async()=>{
  obtenerOportunidad.mockResolvedValue(activity({cupo_ilimitado:false,cupos_disponibles:0}));mount('/oportunidades/a');expect(await screen.findByRole('heading',{level:1})).toHaveTextContent('Plantar árboles');expect(screen.getByText('Sin cupos')).toBeInTheDocument();expect(screen.getByText('Esta oportunidad no tiene cupos disponibles.')).toBeInTheDocument();expect(screen.getByText('Llevar guantes')).toBeInTheDocument();expect(screen.getByRole('link',{name:'Organización A'})).toHaveAttribute('href','/organizaciones/org-a');
})
it('detalle 404 no revela una actividad retirada u oculta',async()=>{
  obtenerOportunidad.mockRejectedValue(Object.assign(new Error('404'),{status:404}));mount('/oportunidades/a');expect(await screen.findByText('Oportunidad no disponible')).toBeInTheDocument();expect(screen.queryByRole('heading',{name:'Plantar árboles'})).not.toBeInTheDocument();
})


it('detalle editorial conserva los datos y presenta acciones solo para la aplicación',async()=>{
  mount('/oportunidades/a')
  expect(await screen.findByRole('heading',{level:1,name:'Plantar árboles'})).toBeInTheDocument()
  expect(screen.getByRole('heading',{name:'Información de la actividad'})).toBeInTheDocument()
  expect(screen.getByRole('heading',{name:'Sobre la oportunidad'})).toBeInTheDocument()
  expect(screen.getByText('Una actividad comunitaria')).toBeInTheDocument()
  expect(screen.getByText('Llevar guantes')).toBeInTheDocument()
  expect(document.querySelector('.gv-od-cover [data-category-icon]')).toHaveAttribute('data-category-icon','leaf-outline')
  expect(screen.getByRole('link',{name:'Información de la app'})).toHaveAttribute('href','/#gv-home-app')
  expect(screen.queryByRole('link',{name:'Descargar GeoVoluntario'})).not.toBeInTheDocument()
  expect(screen.queryByRole('button',{name:/inscribirme|crear oportunidad|editar oportunidad/i})).not.toBeInTheDocument()
  expect(screen.getByRole('button',{name:'Compartir oportunidad'})).toBeInTheDocument()
})
it('utiliza el enlace de descarga configurado y no un deep link inventado',async()=>{
  vi.stubEnv('VITE_APP_DOWNLOAD_URL','https://example.org/app.apk')
  mount('/oportunidades/a')
  const link=await screen.findByRole('link',{name:'Descargar GeoVoluntario'})
  expect(link).toHaveAttribute('href','https://example.org/app.apk')
  expect(link).toHaveAttribute('rel','noopener noreferrer')
  expect(screen.queryByRole('link',{name:'Información de la app'})).not.toBeInTheDocument()
})
it('cupo completo no ofrece la acción de participación aunque exista APK',async()=>{
  vi.stubEnv('VITE_APP_DOWNLOAD_URL','https://example.org/app.apk')
  obtenerOportunidad.mockResolvedValue(activity({cupo_ilimitado:false,cupos_disponibles:0}))
  mount('/oportunidades/a')
  expect(await screen.findByText('Esta oportunidad no tiene cupos disponibles.')).toBeInTheDocument()
  expect(screen.queryByRole('link',{name:'Descargar GeoVoluntario'})).not.toBeInTheDocument()
  expect(screen.queryByRole('link',{name:'Información de la app'})).not.toBeInTheDocument()
  expect(screen.getByRole('button',{name:'Compartir oportunidad'})).toBeInTheDocument()
})
it('sin fotografía propia usa icono de categoría y no inventa datos opcionales',async()=>{
  obtenerOportunidad.mockResolvedValue(activity({tipo_actividad:'Educación',requisitos:'',descripcion:'',organizacion_slug:null,localidad:null}))
  mount('/oportunidades/a')
  expect(await screen.findByRole('heading',{level:1})).toBeInTheDocument()
  expect(document.querySelector('.gv-od-cover [data-category-icon]')).toHaveAttribute('data-category-icon','book-outline')
  expect(screen.queryByRole('heading',{name:'Requisitos para participar'})).not.toBeInTheDocument()
  expect(screen.getByText('Ubicación no informada')).toBeInTheDocument()
  expect(screen.queryByRole('link',{name:'Organización A'})).not.toBeInTheDocument()
})

it('imagen propia se muestra y un fallo de carga recupera el icono de categoría', async()=>{
  obtenerOportunidad.mockResolvedValue(activity({imagen:{url:'/uploads/propia.webp',texto_alternativo:'Fotografía de actividad'}}));mount('/oportunidades/a');
  const img=await screen.findByAltText('Fotografía de actividad');expect(img).toHaveAttribute('src','/uploads/propia.webp');fireEvent.error(img);
  expect(document.querySelector('.gv-od-cover [data-category-icon]')).toHaveAttribute('data-category-icon','leaf-outline');
});

it('detalle muestra dirección exacta y evita repetir localidad y provincia',async()=>{
  obtenerOportunidad.mockResolvedValue(activity({direccion:'Calle 123',provincia:'Santa Fe',ubicacion_publica:{tipo:'EXACTA',radio_km:null,latitud:-31.6,longitud:-60.7}}));mount('/oportunidades/a');
  expect(await screen.findByRole('heading',{level:1})).toBeInTheDocument();
  expect(screen.getAllByText('Calle 123, Santa Fe')).toHaveLength(2);
});
it('detalle aproximado no muestra dirección aun si llega por error',async()=>{
  obtenerOportunidad.mockResolvedValue(activity({direccion:'Calle privada 123',provincia:'Santa Fe',ubicacion_publica:{tipo:'RADIO',radio_km:2,latitud:-31.6,longitud:-60.7}}));mount('/oportunidades/a');
  expect(await screen.findByRole('heading',{level:1})).toBeInTheDocument();
  expect(screen.queryByText(/Calle privada/)).not.toBeInTheDocument();
  expect(screen.getAllByText('Santa Fe')).toHaveLength(2);
});
it('compartir construye un enlace a la oportunidad sin parámetros privados', async () => {
  const share = vi.fn().mockResolvedValue(undefined)
  const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share')
  const originalCanShare = Object.getOwnPropertyDescriptor(navigator, 'canShare')
  Object.defineProperty(navigator, 'share', { configurable: true, value: share })
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })

  try {
    mount('/oportunidades/a?token=no-compartir#privado')
    await screen.findByRole('heading', { level: 1, name: 'Plantar árboles' })
    fireEvent.click(screen.getByRole('button', { name: 'Compartir oportunidad' }))
    expect(screen.queryByRole('link', { name: 'Abrir enlace' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Compartir enlace' }))
    await waitFor(() => expect(share).toHaveBeenCalledWith({
      title: 'Plantar árboles',
      url: `${window.location.origin}/oportunidades/a`,
    }))
  } finally {
    if (originalShare) Object.defineProperty(navigator, 'share', originalShare)
    else delete navigator.share
    if (originalCanShare) Object.defineProperty(navigator, 'canShare', originalCanShare)
    else delete navigator.canShare
  }
})

it('imagen almacenada usa endpoint público versionado y recupera categoría al fallar',async()=>{
 const id='d9f2e148-7b0f-4bc6-a448-c4f023f7ce3d', version='ae53ba52-5ffc-4b21-a712-ff734bd5d3e0.jpg';
 obtenerOportunidad.mockResolvedValue(activity({id_oportunidad:id,imagen_version:version}));
 mount('/oportunidades/'+id);
 await screen.findByRole('heading',{level:1});
 const img=document.querySelector('.gv-od-cover img');
 expect(img).toHaveAttribute('src',`/api/public/oportunidades/${id}/imagen?v=${version}`);
 fireEvent.error(img);expect(document.querySelector('.gv-od-cover [data-category-icon]')).toHaveAttribute('data-category-icon','leaf-outline');
});

it('el menú compacto conserva acciones y se cierra con Escape',async()=>{
 mount('/oportunidades/a'); await screen.findByRole('heading',{level:1});
 const trigger=screen.getByRole('button',{name:'Compartir oportunidad'});fireEvent.click(trigger);
 expect(screen.getByRole('button',{name:'Copiar enlace'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Compartir enlace'})).toBeInTheDocument();
 expect(screen.queryByText('Organización verificada')).not.toBeInTheDocument();
 fireEvent.keyDown(document,{key:'Escape'});expect(trigger).toHaveAttribute('aria-expanded','false');
});

it('organización sin perfil publicado conserva el nombre sin enlace', async () => {
  obtenerOportunidad.mockResolvedValue(activity({
    organizacion_slug: null,
    id_organizacion: '24562fb1-604c-4294-95a4-38211c5007ce',
  }))
  mount('/oportunidades/a')
  expect(await screen.findByText('Organización A')).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Organización A' })).toBeNull()
  expect(screen.getByText('Esta organización todavía no tiene una página personalizada publicada.')).toBeVisible()
})


it('organización con perfil publicado conserva el enlace sin aviso', async () => {
  mount('/oportunidades/a')

  const link = await screen.findByRole('link', { name: 'Organización A' })
  expect(link).toHaveAttribute('href', '/organizaciones/org-a')
  expect(screen.queryByText('Esta organización todavía no tiene una página personalizada publicada.')).not.toBeInTheDocument()
})

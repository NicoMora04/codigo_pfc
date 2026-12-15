import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useNavigate, useLocation, BrowserRouter } from 'react-router-dom'
import HomePage from '../../src/pages/HomePage.jsx'
import OrganizacionesPage from '../../src/pages/OrganizacionesPage.jsx'
import { listarOrganizaciones, listarTiposActividad } from '../../src/services/publicPortalService.js'

vi.mock('../../src/components/home/HomeMap.jsx', () => ({ default: () => null }))
vi.mock('../../src/services/publicOpportunityService.js', () => ({ listarDestacadas: vi.fn().mockResolvedValue([]) }))
vi.mock('../../src/config/env.js', () => ({ API_URL:'http://localhost/api', BACKEND_URL:'http://localhost' }))
vi.mock('../../src/services/publicPortalService.js', () => ({ listarOrganizaciones:vi.fn(), listarTiposActividad:vi.fn() }))
vi.mock('../../src/services/authService.js', () => ({ registrarVoluntario:vi.fn() }))

beforeEach(() => {
  listarOrganizaciones.mockReset().mockResolvedValue([])
  listarTiposActividad.mockReset().mockResolvedValue([{id_tipo_actividad:4,nombre:'Educación'}])
})

function Back(){const navigate=useNavigate();const location=useLocation();return <><button onClick={()=>navigate(-1)}>Volver prueba</button><button onClick={()=>navigate(1)}>Adelante prueba</button><output data-testid="ruta">{location.pathname+location.search}</output></>}
function mount(path='/'){return render(<MemoryRouter initialEntries={[path]}><Back/><Routes><Route path="/" element={<HomePage/>}/><Route path="/organizaciones" element={<OrganizacionesPage/>}/></Routes></MemoryRouter>)}

async function abrirEtiquetas() {
  const boton = await screen.findByRole('button',{name:/Categorías de actividad/i})
  if (boton.getAttribute('aria-expanded') !== 'true') {
    fireEvent.click(boton)
  }
}

it('portada presenta título y fotografía local', async () => {
  mount()
  expect(screen.getByRole('heading',{name:'El cambio comienza cerca tuyo.'})).toBeInTheDocument()
  expect(screen.getByAltText('Personas voluntarias preparando donaciones de alimentos junto al río')).toHaveAttribute('src','/images/hero-voluntariado-costanera.webp')
  await waitFor(()=>expect(listarTiposActividad).toHaveBeenCalled())
})

it('envía los tres filtros y precarga el directorio', async () => {
  mount()
  await waitFor(()=>expect(screen.getByRole('button',{name:/Causa o actividad/})).toBeEnabled())
  fireEvent.change(screen.getByLabelText('Organización'),{target:{value:'Ayuda'}})
  fireEvent.click(screen.getByRole('button',{name:/Causa o actividad/}))
  fireEvent.click(screen.getByRole('radio',{name:'Educación'}))
  fireEvent.change(screen.getByLabelText('Ubicación'),{target:{value:'Santa Fe'}})
  fireEvent.click(screen.getByRole('button',{name:/Explorar organizaciones/}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:['4'],ubicacion:'Santa Fe'}))
  expect(screen.getByLabelText('Ubicación')).toHaveValue('Santa Fe')
})

it('limpiar filtros y volver recupera la búsqueda por URL', async () => {
  mount('/organizaciones?ubicacion=Santa+Fe')
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:[],ubicacion:'Santa Fe'}))
  fireEvent.click(within(screen.getByRole('region', { name: 'Búsqueda de organizaciones' })).getByRole('button', { name: 'Limpiar filtros' }))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:[],ubicacion:''}))
  fireEvent.click(screen.getByRole('button',{name:'Volver prueba'}))
  await waitFor(()=>expect(screen.getByLabelText('Ubicación')).toHaveValue('Santa Fe'))
})

const filtrosA = {nombre:'Ayuda',idTipoActividad:['4'],ubicacion:'Santa Fe'}
const filtrosB = {...filtrosA,nombre:'Otra'}
const rutaA = '/organizaciones?nombre=Ayuda&id_tipo_actividad=4&ubicacion=Santa+Fe'
const rutaB = '/organizaciones?nombre=Otra&id_tipo_actividad=4&ubicacion=Santa+Fe'

async function verificarFiltros(filtros) {
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith(filtros))
  await abrirEtiquetas()
  await waitFor(()=>expect(screen.getByRole('button',{name:filtros.idTipoActividad.length > 0 ? 'Educación' : /Categorías de actividad/i})).toBeInTheDocument())
  if (filtros.idTipoActividad.length > 0) {
    expect(screen.getByRole('button',{name:'Educación'})).toHaveAttribute('aria-pressed','true')
  }
  expect(screen.getByLabelText('Nombre de organización')).toHaveValue(filtros.nombre)
  expect(screen.getByLabelText('Ubicación')).toHaveValue(filtros.ubicacion)
}

it('HP-09 restaura todos los filtros al remontar BrowserRouter con la URL real', async () => {
  const anterior = window.location.pathname + window.location.search + window.location.hash
  window.history.replaceState(null,'',rutaA)
  const montar = () => render(<BrowserRouter><Back/><Routes><Route path="/organizaciones" element={<OrganizacionesPage/>}/></Routes></BrowserRouter>)
  let vista
  try {
    vista = montar()
    await verificarFiltros(filtrosA)
    fireEvent.change(screen.getByLabelText('Nombre de organización'),{target:{value:'Otra'}})
    fireEvent.click(screen.getByRole('button',{name:'Buscar'}))
    await verificarFiltros(filtrosB)
    expect(window.location.pathname+window.location.search).toBe(rutaB)
    vista.unmount()
    listarOrganizaciones.mockClear()
    vista = montar()
    await verificarFiltros(filtrosB)
  } finally {
    vista?.unmount()
    window.history.replaceState(null,'',anterior)
  }
})

it('HP-11 Atrás y Adelante restauran URL, formulario y consulta de los tres filtros', async () => {
  mount(rutaA)
  await verificarFiltros(filtrosA)
  fireEvent.change(screen.getByLabelText('Nombre de organización'),{target:{value:'Otra'}})
  fireEvent.click(screen.getByRole('button',{name:'Buscar'}))
  await verificarFiltros(filtrosB)
  expect(screen.getByTestId('ruta')).toHaveTextContent(rutaB)
  fireEvent.click(screen.getByRole('button',{name:'Volver prueba'}))
  await verificarFiltros(filtrosA)
  expect(screen.getByTestId('ruta')).toHaveTextContent(rutaA)
  fireEvent.click(screen.getByRole('button',{name:'Adelante prueba'}))
  await verificarFiltros(filtrosB)
  expect(screen.getByTestId('ruta')).toHaveTextContent(rutaB)
})

it('editar sin aplicar no cambia URL ni consulta', async () => {
  mount(rutaA)
  await verificarFiltros(filtrosA)
  listarOrganizaciones.mockClear()
  fireEvent.change(screen.getByLabelText('Nombre de organización'),{target:{value:'Pendiente'}})
  expect(screen.getByTestId('ruta')).toHaveTextContent(rutaA)
  expect(listarOrganizaciones).not.toHaveBeenCalled()
})

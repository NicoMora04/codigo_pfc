import React from 'react'
import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import OrganizacionesPage from '../../src/pages/OrganizacionesPage.jsx'
import { listarOrganizaciones, listarTiposActividad } from '../../src/services/publicPortalService.js'

vi.mock('../../src/config/env.js',()=>({API_URL:'http://localhost/api',BACKEND_URL:'http://localhost'}))
vi.mock('../../src/services/publicPortalService.js',()=>({listarOrganizaciones:vi.fn(),listarTiposActividad:vi.fn()}))

beforeEach(()=>{
  listarOrganizaciones.mockReset().mockResolvedValue([])
  listarTiposActividad.mockReset().mockResolvedValue([
    {id_tipo_actividad:2,nombre:'Educación'},
    {id_tipo_actividad:3,nombre:'Salud'},
    {id_tipo_actividad:4,nombre:'Ambiente'},
  ])
})

function History(){const l=useLocation(),n=useNavigate();return <><output data-testid="url">{l.pathname+l.search}</output><button onClick={()=>n(-1)}>Atrás prueba</button></>}
function mount(path='/organizaciones'){return render(<MemoryRouter initialEntries={[path]}><History/><OrganizacionesPage/></MemoryRouter>)}

it('categorías reales permiten múltiples etiquetas y mantienen nombre y ubicación',async()=>{
  mount('/organizaciones?nombre=Ayuda&ubicacion=Santa+Fe')
  await screen.findByRole('button',{name:/Etiquetas/i})
  fireEvent.click(screen.getByRole('button',{name:/Etiquetas/i}))
  fireEvent.click(screen.getByRole('button',{name:'Educación'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:['2'],ubicacion:'Santa Fe'}))
  fireEvent.click(await screen.findByRole('button',{name:'Salud'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:['2','3'],ubicacion:'Santa Fe'}))
  expect(await screen.findByRole('button',{name:'Educación'})).toHaveAttribute('aria-pressed','true')
  expect(screen.getByRole('button',{name:'Salud'})).toHaveAttribute('aria-pressed','true')
})

it('ubicación y nombre visibles desde el inicio; aplica texto solo al enviar',async()=>{
  mount()
  await screen.findByRole('button',{name:/Etiquetas/i})
  expect(screen.getByLabelText('Nombre')).toBeVisible()
  expect(screen.getByLabelText('Ubicación aproximada')).toBeVisible()
  listarOrganizaciones.mockClear()
  fireEvent.change(screen.getByLabelText('Ubicación aproximada'),{target:{value:'Santa Fe'}})
  fireEvent.change(screen.getByLabelText('Nombre'),{target:{value:'Ayuda'}})
  expect(listarOrganizaciones).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Aplicar filtros'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:[],ubicacion:'Santa Fe'}))
})

it('quitar un chip mantiene los otros filtros y limpiar conserva el orden',async()=>{
  mount('/organizaciones?nombre=Ayuda&id_tipo_actividad=2&id_tipo_actividad=3&ubicacion=Santa+Fe&orden=nombre_desc')
  await screen.findByRole('button',{name:'Quitar Etiqueta: Educación'})
  fireEvent.click(screen.getByRole('button',{name:'Quitar Nombre: Ayuda'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:['2','3'],ubicacion:'Santa Fe',orden:'nombre_desc'}))
  fireEvent.click(await screen.findByRole('button',{name:'Quitar Etiqueta: Educación'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:['3'],ubicacion:'Santa Fe',orden:'nombre_desc'}))
  fireEvent.click(screen.getByRole('button',{name:'Limpiar'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:[],ubicacion:'',orden:'nombre_desc'}))
})

it('orden disponible persiste en URL y volver restaura búsqueda',async()=>{
  mount('/organizaciones?nombre=Ayuda')
  await screen.findByRole('button',{name:/Etiquetas/i})
  fireEvent.change(screen.getByLabelText('Ordenar por'),{target:{value:'disponibilidad'}})
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:[],ubicacion:'',orden:'disponibilidad'}))
  expect(screen.getByTestId('url')).toHaveTextContent('orden=disponibilidad')
  fireEvent.click(screen.getByRole('button',{name:'Atrás prueba'}))
  await waitFor(()=>expect(screen.getByLabelText('Ordenar por')).toHaveValue('nombre_asc'))
})

it('contador usa resultados reales y no aplica límite de destacadas',async()=>{
  listarOrganizaciones.mockResolvedValueOnce(Array.from({length:8},(_,i)=>({id_organizacion:`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,nombre_visible:`Organización ${i}`,tipos_actividad:[],tiene_perfil_publico:false})))
  mount()
  expect(await screen.findByText('8 organizaciones encontradas')).toBeInTheDocument()
  expect(screen.getAllByRole('link',{name:/Conocer organización:/})).toHaveLength(8)
})

it('orden A-Z y Z-A reordena visualmente los resultados',async()=>{
  listarOrganizaciones.mockResolvedValueOnce([
    {id_organizacion:'00000000-0000-4000-8000-000000000001',nombre_visible:'Beta',tipos_actividad:[],tiene_perfil_publico:false},
    {id_organizacion:'00000000-0000-4000-8000-000000000002',nombre_visible:'Alfa',tipos_actividad:[],tiene_perfil_publico:false},
    {id_organizacion:'00000000-0000-4000-8000-000000000003',nombre_visible:'Gamma',tipos_actividad:[],tiene_perfil_publico:false},
  ])
  mount('/organizaciones?orden=nombre_desc')
  const enlaces = await screen.findAllByRole('link',{name:/Conocer organización:/})
  expect(enlaces[0].closest('.gv-organization-link')).toHaveTextContent('Gamma')
  expect(enlaces[2].closest('.gv-organization-link')).toHaveTextContent('Alfa')
})

const ID = '00000000-0000-4000-8000-000000000010'
const baseOrg = {id_organizacion:ID,nombre_visible:'Manos abiertas',tipos_actividad:['Salud','Educación'],tiene_perfil_publico:true,slug:'manos-abiertas'}
it('tarjeta completa abre perfil publicado y vuelve con filtros',async()=>{
  listarOrganizaciones.mockResolvedValue([baseOrg])
  mount('/organizaciones?nombre=Manos&orden=nombre_desc')
  const link=await screen.findByRole('link',{name:'Conocer organización: Manos abiertas'})
  expect(link).toHaveAttribute('href','/organizaciones/manos-abiertas')
  expect(link.querySelectorAll('a,button')).toHaveLength(0)
  fireEvent.click(link.querySelector('h3'))
  await waitFor(()=>expect(screen.getByTestId('url')).toHaveTextContent('/organizaciones/manos-abiertas'))
  fireEvent.click(screen.getByRole('button',{name:'Atrás prueba'}))
  await waitFor(()=>expect(screen.getByLabelText('Nombre')).toHaveValue('Manos'))
  expect(screen.getByLabelText('Ordenar por')).toHaveValue('nombre_desc')
})
it('sin publicación usa ficha por ID incluso con slug anterior',async()=>{
  listarOrganizaciones.mockResolvedValue([{...baseOrg,tiene_perfil_publico:false}])
  mount()
  const link=await screen.findByRole('link',{name:'Conocer organización: Manos abiertas'})
  expect(link).toHaveAttribute('href',`/organizaciones/id/${ID}`)
  fireEvent.click(link.querySelector('.gv-card-cover'))
  await waitFor(()=>expect(screen.getByTestId('url')).toHaveTextContent(`/organizaciones/id/${ID}`))
})
it('error permite reintentar sin perder filtros y recupera resultados',async()=>{
  listarOrganizaciones.mockRejectedValueOnce(new Error('Fallo de red')).mockResolvedValue([baseOrg])
  mount('/organizaciones?nombre=Manos')
  fireEvent.click(await screen.findByRole('button',{name:'Reintentar'}))
  expect(await screen.findByRole('link',{name:'Conocer organización: Manos abiertas'})).toBeInTheDocument()
  expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'Manos',idTipoActividad:[],ubicacion:''})
})
it('sin resultados ofrece limpieza y mantiene orden',async()=>{
  mount('/organizaciones?nombre=Otra&orden=nombre_desc')
  fireEvent.click(await screen.findByRole('button',{name:'Limpiar filtros'}))
  await waitFor(()=>expect(listarOrganizaciones).toHaveBeenLastCalledWith({nombre:'',idTipoActividad:[],ubicacion:'',orden:'nombre_desc'}))
})

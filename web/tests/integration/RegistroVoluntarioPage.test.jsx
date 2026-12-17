import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act , waitFor} from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import RegistroVoluntarioPage from '../../src/pages/RegistroVoluntarioPage.jsx'
import HomePage from '../../src/pages/HomePage.jsx'
import { registrarVoluntario } from '../../src/services/authService.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'http://localhost/api',BACKEND_URL:'http://localhost'}))
vi.mock('../../src/services/apiClient.js',()=>({apiFetch:vi.fn().mockResolvedValue({ok:true,json:async()=>({habilitado:false,obligatorio:false})}),apiFetchAutenticado:vi.fn()}))
vi.mock('../../src/services/authService.js',()=>({registrarVoluntario:vi.fn(),cerrarSesion:vi.fn()}))
vi.mock('../../src/services/publicPortalService.js',()=>({listarTiposActividad:vi.fn().mockResolvedValue([]),listarOrganizaciones:vi.fn().mockResolvedValue([])}))
vi.mock('../../src/services/publicOpportunityService.js',()=>({listarDestacadas:vi.fn().mockResolvedValue([])}))
beforeEach(()=>{registrarVoluntario.mockReset().mockResolvedValue({})})
function Location(){const l=useLocation();return <output data-testid="ruta">{l.pathname+l.hash}</output>}
function mount(path='/registro-voluntario'){return render(<MemoryRouter initialEntries={[path]}><Location/><Routes><Route path="/" element={<HomePage/>}/><Route path="/registro-voluntario" element={<RegistroVoluntarioPage/>}/></Routes></MemoryRouter>)}
const field=label=>screen.getByLabelText(label,{exact:true})
const submit=()=>fireEvent.submit(screen.getByRole('button',{name:'Crear cuenta de voluntario'}).closest('form'))
function fill(password='Clave123',confirm=password){for(const [label,value] of [['Nombre',' Ana '],['Apellido',' Pérez '],['Correo electrónico','ana@example.org'],['Teléfono',''],['Contraseña',password],['Confirmar contraseña',confirm]])fireEvent.change(field(label),{target:{value}})}
it('ruta directa conserva seis campos, teléfono opcional y retorno',()=>{mount();expect(screen.getByRole('heading',{name:'Creá tu cuenta de voluntario'})).toBeVisible();for(const label of ['Nombre','Apellido','Correo electrónico','Contraseña','Confirmar contraseña'])expect(field(label)).toBeRequired();expect(field('Teléfono')).not.toBeRequired();expect(screen.getByRole('link',{name:/Volver al portal/})).toHaveAttribute('href','/');expect(field('Contraseña')).toHaveAttribute('minlength','6')})
it('rechaza contraseñas diferentes sin consultar backend',()=>{mount();fill('Clave123','Otra123');submit();expect(screen.getByRole('alert')).toHaveTextContent('Las contraseñas no coinciden');expect(registrarVoluntario).not.toHaveBeenCalled()})
it('conserva política de longitud mínima y máximo UTF-8',()=>{mount();fill('abc');submit();expect(screen.getByRole('alert')).toHaveTextContent(/al menos 6 caracteres/);fill('á'.repeat(37));submit();expect(screen.getByRole('alert')).toHaveTextContent(/demasiado larga/);expect(registrarVoluntario).not.toHaveBeenCalled()})
it('envía el contrato original y confirma sin iniciar sesión',async()=>{mount();await waitFor(()=>expect(screen.getByRole('button',{name:'Crear cuenta de voluntario'})).toBeEnabled());fill();submit();await screen.findByText(/Cuenta creada correctamente/);expect(registrarVoluntario).toHaveBeenCalledTimes(1);expect(registrarVoluntario).toHaveBeenCalledWith({nombre:'Ana',apellido:'Pérez',email:'ana@example.org',telefono:'',password:'Clave123'});expect(screen.getByRole('heading',{name:'¡Tu cuenta fue creada con éxito!'})).toBeVisible();await waitFor(()=>{expect(screen.getByRole('heading',{name:'¡Tu cuenta fue creada con éxito!'})).toHaveFocus()});expect(screen.queryByLabelText('Nombre')).toBeNull();expect(screen.queryByLabelText('Contraseña',{exact:true})).toBeNull();expect(screen.getByTestId('ruta')).toHaveTextContent('/registro-voluntario')})
it('muestra error del servidor, conserva datos y admite reintento',async()=>{registrarVoluntario.mockRejectedValueOnce(new Error('Correo ya registrado'));mount();await waitFor(()=>expect(screen.getByRole('button',{name:'Crear cuenta de voluntario'})).toBeEnabled());fill();submit();expect(await screen.findByRole('alert')).toHaveTextContent('Correo ya registrado');expect(field('Nombre')).toHaveValue(' Ana ');submit();await screen.findByText(/Cuenta creada correctamente/);expect(registrarVoluntario).toHaveBeenCalledTimes(2)})
it('bloquea doble envío mientras se registra',async()=>{let resolve;registrarVoluntario.mockImplementationOnce(()=>new Promise(r=>{resolve=r}));mount();await waitFor(()=>expect(screen.getByRole('button',{name:'Crear cuenta de voluntario'})).toBeEnabled());fill();const form=screen.getByRole('button',{name:'Crear cuenta de voluntario'}).closest('form');fireEvent.submit(form);expect(screen.getByRole('button',{name:'Creando cuenta...'})).toBeDisabled();expect(field('Nombre')).toBeDisabled();fireEvent.submit(form);expect(registrarVoluntario).toHaveBeenCalledTimes(1);await act(async()=>{resolve({})});expect(await screen.findByText(/Cuenta creada correctamente/)).toBeVisible()})
it('enlace antiguo redirige a la página independiente',async()=>{mount('/#registro-voluntario');expect(await screen.findByRole('heading',{name:'Creá tu cuenta de voluntario'})).toBeVisible();expect(screen.getByTestId('ruta')).toHaveTextContent('/registro-voluntario');expect(screen.queryByRole('heading',{name:'El cambio comienza cerca tuyo.'})).toBeNull()})
it('Inicio no monta formulario y la tarjeta navega al nuevo registro',async()=>{mount('/');expect(screen.queryByLabelText('Confirmar contraseña')).toBeNull();fireEvent.click(screen.getByRole('link',{name:'Registrarme como voluntario'}));expect(await screen.findByRole('heading',{name:'Creá tu cuenta de voluntario'})).toBeVisible();expect(screen.getByTestId('ruta')).toHaveTextContent('/registro-voluntario')})

it('confirmación persistente permite registrar otra cuenta con campos vacíos',async()=>{mount();await waitFor(()=>expect(screen.getByRole('button',{name:'Crear cuenta de voluntario'})).toBeEnabled());fill();submit();expect(await screen.findByText(/Cuenta creada correctamente/)).toBeVisible();expect(screen.queryByRole('button',{name:'Crear cuenta de voluntario'})).toBeNull();expect(screen.getAllByRole('link',{name:/Volver al portal público/}).every(link=>link.getAttribute('href')==='/')).toBe(true);fireEvent.click(screen.getByRole('button',{name:'Registrar otra cuenta'}));expect(screen.queryByText(/Cuenta creada correctamente/)).toBeNull();for(const label of ['Nombre','Apellido','Correo electrónico','Teléfono','Contraseña','Confirmar contraseña'])expect(field(label)).toHaveValue('');expect(registrarVoluntario).toHaveBeenCalledTimes(1)})

it('permite mostrar y ocultar cada contraseña sin enviar el formulario', () => {
  mount()
  fill()

  const password = field('Contraseña')
  const confirmacion = field('Confirmar contraseña')

  expect(password).toHaveAttribute('type', 'password')
  expect(confirmacion).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
  expect(password).toHaveAttribute('type', 'text')
  expect(confirmacion).toHaveAttribute('type', 'password')

  fireEvent.click(screen.getByRole('button', { name: 'Mostrar confirmación de contraseña' }))
  expect(confirmacion).toHaveAttribute('type', 'text')

  fireEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar confirmación de contraseña' }))

  expect(password).toHaveAttribute('type', 'password')
  expect(confirmacion).toHaveAttribute('type', 'password')
  expect(password).toHaveValue('Clave123')
  expect(confirmacion).toHaveValue('Clave123')
  expect(registrarVoluntario).not.toHaveBeenCalled()
})


it('muestra placeholders sin reemplazar las etiquetas del formulario', () => {
  mount()

  const placeholders = [
    ['Nombre', 'Ingresá tu nombre'],
    ['Apellido', 'Ingresá tu apellido'],
    ['Correo electrónico', 'nombre@ejemplo.com'],
    ['Teléfono', 'Opcional'],
    ['Contraseña', 'Ingresá tu contraseña'],
    ['Confirmar contraseña', 'Repetí tu contraseña'],
  ]

  for (const [label, placeholder] of placeholders) {
    expect(field(label)).toHaveAttribute('placeholder', placeholder)
    expect(field(label)).toHaveValue('')
  }
})

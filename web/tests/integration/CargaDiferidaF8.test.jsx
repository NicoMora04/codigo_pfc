import { lazy } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter, Link, Outlet } from 'react-router-dom'
import AppRoutes from '../../src/routes/AppRoutes.jsx'
import { useSesion } from '../../src/hooks/useSesion.js'
import CargaDiferida from '../../src/components/CargaDiferida.jsx'

// Aislamos las pantallas para probar las rutas reales y el guard real sin HTTP.
const cargas = vi.hoisted(() => ({gestion:vi.fn(), publico:vi.fn(), preview:vi.fn()}))
vi.mock('../../src/hooks/useSesion.js', () => ({useSesion:vi.fn()}))
vi.mock('../../src/components/AppLayout.jsx', () => ({default:()=> <Outlet />}))
vi.mock('../../src/pages/HomePage.jsx', () => ({default:()=> <h1>Inicio prueba</h1>}))
vi.mock('../../src/pages/OrganizacionesPage.jsx', () => ({default:()=> <h1>Directorio prueba</h1>}))
vi.mock('../../src/pages/RegistroVoluntarioPage.jsx', () => ({default:()=> <h1>Registro prueba</h1>}))
vi.mock('../../src/pages/FichaOrganizacionPage.jsx', () => ({default:()=> <h1>Ficha prueba</h1>}))
vi.mock('../../src/pages/PublicOpportunityPage.jsx', () => ({default:()=> <h1>Oportunidad prueba</h1>}))
vi.mock('../../src/pages/ResetPasswordPage.jsx', () => ({default:()=> <h1>Restablecer prueba</h1>}))
vi.mock('../../src/pages/LoginOrganizacionPage.jsx', () => ({default:()=> <h1>Acceso prueba</h1>}))
vi.mock('../../src/pages/MiPerfilOrganizacionPage.jsx', () => {cargas.gestion();return {default:()=> <h1>Gestión prueba</h1>}})
vi.mock('../../src/pages/PerfilOrganizacionPage.jsx', () => {cargas.publico();return {default:()=> <h1>Perfil prueba</h1>}})
vi.mock('../../src/pages/PrevisualizacionPerfilPage.jsx', () => {cargas.preview();return {default:()=> <h1>Vista previa prueba</h1>}})

function pendiente() {
  let resolve, reject
  const promesa = new Promise((a,b) => { resolve=a; reject=b })
  return { promesa, resolve, reject }
}

describe('MF04.7.F.8 — carga diferida', () => {
  it('Inicio y directorio no cargan perfiles; gestión y preview esperan al guard real', async () => {
    const sesion = {inicializada:true, estado:'ANONIMA', autenticada:false, usuario:null}
    useSesion.mockImplementation(()=>sesion)
    render(<MemoryRouter><nav><Link to="/organizaciones">Directorio</Link><Link to="/mi-perfil">Gestión</Link><Link to="/mi-perfil/previsualizacion">Preview</Link><Link to="/organizaciones/prueba">Público</Link></nav><AppRoutes /></MemoryRouter>)
    expect(screen.getByRole('heading',{name:'Inicio prueba'})).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link',{name:'Directorio'}))
    expect(screen.getByRole('heading',{name:'Directorio prueba'})).toBeInTheDocument()
    for(const cargar of Object.values(cargas)) expect(cargar).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link',{name:'Gestión'}))
    expect(await screen.findByRole('heading',{name:'Acceso prueba'})).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link',{name:'Preview'}))
    expect(await screen.findByRole('heading',{name:'Acceso prueba'})).toBeInTheDocument()
    expect(cargas.gestion).not.toHaveBeenCalled();expect(cargas.preview).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link',{name:'Público'}))
    expect(await screen.findByRole('heading',{name:'Perfil prueba'})).toBeInTheDocument()
    expect(cargas.publico).toHaveBeenCalledTimes(1)
    expect(cargas.gestion).not.toHaveBeenCalled();expect(cargas.preview).not.toHaveBeenCalled()
    Object.assign(sesion,{estado:'AUTENTICADA',autenticada:true,usuario:{rol:'ORGANIZACION'},idSesion:'sesion-prueba'})
    fireEvent.click(screen.getByRole('link',{name:'Gestión'}))
    expect(await screen.findByRole('heading',{name:'Gestión prueba'})).toBeInTheDocument()
    expect(cargas.gestion).toHaveBeenCalledTimes(1);expect(cargas.preview).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link',{name:'Preview'}))
    expect(await screen.findByRole('heading',{name:'Vista previa prueba'})).toBeInTheDocument()
    expect(cargas.preview).toHaveBeenCalledTimes(1)
  })
  it('no solicita el módulo hasta que se monta y ofrece un estado de carga', async () => {
    const p=pendiente(), cargar=vi.fn(()=>p.promesa), Pantalla=lazy(cargar)
    const {rerender}=render(<p>Portal</p>)
    expect(cargar).not.toHaveBeenCalled()
    rerender(<CargaDiferida mensaje="Cargando editor…"><Pantalla /></CargaDiferida>)
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando editor…')
    await act(async()=>p.resolve({default:()=> <h1>Editor listo</h1>}))
    expect(await screen.findByRole('heading',{name:'Editor listo'})).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
  it('un fallo de importación permite volver sin bloquear toda la aplicación', async () => {
    const p=pendiente(), Pantalla=lazy(()=>p.promesa), volver=vi.fn()
    render(<CargaDiferida mensaje="Cargando…" onVolver={volver}><Pantalla /></CargaDiferida>)
    await act(async()=>p.reject(new Error('Fallo simulado de red')))
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar esta pantalla')
    expect(screen.getByRole('button',{name:'Volver a cargar'})).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Volver a Mi perfil'}))
    expect(volver).toHaveBeenCalledTimes(1)
  })
  it('la resolución tardía no monta una pantalla que el usuario ya abandonó', async () => {
    const p=pendiente(), ejecutar=vi.fn(()=> <h1>Privado</h1>), Pantalla=lazy(()=>p.promesa)
    const {rerender}=render(<CargaDiferida mensaje="Cargando…"><Pantalla /></CargaDiferida>)
    rerender(<h1>Portal público</h1>)
    await act(async()=>p.resolve({default:ejecutar}))
    expect(ejecutar).not.toHaveBeenCalled()
    expect(screen.getByRole('heading',{name:'Portal público'})).toBeInTheDocument()
  })
})

import React from 'react'
import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import LoginOrganizacionPage from '../../src/pages/LoginOrganizacionPage.jsx'
import AppLayout from '../../src/components/AppLayout.jsx'
import HomeAppPresentation from '../../src/components/home/HomeAppPresentation.jsx'
import HomeFaq from '../../src/components/home/HomeFaq.jsx'
import { useSesion } from '../../src/hooks/useSesion.js'
import { iniciarSesion } from '../../src/services/authService.js'
vi.mock('../../src/hooks/useSesion.js',()=>({useSesion:vi.fn()}))
vi.mock('../../src/services/authService.js',()=>({iniciarSesion:vi.fn()}))
const state={inicializada:true,autenticada:false,estado:'SIN_SESION',usuario:null}
beforeEach(()=>{useSesion.mockReset().mockReturnValue(state);iniciarSesion.mockReset().mockResolvedValue({user:{rol:'ORGANIZACION'}})})
function mount(){return render(<MemoryRouter initialEntries={['/acceso-organizacion']}><Routes><Route path="/acceso-organizacion" element={<LoginOrganizacionPage/>}/><Route path="/mi-perfil" element={<h1>Perfil institucional de prueba</h1>}/></Routes></MemoryRouter>)}
const email=()=>screen.getByLabelText('Correo electrónico')
const password=()=>screen.getByLabelText('Contraseña',{exact:true})
const submit=()=>screen.getByRole('button',{name:'Iniciar sesión'})
function fill(){fireEvent.change(email(),{target:{value:' org@example.org '}});fireEvent.change(password(),{target:{value:'Clave123'}})}
it('mantiene acceso, recuperación, retorno y descarga informativa',()=>{mount();expect(screen.getByRole('heading',{name:'Acceso de organizaciones'})).toBeVisible();expect(screen.getByRole('link',{name:'¿Olvidaste tu contraseña?'})).toHaveAttribute('href','/restablecer-contrasena');expect(screen.getByRole('link',{name:/Volver al portal público/})).toHaveAttribute('href','/');expect(screen.getByRole('link',{name:/Información de la app para Android/})).toHaveAttribute('href','/#gv-home-app');expect(screen.getByRole('link',{name:'Preguntas frecuentes'})).toHaveAttribute('href','/#gv-home-faq');expect(submit()).toBeEnabled()})
it('mostrar y ocultar contraseña conserva valor sin autenticar',()=>{mount();fill();fireEvent.click(screen.getByRole('button',{name:'Mostrar contraseña'}));expect(password()).toHaveAttribute('type','text');expect(password()).toHaveValue('Clave123');fireEvent.click(screen.getByRole('button',{name:'Ocultar contraseña'}));expect(password()).toHaveAttribute('type','password');expect(iniciarSesion).not.toHaveBeenCalled()})
it('envío vacío muestra error sin consultar',()=>{mount();fireEvent.submit(submit().closest('form'));expect(screen.getByRole('alert')).toHaveTextContent('Ingresá tu correo electrónico y contraseña');expect(iniciarSesion).not.toHaveBeenCalled()})
it('autentica con el contrato existente y navega al perfil',async()=>{mount();fill();fireEvent.submit(submit().closest('form'));expect(await screen.findByRole('heading',{name:'Perfil institucional de prueba'})).toBeVisible();expect(iniciarSesion).toHaveBeenCalledTimes(1);expect(iniciarSesion).toHaveBeenCalledWith('org@example.org','Clave123')})
it('error de autenticación conserva campos y habilita reintento',async()=>{iniciarSesion.mockRejectedValueOnce(new Error('Credenciales incorrectas'));mount();fill();fireEvent.submit(submit().closest('form'));expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales incorrectas');expect(password()).toHaveValue('Clave123');expect(submit()).toBeEnabled()})
it('restauración y solicitud activa deshabilitan los controles',async()=>{useSesion.mockReturnValue({...state,inicializada:false});const first=mount();expect(screen.getByRole('button',{name:'Comprobando sesión...'})).toBeDisabled();expect(email()).toBeDisabled();first.unmount();useSesion.mockReturnValue(state);let resolve;iniciarSesion.mockImplementationOnce(()=>new Promise(r=>{resolve=r}));mount();fill();const form=submit().closest('form');fireEvent.submit(form);expect(screen.getByRole('button',{name:'Ingresando...'})).toBeDisabled();expect(password()).toBeDisabled();fireEvent.submit(form);expect(iniciarSesion).toHaveBeenCalledTimes(1);await act(async()=>resolve({}));expect(await screen.findByRole('heading',{name:'Perfil institucional de prueba'})).toBeVisible()})
it('sesión institucional existente conserva redirección',async()=>{useSesion.mockReturnValue({...state,autenticada:true,estado:'AUTENTICADA',usuario:{rol:'ORGANIZACION'}});mount();expect(await screen.findByRole('heading',{name:'Perfil institucional de prueba'})).toBeVisible();expect(iniciarSesion).not.toHaveBeenCalled()})

// Comprobar el destino real del desplazamiento, no solamente el href.
function AnchoredHome(){const {hash}=useLocation();return <main><HomeAppPresentation config={{downloadUrl:null,pageUrl:null}} openFromLink={hash==='#gv-home-app'}/><HomeFaq openFromLink={hash==='#gv-home-faq'}/></main>}
for(const [label,id,button] of [[/Información de la app para Android/,'gv-home-app','Ocultar información de la aplicación'],['Preguntas frecuentes','gv-home-faq','Ocultar preguntas frecuentes']]){
  it(`navega y alinea el desplegable ${id} desde acceso institucional`,async()=>{
    const previous=Object.getOwnPropertyDescriptor(Element.prototype,'scrollIntoView')
    const scroll=vi.fn(function(){return this.id})
    Object.defineProperty(Element.prototype,'scrollIntoView',{configurable:true,writable:true,value:scroll})
    const view=render(<MemoryRouter initialEntries={['/acceso-organizacion']}><Routes><Route path="/acceso-organizacion" element={<LoginOrganizacionPage/>}/><Route element={<AppLayout/>}><Route path="/" element={<AnchoredHome/>}/></Route></Routes></MemoryRouter>)
    try{fireEvent.click(screen.getByRole('link',{name:label}));expect(await screen.findByRole('button',{name:button})).toHaveAttribute('aria-expanded','true');await waitFor(()=>expect(scroll.mock.contexts.some(el=>el.id===id)).toBe(true));expect(scroll.mock.contexts.some(el=>el.id==='gv-app-download')).toBe(false)}
    finally{view.unmount();if(previous)Object.defineProperty(Element.prototype,'scrollIntoView',previous);else delete Element.prototype.scrollIntoView}
  })
}

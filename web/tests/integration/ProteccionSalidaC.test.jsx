import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, Link, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import { NavegacionProtegidaContext } from '../../src/routes/NavegacionProtegidaContext.js'
import ProteccionSalidaStudio from '../../src/components/perfiles/studio/ProteccionSalidaStudio.jsx'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import { crearDocumento } from '../../src/components/perfiles/modular/modelo.js'
vi.mock('../../src/services/perfilVersionadoWebService.js',()=>({guardarBorradorModular:vi.fn(),versionado:vi.fn(),subirRecursoVersionado:vi.fn(),obtenerBlobPrivado:vi.fn()}))

const dispararRecarga = () => {
  const evento = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(evento)
  return evento.defaultPrevented
}
function Editor({ inicial=false, ocupado=false }) {
  const [texto,setTexto] = useState(inicial?'Editado':'Guardado')
  const [guardado,setGuardado] = useState('Guardado')
  return <main>
    <ProteccionSalidaStudio activo={texto!==guardado||ocupado} ocupado={ocupado}/>
    <label>Contenido<input value={texto} onChange={e=>setTexto(e.target.value)}/></label>
    <button onClick={()=>setGuardado(texto)}>Guardar</button>
    <Link to="/portal">Portal</Link>
  </main>
}
const routers=[]
function montar({inicial=false,ocupado=false,forward=false}={}) {
  const router=createMemoryRouter([
    {path:'/portal',element:<h1>Portal público</h1>},
    {path:'/mi-perfil',element:<NavegacionProtegidaContext.Provider value={true}><Editor inicial={inicial} ocupado={ocupado}/></NavegacionProtegidaContext.Provider>},
  ],{initialEntries:forward?['/mi-perfil','/portal']:['/portal','/mi-perfil'],initialIndex:forward?0:1})
  routers.push(router)
  const vista=render(<RouterProvider router={router}/>)
  return {router,...vista}
}
const editar=()=>fireEvent.change(screen.getByRole('textbox',{name:'Contenido'}),{target:{value:'Cambio privado'}})
const atras=async router=>{await act(async()=>{await router.navigate(-1)})}
afterEach(()=>{cleanup();routers.splice(0).forEach(r=>r.dispose());vi.restoreAllMocks()})

describe('MF-04.8.C protección de salida',()=>{
  it('recarga limpia sin aviso, edición con aviso y guardado lo retira',()=>{
    montar();expect(dispararRecarga()).toBe(false);editar();expect(dispararRecarga()).toBe(true)
    fireEvent.click(screen.getByRole('button',{name:'Guardar'}));expect(dispararRecarga()).toBe(false)
  })
  it('desmontar elimina el aviso de recarga',()=>{
    const v=montar({inicial:true});expect(dispararRecarga()).toBe(true);v.unmount();expect(dispararRecarga()).toBe(false)
  })
  it('Atrás bloqueado: cancelar mantiene ruta y cambios; confirmar permite salir',async()=>{
    const {router}=montar();editar();await atras(router)
    expect(await screen.findByRole('dialog',{name:'Hay cambios sin guardar'})).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Seguir editando'}))
    expect(router.state.location.pathname).toBe('/mi-perfil');expect(screen.getByRole('textbox')).toHaveValue('Cambio privado')
    await atras(router);fireEvent.click(await screen.findByRole('button',{name:'Salir sin guardar'}))
    expect(await screen.findByRole('heading',{name:'Portal público'})).toBeInTheDocument();expect(dispararRecarga()).toBe(false)
  })
  it('Atrás limpio no pregunta',async()=>{
    const {router}=montar();await atras(router);expect(await screen.findByRole('heading',{name:'Portal público'})).toBeInTheDocument();expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
  it('Adelante y enlace interno también protegen',async()=>{
    const {router}=montar({forward:true});editar();await act(async()=>{await router.navigate(1)})
    fireEvent.click(await screen.findByRole('button',{name:'Seguir editando'}));expect(screen.getByRole('textbox')).toHaveValue('Cambio privado')
    fireEvent.click(screen.getByRole('link',{name:'Portal'}));expect(await screen.findByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Salir sin guardar'}));expect(await screen.findByRole('heading',{name:'Portal público'})).toBeInTheDocument()
  })
  it('operación en curso impide navegar y protege recarga',async()=>{
    const {router}=montar({ocupado:true});expect(dispararRecarga()).toBe(true);await atras(router)
    expect(await screen.findByRole('dialog',{name:'Operación en curso'})).toBeInTheDocument();expect(screen.queryByRole('button',{name:'Salir sin guardar'})).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Seguir editando'}));expect(router.state.location.pathname).toBe('/mi-perfil')
  })
  it('el constructor real protege la edición bajo rutas descendientes del portal',async()=>{
    const documento=crearDocumento('libre',{nombre_visible:'Organización C',descripcion_publica:null})
    const router=createMemoryRouter([{path:'*',element:<NavegacionProtegidaContext.Provider value={true}><Routes><Route path="/" element={<h1>Inicio</h1>}/><Route path="/mi-perfil" element={<ConstructorStudio documento={documento} persistencia={{habilitado:true,revision:'1',estado:'BORRADOR'}}/>}/></Routes></NavegacionProtegidaContext.Provider>}],{initialEntries:['/','/mi-perfil'],initialIndex:1})
    routers.push(router);render(<RouterProvider router={router}/>)
    fireEvent.click(await screen.findByRole('button',{name:'Texto libre'},{timeout:5000}))
    fireEvent.change(screen.getByRole('textbox',{name:'Texto',exact:true}),{target:{value:'Cambio del constructor real'}})
    expect(dispararRecarga()).toBe(true);await atras(router)
    fireEvent.click(await screen.findByRole('button',{name:'Seguir editando'}))
    expect(screen.getByRole('textbox',{name:'Texto',exact:true})).toHaveValue('Cambio del constructor real')
    await atras(router);fireEvent.click(await screen.findByRole('button',{name:'Salir sin guardar'}));expect(await screen.findByRole('heading',{name:'Inicio'})).toBeInTheDocument()
  })
  it('si termina el guardado mientras hay bloqueo, no navega automáticamente',async()=>{
    const {router}=montar();editar();const guardar=screen.getByRole('button',{name:'Guardar'});await atras(router);expect(await screen.findByRole('dialog')).toBeInTheDocument()
    // Simula la confirmación del servidor durante un guardado automático.
    fireEvent.click(guardar);await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/mi-perfil');expect(dispararRecarga()).toBe(false)
  })
})

import {vi,it,expect,beforeEach} from 'vitest'
import {render,screen,fireEvent,waitFor} from '@testing-library/react'
import {MemoryRouter,Routes,Route,useNavigate,useLocation} from 'react-router-dom'
import {LegalPage,LegalLinks} from '../../src/components/legal/LegalConsent.jsx'
import RegistroVoluntarioPage from '../../src/pages/RegistroVoluntarioPage.jsx'
import {apiFetch,apiFetchAutenticado} from '../../src/services/apiClient.js'
import {registrarVoluntario} from '../../src/services/authService.js'
vi.mock('../../src/services/apiClient.js',()=>({apiFetch:vi.fn(),apiFetchAutenticado:vi.fn()}))
vi.mock('../../src/services/authService.js',()=>({registrarVoluntario:vi.fn(),cerrarSesion:vi.fn()}))
const docs={habilitado:true,obligatorio:true,terminos:{titulo:'Términos y condiciones',version:'t1',secciones:[{titulo:'Uso',texto:'Texto de prueba'}]},privacidad:{titulo:'Política de privacidad',version:'p1',secciones:[{titulo:'Datos',texto:'Privacidad de prueba'}]}}
const resp=data=>({ok:true,json:async()=>data})
beforeEach(()=>{apiFetch.mockResolvedValue(resp(docs));apiFetchAutenticado.mockResolvedValue(resp({...docs,aceptado:false}));registrarVoluntario.mockResolvedValue({})})
const mount=component=>render(<MemoryRouter>{component}</MemoryRouter>)
it('registro exige tres declaraciones independientes y versiones vigentes',async()=>{
 mount(<RegistroVoluntarioPage/>)
 const checks=await screen.findAllByRole('checkbox')
 expect(checks).toHaveLength(3)
 expect(screen.queryByRole('button',{name:'Actualizar documentos'})).toBeNull()
 expect(checks.every(c=>!c.checked)).toBe(true)
 const submit=screen.getByRole('button',{name:'Crear cuenta de voluntario'})
 expect(submit).toBeDisabled()
 for(const [label,value] of [['Nombre','Ana'],['Apellido','Pérez'],['Correo electrónico','ana@example.org'],['Contraseña','Clave123'],['Confirmar contraseña','Clave123']])fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}})
 for(const c of checks)fireEvent.click(c)
 expect(submit).toBeEnabled()
 fireEvent.submit(submit.closest('form'))
 await waitFor(()=>expect(registrarVoluntario).toHaveBeenCalledWith(expect.objectContaining({aceptacion_legal:{acepta_terminos:true,lee_privacidad:true,mayor_de_edad:true,version_terminos:'t1',version_privacidad:'p1'}})))
})
it('ambos documentos se consultan con el mismo lector, sin aceptar ni actualizar',async()=>{
 const {rerender}=mount(<LegalPage tipo="terminos"/>)
 expect(await screen.findByText('Texto de prueba')).toBeVisible()
 expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Términos y condiciones de uso')
 expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
 expect(screen.queryByRole('button',{name:/aceptar|actualizar/i})).toBeNull()
 rerender(<MemoryRouter><LegalPage tipo="privacidad"/></MemoryRouter>)
 expect(await screen.findByText('Privacidad de prueba')).toBeVisible()
 expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Política de privacidad')
 expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
 expect(apiFetchAutenticado).not.toHaveBeenCalled()
})
it('enlaces públicos del pie abren los documentos sin sesión',()=>{
 mount(<LegalLinks/>)
 expect(screen.getByRole('link',{name:'Términos y condiciones de uso'})).toHaveAttribute('href','/terminos-y-condiciones')
 expect(screen.getByRole('link',{name:'Política de privacidad'})).toHaveAttribute('href','/politica-de-privacidad')
 expect(apiFetch).not.toHaveBeenCalled()
})
it('si la versión cambia mientras se registra, recarga documentos sin un botón permanente y desmarca las casillas',async()=>{
 mount(<RegistroVoluntarioPage/>)
 const checks=await screen.findAllByRole('checkbox')
 for(const [label,value] of [['Nombre','Ana'],['Apellido','Pérez'],['Correo electrónico','ana@example.org'],['Contraseña','Clave123'],['Confirmar contraseña','Clave123']])fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}})
 for(const c of checks)fireEvent.click(c)
 registrarVoluntario.mockRejectedValueOnce(new Error('Los documentos legales cambiaron. Volvé a cargarlos y revisalos.'))
 apiFetch.mockResolvedValueOnce(resp({...docs,terminos:{...docs.terminos,version:'t2'}}))
 fireEvent.submit(screen.getByRole('button',{name:'Crear cuenta de voluntario'}).closest('form'))
 await waitFor(()=>expect(apiFetch).toHaveBeenCalledTimes(2))
 await waitFor(()=>expect(screen.getAllByRole('checkbox').every(c=>!c.checked)).toBe(true))
 expect(screen.getByRole('button',{name:'Crear cuenta de voluntario'})).toBeDisabled()
 expect(screen.queryByRole('button',{name:'Actualizar documentos'})).toBeNull()
})

function RegistroConDocumentos(){
 const navigate=useNavigate()
 const location=useLocation()
 return <><button type="button" onClick={()=>navigate(-1)}>Atrás navegador</button><output data-testid="ruta">{location.pathname}</output><Routes>
  <Route path="/registro-voluntario" element={<RegistroVoluntarioPage/>}>
   <Route path="terminos-y-condiciones" element={<LegalPage tipo="terminos" desdeRegistro/>}/>
   <Route path="politica-de-privacidad" element={<LegalPage tipo="privacidad" desdeRegistro/>}/>
  </Route>
 </Routes></>
}
it('lee ambos documentos en la misma pestaña y conserva formulario y casillas al regresar',async()=>{
 const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
 try {
  render(<MemoryRouter initialEntries={['/registro-voluntario']}><RegistroConDocumentos/></MemoryRouter>)
  const checks=await screen.findAllByRole('checkbox')
  for(const [label,value] of [['Nombre','Ana'],['Apellido','Pérez'],['Correo electrónico','ana@example.org'],['Contraseña','Clave123'],['Confirmar contraseña','Clave123']])fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}})
  fireEvent.click(checks[0])
  const link=screen.getByRole('link',{name:'Términos y condiciones de uso'})
  expect(link).not.toHaveAttribute('target')
  expect(link).toHaveAttribute('href','/registro-voluntario/terminos-y-condiciones')
  fireEvent.click(link)
  expect(await screen.findByText('Texto de prueba')).toBeVisible()
  expect(screen.getByTestId('ruta')).toHaveTextContent('/registro-voluntario/terminos-y-condiciones')
  expect(screen.queryByRole('checkbox')).toBeNull()
  fireEvent.click(screen.getByRole('link',{name:'Política de privacidad'}))
  expect(await screen.findByText('Privacidad de prueba')).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Atrás navegador'}))
  expect(screen.getByRole('heading',{name:'Creá tu cuenta de voluntario'})).toBeVisible()
  expect(screen.getByLabelText('Nombre',{exact:true})).toHaveValue('Ana')
  expect(screen.getByLabelText('Contraseña',{exact:true})).toHaveValue('Clave123')
  expect(screen.getAllByRole('checkbox')[0]).toBeChecked()
  expect(screen.getAllByRole('checkbox')[1]).not.toBeChecked()
  fireEvent.click(screen.getByRole('link',{name:'Política de privacidad'}))
  expect(await screen.findByText('Privacidad de prueba')).toBeVisible()
  fireEvent.click(screen.getByRole('link',{name:'Volver al registro'}))
  expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/registro-voluntario$/)
  expect(screen.getByLabelText('Correo electrónico',{exact:true})).toHaveValue('ana@example.org')
  expect(registrarVoluntario).not.toHaveBeenCalled()
 } finally{scroll.mockRestore()}
})
it('una apertura directa de un documento del registro tiene regreso seguro al formulario',async()=>{
 const scroll=vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
 try{
  render(<MemoryRouter initialEntries={['/registro-voluntario/terminos-y-condiciones']}><RegistroConDocumentos/></MemoryRouter>)
  expect(await screen.findByText('Texto de prueba')).toBeVisible()
  fireEvent.click(screen.getByRole('link',{name:'Volver al registro'}))
  expect(screen.getByRole('heading',{name:'Creá tu cuenta de voluntario'})).toBeVisible()
  expect(screen.getByTestId('ruta')).toHaveTextContent(/^\/registro-voluntario$/)
 } finally{scroll.mockRestore()}
})

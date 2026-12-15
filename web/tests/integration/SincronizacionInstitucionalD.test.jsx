import {beforeEach,describe,it,expect,vi} from 'vitest'
import {render,screen,fireEvent} from '@testing-library/react'
import SincronizarIdentidad from '../../src/components/perfiles/SincronizarIdentidad.jsx'
import {versionado} from '../../src/services/perfilVersionadoWebService.js'
vi.mock('../../src/services/perfilVersionadoWebService.js',()=>({versionado:vi.fn()}))
const previa=(revision='7')=>({revision,formato:revision===null?null:'MODULAR',huella:'a'.repeat(64),datos:{nombre:'Organización real',descripcion:'Descripción móvil',logo:true,portada:true,correo:true,telefono:true}})
const abrir=async()=>{fireEvent.click(screen.getByRole('button',{name:'Sincronizar datos desde la aplicación'}));return screen.findByRole('button',{name:'Confirmar sincronización'})}
beforeEach(()=>{vi.resetAllMocks();versionado.mockResolvedValueOnce(previa())})
describe('MF-04.8.D sincronización desde web',()=>{
 it('el panel compacto conserva la consulta y confirmación de sincronización', async () => {
  render(<SincronizarIdentidad revision="7" presentacionDashboard />)
  expect(screen.getByRole('heading', { name: 'Sincronización de datos institucionales' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Sincronizar datos' }))
  expect(await screen.findByRole('button', { name: 'Confirmar sincronización' })).toBeInTheDocument()
  expect(versionado).toHaveBeenCalledExactlyOnceWith('/modular/sincronizar')
 })
 it('consulta antes de escribir y permite cancelar sin modificar el borrador',async()=>{render(<SincronizarIdentidad revision="7"/>);await abrir();expect(versionado).toHaveBeenCalledExactlyOnceWith('/modular/sincronizar');expect(screen.getByText('Descripción móvil')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Cancelar'}));expect(versionado).toHaveBeenCalledTimes(1)})
 it('no autoriza contactos automáticamente y confirma revisión y huella',async()=>{const onActualizado=vi.fn();versionado.mockResolvedValueOnce({documento:{},revision_borrador:'8'});render(<SincronizarIdentidad revision="7" codigo="impacto" onActualizado={onActualizado}/>);const b=await abrir();expect(screen.getByLabelText('Mostrar mi correo de acceso como contacto público')).not.toBeChecked();expect(screen.getByLabelText('Mostrar mi teléfono como contacto público')).not.toBeChecked();fireEvent.click(screen.getByLabelText('Mostrar mi teléfono como contacto público'));fireEvent.click(b);expect(await screen.findByText('Borrador sincronizado. La publicación vigente no cambió.')).toBeInTheDocument();expect(versionado).toHaveBeenLastCalledWith('/modular/sincronizar','POST',{revision:'7',huella:'a'.repeat(64),codigo:'impacto',correo:false,telefono:true});expect(onActualizado).toHaveBeenCalledTimes(1)})
 it('creación sin perfil utiliza el diseño seleccionado y no publica',async()=>{versionado.mockReset().mockResolvedValueOnce(previa(null)).mockResolvedValueOnce({documento:{}});render(<SincronizarIdentidad revision={null} codigo="libre"/>);fireEvent.click(await abrir());expect(await screen.findByText('Borrador sincronizado. La publicación vigente no cambió.')).toBeInTheDocument();expect(versionado).toHaveBeenLastCalledWith('/modular/sincronizar','POST',{revision:null,huella:'a'.repeat(64),codigo:'libre',correo:false,telefono:false})})
 it('rechaza una revisión distinta antes de ofrecer confirmación',async()=>{render(<SincronizarIdentidad revision="6"/>);fireEvent.click(screen.getByRole('button',{name:'Sincronizar datos desde la aplicación'}));expect(await screen.findByRole('alert')).toHaveTextContent('El perfil cambió');expect(screen.queryByRole('button',{name:'Confirmar sincronización'})).not.toBeInTheDocument();expect(versionado).toHaveBeenCalledTimes(1)})
 it('no escribe durante edición sin guardar y exige nueva consulta tras conflicto',async()=>{const {rerender}=render(<SincronizarIdentidad revision="7" disabled/>);expect(screen.getByRole('button',{name:'Sincronizar datos desde la aplicación'})).toBeDisabled();rerender(<SincronizarIdentidad revision="7"/>);const b=await abrir();versionado.mockRejectedValueOnce(Error('Revisión desactualizada'));fireEvent.click(b);expect(await screen.findByRole('alert')).toHaveTextContent('Consultá nuevamente');expect(screen.queryByRole('button',{name:'Confirmar sincronización'})).not.toBeInTheDocument()})
})

describe('WEB-09A.1 diálogo de sincronización', () => {
  it('muestra el diálogo y distingue los datos dinámicos del borrador', async () => {
    render(<SincronizarIdentidad revision="7" />)
    await abrir()
    expect(screen.getByRole('dialog', { name: 'Sincronizar datos de la organización' })).toBeInTheDocument()
    expect(screen.getByText(/Las oportunidades de voluntariado, las categorías/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sincronización' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(versionado).toHaveBeenCalledTimes(1)
  })

  it('indica datos faltantes sin exigir que se completen', async () => {
    const respuesta = previa()
    respuesta.datos = { nombre: 'Organización real', descripcion: null, logo: false, portada: false }
    versionado.mockReset().mockResolvedValueOnce(respuesta)
    render(<SincronizarIdentidad revision="7" />)
    await abrir()
    expect(screen.getByRole('heading', { name: 'Organización real' })).toBeInTheDocument()
    expect(screen.queryByText('Nombre', { exact: true })).not.toBeInTheDocument()
    expect(screen.getAllByText('No disponible')).toHaveLength(3)
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmar sincronización' })).toBeEnabled()
  })

  it('permite cerrar con Escape sin escribir', async () => {
    render(<SincronizarIdentidad revision="7" />)
    await abrir()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(versionado).toHaveBeenCalledTimes(1)
  })
})

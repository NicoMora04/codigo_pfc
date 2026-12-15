import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, cleanup, within, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom'
import PerfilOrganizacionPage from '../../src/pages/PerfilOrganizacionPage.jsx'
import HomePage from '../../src/pages/HomePage.jsx'
import { obtenerPerfilOrganizacion, listarOrganizaciones, listarTiposActividad } from '../../src/services/publicPortalService.js'

vi.mock('../../src/services/publicOpportunityService.js', () => ({ listarDestacadas: vi.fn().mockResolvedValue([]) }))
vi.mock('../../src/config/env.js', () => ({ API_URL: 'http://localhost/api', BACKEND_URL: 'http://localhost' }))
vi.mock('../../src/services/publicPortalService.js', () => ({
  obtenerPerfilOrganizacion: vi.fn(), listarOrganizaciones: vi.fn(), listarTiposActividad: vi.fn(),
}))
vi.mock('../../src/services/authService.js', () => ({ registrarVoluntario: vi.fn() }))

const start = Date.parse('2026-12-08T12:00:00Z')
const iso = delta => new Date(start + delta).toISOString()
const op = (titulo, changes = {}) => ({ id_oportunidad: titulo, titulo, estado: 'PUBLICADA', fecha_inicio: iso(-1000), fecha_fin: iso(600000), cupos_disponibles: 2, ...changes })
const profile = (oportunidades = [], codigo = 'clasica', nombre = 'Organizacion A') => ({ nombre_visible: nombre, plantilla: { codigo }, oportunidades })
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => { resolve=a; reject=b }); return {promise,resolve,reject} }
let visibility
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(start)
  visibility = 'visible'
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility)
  obtenerPerfilOrganizacion.mockReset(); obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Original')]))
  listarOrganizaciones.mockReset(); listarOrganizaciones.mockResolvedValue([])
  listarTiposActividad.mockReset(); listarTiposActividad.mockResolvedValue([])
})
afterEach(() => { cleanup(); vi.useRealTimers() })
async function flush() { await act(async () => {}) }
async function tick(ms) { await act(async () => { await vi.advanceTimersByTimeAsync(ms) }) }
async function mount() {
  const result = render(<MemoryRouter initialEntries={['/perfil/a']}><Link to="/perfil/b">Cambiar perfil</Link><Link to="/">Inicio prueba</Link><Routes><Route path="/perfil/:slug" element={<PerfilOrganizacionPage/>}/><Route path="/" element={<HomePage/>}/></Routes></MemoryRouter>)
  await flush(); return result
}
const visibleEvent = async () => { await act(async () => { document.dispatchEvent(new Event('visibilitychange')) }) }

describe('F3.C.17: perfiles públicos y sincronización', () => {
  it.each(['clasica','comunidad'])('PW01: %s muestra vigentes y etiquetas reales, excluye no disponibles', async codigo => {
    obtenerPerfilOrganizacion.mockResolvedValue(profile([
      op('En actividad', {cupos_disponibles:0}), op('Futura', {fecha_inicio:iso(100000)}),
      op('Vencida', {fecha_fin:iso(0)}), op('Cerrada', {estado:'CERRADA'}),
      op('Cancelada', {estado:'CANCELADA'}), op('Finalizada', {estado:'FINALIZADA'}),
      op('Borrador', {estado:'BORRADOR'}), op('Eliminada', {eliminado_en:iso(-1000)}),
    ], codigo))
    await mount()
    const card = screen.getByText('En actividad').closest('article')
    expect(within(card).getByText('En curso')).toBeInTheDocument()
    expect(within(card).getByText('Sin cupos')).toBeInTheDocument()
    expect(within(screen.getByText('Futura').closest('article')).queryByText('En curso')).toBeNull()
    for (const title of ['Vencida','Cerrada','Cancelada','Finalizada','Borrador','Eliminada']) expect(screen.queryByText(title)).toBeNull()
  })
  it('PW02: consulta a los 60 segundos, no antes', async () => {
    await mount(); obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Actualizada')]))
    await tick(59999); expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(1)
    await tick(1); expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(2)
    expect(screen.getByText('Actualizada')).toBeInTheDocument(); expect(screen.queryByText('Original')).toBeNull()
  })
  it.each(['clasica','comunidad'])('PW03: %s actualiza reloj a los 15 segundos sin red', async codigo => {
    obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Comienza', {fecha_inicio:iso(15000)}),op('Termina',{fecha_fin:iso(15000)})],codigo))
    await mount(); expect(within(screen.getByText('Comienza').closest('article')).queryByText('En curso')).toBeNull()
    expect(screen.getByText('Termina')).toBeInTheDocument()
    await tick(14999); expect(screen.getByText('Termina')).toBeInTheDocument()
    await tick(1); expect(screen.queryByText('Termina')).toBeNull()
    expect(within(screen.getByText('Comienza').closest('article')).getByText('En curso')).toBeInTheDocument()
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(1)
  })
  it('PW04: conserva datos confirmados durante fallo de red y recupera después', async () => {
    await mount(); obtenerPerfilOrganizacion.mockRejectedValueOnce(new Error('network'))
    await tick(60000); expect(screen.getByText('Original')).toBeInTheDocument()
    obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Recuperada')]))
    await tick(60000); expect(screen.getByText('Recuperada')).toBeInTheDocument()
  })
  it('PW05: conserva datos ante respuesta de oportunidades inválida', async () => {
    await mount(); obtenerPerfilOrganizacion.mockResolvedValue({nombre_visible:'Invalida', oportunidades:{}})
    await tick(60000); expect(screen.getByText('Original')).toBeInTheDocument(); expect(screen.queryByText('Invalida')).toBeNull()
  })
  it.each([403,404,410])('PW06: retira datos públicos ante HTTP %s', async status => {
    await mount(); obtenerPerfilOrganizacion.mockRejectedValue(Object.assign(new Error('Perfil retirado'),{status}))
    await tick(60000); expect(screen.queryByText('Original')).toBeNull(); expect(screen.getByText('Perfil retirado')).toBeInTheDocument()
  })
  it('PW07: evita solapamientos de intervalo, visibilidad y reconexión', async () => {
    await mount(); const d=deferred(); obtenerPerfilOrganizacion.mockReturnValueOnce(d.promise)
    await tick(60000); await visibleEvent(); await act(async()=>{window.dispatchEvent(new Event('online'))}); await tick(60000)
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(2)
    await act(async()=>{d.resolve(profile([op('Nueva')]))}); expect(screen.getByText('Nueva')).toBeInTheDocument()
    await tick(60000); expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(3)
  })
  it('PW08: no aplica respuesta de otro slug y aborta consulta anterior', async () => {
    const d=deferred(); obtenerPerfilOrganizacion.mockReturnValueOnce(d.promise)
    await mount(); const signal=obtenerPerfilOrganizacion.mock.calls[0][1].signal
    obtenerPerfilOrganizacion.mockResolvedValue(profile([op('De B')],'comunidad','Organizacion B'))
    fireEvent.click(screen.getByText('Cambiar perfil')); await flush()
    expect(signal.aborted).toBe(true); expect(obtenerPerfilOrganizacion.mock.calls[1][0]).toBe('b')
    await act(async()=>{d.resolve(profile([op('Antigua')]))}); expect(screen.queryByText('Antigua')).toBeNull(); expect(screen.getByText('De B')).toBeInTheDocument()
  })
  it('PW09: pausa reloj y consultas periódicas mientras está oculta; actualiza al volver', async () => {
    obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Termina',{fecha_fin:iso(15000)})]))
    await mount(); visibility='hidden'; await visibleEvent(); await tick(60000)
    await act(async()=>{window.dispatchEvent(new Event('online'))})
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(1); expect(screen.getByText('Termina')).toBeInTheDocument()
    visibility='visible'; await visibleEvent(); expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(2); expect(screen.queryByText('Termina')).toBeNull()
  })
  it('PW10: reconexión visible actualiza sin esperar intervalo', async () => {
    await mount(); obtenerPerfilOrganizacion.mockResolvedValue(profile([op('Reconectada')]))
    await act(async()=>{window.dispatchEvent(new Event('online'))})
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(2); expect(screen.getByText('Reconectada')).toBeInTheDocument()
  })
  it('PW11: desmontaje aborta y limpia intervalos y listeners', async () => {
    const d=deferred(); obtenerPerfilOrganizacion.mockReturnValueOnce(d.promise)
    const result=await mount(); const signal=obtenerPerfilOrganizacion.mock.calls[0][1].signal
    result.unmount(); expect(signal.aborted).toBe(true)
    await tick(120000); await visibleEvent(); await act(async()=>{window.dispatchEvent(new Event('online')); d.resolve(profile([op('Tardia')]))})
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(1)
  })
  it('PW12: al regresar a Inicio no se consulta el perfil periódicamente', async () => {
    await mount(); fireEvent.click(screen.getByText('Inicio prueba')); await flush()
    expect(listarOrganizaciones).toHaveBeenCalledTimes(1); expect(listarTiposActividad).toHaveBeenCalledTimes(1)
    await tick(120000); await visibleEvent(); await act(async()=>{window.dispatchEvent(new Event('online'))})
    expect(obtenerPerfilOrganizacion).toHaveBeenCalledTimes(1); expect(listarOrganizaciones).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Original')).toBeNull()
  })
})


describe('MF-01: presentación web de cupos ilimitados', () => {
  it.each(['clasica','comunidad'])('la plantilla %s distingue capacidad ilimitada de cupo completo', async codigo => {
    obtenerPerfilOrganizacion.mockResolvedValue(profile([
      op('Ilimitada', {cupo_total:null,cupo_ilimitado:true,cupos_disponibles:null}),
      op('Completa', {cupo_total:10,cupo_ilimitado:false,cupos_disponibles:0}),
      op('Ilimitada cerrada', {estado:'CERRADA',cupo_total:null,cupo_ilimitado:true,cupos_disponibles:null}),
    ], codigo))
    await mount()
    const tarjeta = screen.getByText('Ilimitada').closest('article')
    expect(within(tarjeta).getByText('Cupos ilimitados')).toBeInTheDocument()
    expect(within(tarjeta).queryByText('Sin cupos')).toBeNull()
    expect(within(screen.getByText('Completa').closest('article')).getByText('Sin cupos')).toBeInTheDocument()
    expect(screen.queryByText('Ilimitada cerrada')).toBeNull()
  })
})

it.each(['clasica','comunidad'])('perfil %s presenta dirección exacta y oculta referencia aproximada',async codigo=>{
  const location={direccion:'Calle 123',localidad:'Santa Fe',provincia:'Santa Fe',es_aproximada:false};
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([],codigo),ubicacion_institucional:location});
  await mount(); expect(screen.getByText(/Calle 123, Santa Fe/)).toBeInTheDocument();
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([],codigo),ubicacion_institucional:{...location,es_aproximada:true}});
  await tick(60000); expect(screen.queryByText(/Calle 123/)).not.toBeInTheDocument();
});

it('el perfil público ofrece un enlace específico para compartir',async()=>{
  await mount()
  const trigger = screen.getByRole('button', { name: 'Compartir organización' })
  expect(screen.getByRole('link', { name: 'Volver al directorio' }))
    .toHaveAttribute('href', '/organizaciones')
  fireEvent.click(trigger)
  expect(screen.getByRole('button', { name: 'Compartir enlace' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copiar enlace' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Abrir enlace' })).not.toBeInTheDocument()
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

  try {
    fireEvent.click(trigger)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))
    })
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/organizaciones/a`)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor)
    else delete navigator.clipboard
  }
})

it('BI-W03 perfil público modular usa el documento publicado y conserva actualización', async () => {
  const { crearDocumento, nuevoBloque } = await import('../../src/components/perfiles/modular/modelo.js')
  const d = crearDocumento('libre', {nombre_visible:'MF47 público',descripcion_publica:null})
  const bloque = nuevoBloque('TEXTO',0); bloque.contenido.texto='Texto de la versión publicada';d.bloques=[bloque]
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([],'libre','MF47 público'),documento_modular:d})
  await mount(); expect(screen.getByText('Texto de la versión publicada')).toBeInTheDocument()
  const nuevo=structuredClone(d);nuevo.bloques[0].contenido.texto='Nueva versión modular'
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([],'libre','MF47 público'),documento_modular:nuevo})
  await tick(60000);expect(screen.getByText('Nueva versión modular')).toBeInTheDocument();expect(screen.queryByText('Texto de la versión publicada')).toBeNull()
})

it('C2-W18 actualiza las tarjetas modulares sin cambiar la publicación', async () => {
  const { crearDocumento, nuevoBloque } = await import('../../src/components/perfiles/modular/modelo.js')
  const d=crearDocumento('libre',{nombre_visible:'MF47 público',descripcion_publica:null});d.bloques=[nuevoBloque('OPORTUNIDADES',0)]
  const id='11111111-1111-4111-8111-111111111111',otro='22222222-2222-4222-8222-222222222222'
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([op('Primera actividad',{id_oportunidad:id})],'libre'),documento_modular:d})
  await mount();expect(screen.getByRole('link',{name:'Ver oportunidad: Primera actividad'})).toHaveAttribute('href',`/oportunidades/${id}`)
  obtenerPerfilOrganizacion.mockResolvedValue({...profile([op('Primera actividad',{id_oportunidad:id,cupos_disponibles:0}),op('Nueva actividad',{id_oportunidad:otro,cupo_ilimitado:true})],'libre'),documento_modular:d})
  await tick(60000);expect(screen.queryByRole('link',{name:'Ver oportunidad: Primera actividad'})).not.toBeInTheDocument();expect(screen.getByRole('link',{name:'Ver oportunidad: Nueva actividad'})).toHaveAttribute('href',`/oportunidades/${otro}`)
})


it.each(['clasica', 'comunidad'])('el perfil %s no muestra la etiqueta de verificación', async codigo => {
  obtenerPerfilOrganizacion.mockResolvedValue(profile([], codigo))
  await mount()
  expect(screen.getByRole('heading', { name: 'Organizacion A' })).toBeInTheDocument()
  expect(screen.queryByText('Organización verificada')).not.toBeInTheDocument()
})

it('la portada modular no muestra la etiqueta de verificación', async () => {
  const { crearDocumento, nuevoBloque } = await import('../../src/components/perfiles/modular/modelo.js')
  const documento = crearDocumento('libre', { nombre_visible: 'Perfil modular' })
  const portada = nuevoBloque('PORTADA', 0)
  portada.contenido.titulo = 'Perfil modular'
  documento.bloques = [portada]
  obtenerPerfilOrganizacion.mockResolvedValue({
    ...profile([], 'libre', 'Perfil modular'),
    documento_modular: documento,
  })
  await mount()
  expect(screen.getByRole('heading', { name: 'Perfil modular' })).toBeInTheDocument()
  expect(screen.queryByText('Organización verificada')).not.toBeInTheDocument()
})

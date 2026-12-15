import { afterEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PublicShare from '../../src/components/ui/PublicShare.jsx'
const originals = new Map()
function stub(name, value) {
  if (!originals.has(name)) originals.set(name, Object.getOwnPropertyDescriptor(navigator, name))
  Object.defineProperty(navigator, name, { configurable: true, value })
}
afterEach(()=>{ for(const [name, descriptor] of originals) { if(descriptor) Object.defineProperty(navigator,name,descriptor); else delete navigator[name] } originals.clear() })
it('sin Web Share ofrece un hipervínculo real y permite copiar la URL pública',async()=>{
  stub('share',undefined)
  const writeText=vi.fn().mockResolvedValue(undefined); stub('clipboard',{writeText})
  render(<PublicShare kind="organizacion" identifier="asociacion" title="Cruz azul" label="Compartir organización"/>)
  fireEvent.click(screen.getByRole('button',{name:'Compartir organización'}))
  const url=`${window.location.origin}/organizaciones/asociacion`
  const link=screen.getByRole('link',{name:url}); expect(link).toHaveAttribute('href',url); expect(link).toHaveAttribute('target','_blank')
  fireEvent.click(screen.getByRole('button',{name:'Copiar enlace'})); expect(await screen.findByRole('status')).toHaveTextContent('Enlace copiado'); expect(writeText).toHaveBeenCalledWith(url)
})
it('usa Web Share con URL independiente y conserva enlace al cancelar',async()=>{
  const share=vi.fn().mockRejectedValue(Object.assign(new Error('cancelled'),{name:'AbortError'}));stub('share',share);stub('canShare',()=>true)
  render(<PublicShare kind="oportunidad" identifier="a" title="Actividad" label="Compartir oportunidad"/>)
  fireEvent.click(screen.getByRole('button',{name:'Compartir oportunidad'}))
  const url=`${window.location.origin}/oportunidades/a`
  expect(share).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Compartir enlace'}));await waitFor(()=>expect(screen.getByRole('button',{name:'Compartir enlace'})).toBeEnabled());expect(share).toHaveBeenCalledWith({title:'Actividad',url});expect(screen.getByRole('link',{name:url})).toBeInTheDocument();expect(screen.queryByRole('status')).not.toBeInTheDocument()
})
it('si copiar falla sigue disponible el enlace y permite cerrar el panel',async()=>{
  stub('share',undefined);stub('clipboard',{writeText:vi.fn().mockRejectedValue(new Error('denied'))})
  render(<PublicShare kind="oportunidad" identifier="a" title="Actividad" label="Compartir oportunidad"/>)
  fireEvent.click(screen.getByRole('button',{name:'Compartir oportunidad'}));fireEvent.click(screen.getByRole('button',{name:'Copiar enlace'}));expect(await screen.findByRole('status')).toHaveTextContent('Podés abrir el enlace');expect(screen.getByRole('link',{name:'Abrir enlace'})).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Cerrar'}));expect(screen.queryByRole('link',{name:'Abrir enlace'})).not.toBeInTheDocument()
})

it('si el menú nativo falla informa y conserva las alternativas',async()=>{
  stub('share',vi.fn().mockRejectedValue(new Error('denied')));stub('canShare',()=>true)
  render(<PublicShare kind="oportunidad" identifier="a" title="Actividad" label="Compartir oportunidad"/>)
  fireEvent.click(screen.getByRole('button',{name:'Compartir oportunidad'}));fireEvent.click(screen.getByRole('button',{name:'Compartir enlace'}));expect(await screen.findByRole('status')).toHaveTextContent('No se pudo abrir');expect(screen.getByRole('link',{name:'Abrir enlace'})).toHaveAttribute('href',`${window.location.origin}/oportunidades/a`)
})


it('el menú compacto copia, se cierra y no ofrece Abrir enlace', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  stub('clipboard', { writeText })
  render(<PublicShare kind="oportunidad" identifier="a" title="Actividad"
    label="Compartir oportunidad" compact />)

  const trigger = screen.getByRole('button', { name: 'Compartir oportunidad' })
  fireEvent.click(trigger)
  expect(screen.queryByRole('link', { name: 'Abrir enlace' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Enlace copiado')
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/oportunidades/a`)
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).toHaveFocus()
})

it('el menú compacto permite copiar manualmente si falla el portapapeles', async () => {
  stub('clipboard', { writeText: vi.fn().mockRejectedValue(new Error('denied')) })
  render(<PublicShare kind="oportunidad" identifier="a" title="Actividad"
    label="Compartir oportunidad" compact />)

  fireEvent.click(screen.getByRole('button', { name: 'Compartir oportunidad' }))
  fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

  expect(await screen.findByRole('textbox', { name: 'Enlace para copiar manualmente' }))
    .toHaveValue(`${window.location.origin}/oportunidades/a`)
  expect(screen.queryByRole('link', { name: 'Abrir enlace' })).not.toBeInTheDocument()
})

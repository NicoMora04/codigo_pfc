import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import VideoStudio from '../../src/components/perfiles/studio/VideoStudio.jsx'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import { crearDocumento, nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'

const id = '11111111-1111-4111-8111-111111111111'
const doc = () => crearDocumento('libre', { nombre_visible: 'Prueba', descripcion_publica: null })
function documentoVideo() {
  const d = doc()
  d.imagenes.push({ id_recurso: id, tipo: 'VIDEO', orden: 0, visible: true, texto_alternativo: 'Video guardado' })
  const b = nuevoBloque('VIDEO', 0)
  d.bloques.push(b)
  return { d, b }
}
const modal = () => screen.getByRole('dialog', { name: 'Editar video' })

describe('WEB-10 — video contextual y ancho de página', () => {
  it('la biblioteca muestra videos, no fotografías, y permite elegir un MP4 o un enlace válido', () => {
    const { d, b } = documentoVideo()
    d.imagenes.push({ id_recurso: 'foto', tipo: 'GALERIA', texto_alternativo: 'Una foto', visible: true, orden: 1 })
    const elegir = vi.fn(), subir = vi.fn()
    render(<VideoStudio bloque={b} documento={d} resolverImagen={x => `blob:${x}`} elegir={elegir} subir={subir} quitar={vi.fn()} cerrar={vi.fn()} />)
    expect(within(modal()).queryByRole('button', { name: 'Una foto' })).toBeNull()
    fireEvent.click(within(modal()).getByRole('button', { name: 'Video guardado' }))
    expect(elegir).toHaveBeenCalledWith(id)
    fireEvent.click(within(modal()).getByRole('button', { name: 'YouTube o Vimeo' }))
    const entrada = within(modal()).getByRole('textbox', { name: 'Enlace de YouTube o Vimeo' })
    fireEvent.change(entrada, { target: { value: 'https://example.org/video' } })
    expect(within(modal()).getByRole('button', { name: 'Aplicar enlace' })).toBeDisabled()
    fireEvent.change(entrada, { target: { value: 'https://vimeo.com/123' } })
    fireEvent.click(within(modal()).getByRole('button', { name: 'Aplicar enlace' }))
    expect(elegir).toHaveBeenLastCalledWith(null, 'https://vimeo.com/123')
    const archivo = new File(['video'], 'prueba.mp4', { type: 'video/mp4' })
    fireEvent.change(modal().querySelector('input[type=file]'), { target: { files: [archivo] } })
    expect(subir).toHaveBeenCalledWith(archivo)
  })

  it.each(['Básica', 'Avanzada'])('elige un archivo guardado en %s sin perder los controles del reproductor', modo => {
    const { d } = documentoVideo()
    render(<MemoryRouter><ConstructorStudio documento={d} demo resolverImagen={x => `blob:${x}`} /></MemoryRouter>)
    if (modo === 'Avanzada') fireEvent.click(screen.getByRole('button', { name: modo }))
    const lienzo = screen.getByRole('region', { name: 'Lienzo del perfil' })
    fireEvent.click(within(lienzo).getByRole('button', { name: 'Editar video' }))
    fireEvent.click(within(modal()).getByRole('button', { name: 'Video guardado' }))
    expect(lienzo.querySelector('video')).toHaveAttribute('controls')
    expect(lienzo.querySelector('video')).toHaveAttribute('src', `blob:${id}`)
    fireEvent.click(within(lienzo).getByRole('button', { name: 'Editar video' }))
    fireEvent.click(within(modal()).getByRole('button', { name: 'Quitar video' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Quitar video' })).getByRole('button', { name: 'Confirmar' }))
    expect(lienzo.querySelector('video')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(lienzo.querySelector('video')).toHaveAttribute('src', `blob:${id}`)
  })

  it('interpreta el ancho experimental guardado como amplio y respeta el ancho local en vista previa y público', () => {
    const d = doc()
    const b = nuevoBloque('TEXTO', 0)
    b.estilo.ancho = 'estrecho'
    d.bloques.push(b)
    d.tema.ancho = 'completo'
    const { container, rerender } = render(<MemoryRouter><RenderizadorModular documento={d} modo="preview" /></MemoryRouter>)
    const verificar = () => {
      expect(container.querySelector('.mp-root').style.getPropertyValue('--mp-width')).toBe('1280px')
      expect(container.querySelector('.mp-block').style.getPropertyValue('--mp-width')).toBe('760px')
    }
    verificar()
    rerender(<MemoryRouter><RenderizadorModular documento={d} /></MemoryRouter>)
    verificar()
  })
})

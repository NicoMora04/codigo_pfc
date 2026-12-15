import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import { crearDocumento, nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
import { guardarBorradorModular } from '../../src/services/perfilVersionadoWebService.js'
vi.mock('../../src/services/perfilVersionadoWebService.js', () => ({
  guardarBorradorModular: vi.fn(), versionado: vi.fn(), subirRecursoVersionado: vi.fn(), subirVideoVersionado: vi.fn(), obtenerBlobPrivado: vi.fn(),
}))
const doc = () => crearDocumento('libre', { nombre_visible: 'Prueba', descripcion_publica: null })
const persistencia = { habilitado: true, revision: '1', estado: 'BORRADOR' }
const montar = (d, props = {}) => render(<MemoryRouter><ConstructorStudio documento={d} {...props} /></MemoryRouter>)
const lienzo = () => screen.getByRole('region', { name: 'Lienzo del perfil' })
const elemento = titulo => ({ titulo, texto: '', enlace: '', imagen: null })

describe('WEB-10B: errores contextuales en Studio', () => {
  it.each(['Básica', 'Avanzada'])('vuelve a la tarjeta exacta desde otra sección en %s', async modo => {
    guardarBorradorModular.mockReset()
    const d = doc(), b = nuevoBloque('PROYECTOS', 0), otro = nuevoBloque('TEXTO', 1)
    b.contenido.items.push(elemento('Primera tarjeta'), elemento('Segunda tarjeta'))
    d.bloques.push(b, otro)
    guardarBorradorModular.mockRejectedValue(Object.assign(Error('URL inválida'), { status: 400, contexto: { bloque: b.id, panel: 'contenido', campo: 'contenido.items.1.enlace' } }))
    montar(d, { persistencia })
    if (modo === 'Avanzada') fireEvent.click(screen.getByRole('button', { name: modo }))
    const inspector = () => screen.getByRole('complementary', { name: modo === 'Avanzada' ? 'Propiedades del bloque' : 'Edición contextual' })
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Editar tarjeta 2' }))
    fireEvent.change(within(inspector()).getByRole('textbox', { name: 'Enlace HTTPS' }), { target: { value: 'sin-url' } })
    fireEvent.click(document.getElementById(`mp-${otro.id}`))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar', exact: true }))
    await waitFor(() => expect(inspector()).toHaveTextContent('Revisá este contenido'))
    expect(document.getElementById(`mp-${b.id}`)).toHaveAttribute('data-error-bloque', 'true')
    expect(document.getElementById(`mp-${b.id}`)).toHaveClass('mp-selected')
    expect(within(inspector()).getByRole('combobox', { name: 'Elegí qué editar' })).toHaveValue('1')
    const entrada = within(inspector()).getByRole('textbox', { name: 'Enlace HTTPS' })
    expect(entrada).toHaveValue('sin-url')
    await waitFor(() => expect(entrada).toHaveFocus())
    fireEvent.change(entrada, { target: { value: 'https://example.org' } })
    expect(document.getElementById(`mp-${b.id}`)).not.toHaveAttribute('data-error-bloque')
    expect(inspector()).not.toHaveTextContent('Revisá este contenido')
  })
  it('abre el panel del video ante un archivo incompatible, sin cambiar el contenido', async () => {
    const d = doc(), b = nuevoBloque('VIDEO', 0); d.bloques.push(b)
    montar(d, { demo: true })
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Editar video' }))
    const archivo = new File(['contenido'], 'prueba.txt', { type: 'text/plain' })
    fireEvent.change(screen.getByRole('dialog', { name: 'Editar video' }).querySelector('input[type=file]'), { target: { files: [archivo] } })
    const panel = await screen.findByRole('complementary', { name: 'Edición contextual' })
    expect(panel).toHaveTextContent('Elegí un MP4 de hasta 25 MB')
    expect(within(panel).getByRole('button', { name: 'Abrir editor de video' })).toBeInTheDocument()
    expect(lienzo().querySelector('video')).toBeNull()
  })
  it('no asigna un error de revisión a una sección arbitraria', async () => {
    guardarBorradorModular.mockReset().mockRejectedValue(Object.assign(Error('Conflicto'), { status: 409 }))
    const d = doc(); d.bloques.push(nuevoBloque('TEXTO', 0))
    montar(d, { persistencia })
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Duplicar bloque' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar', exact: true }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Conflicto'))
    expect(lienzo().querySelector('[data-error-bloque]')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ir al problema' })).toBeNull()
  })
})

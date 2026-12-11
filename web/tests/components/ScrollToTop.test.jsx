import React from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Link, useNavigate } from 'react-router-dom'
import ScrollToTop from '../../src/components/ScrollToTop.jsx'

function Navigation() {
  const navigate = useNavigate()
  return <><ScrollToTop />
    <Link to="/organizaciones?id_tipo_actividad=4">Directorio</Link>
    <Link to="/organizaciones?nombre=Cruz">Filtro</Link>
    <Link to="/#registro-voluntario">Registro</Link>
    <Link to="/acceso-organizacion">Acceso</Link>
    <button onClick={() => navigate(-1)}>Atrás</button>
  </>
}
function mount() {
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(<MemoryRouter initialEntries={['/']}><Navigation /></MemoryRouter>)
  return scroll
}
afterEach(() => vi.restoreAllMocks())
it('navegar a directorio y acceso institucional comienza arriba', () => {
  const scroll = mount()
  expect(scroll).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
  scroll.mockClear()
  fireEvent.click(screen.getByRole('link', { name: 'Directorio' }))
  expect(scroll).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
  fireEvent.click(screen.getByRole('link', { name: 'Acceso' }))
  expect(scroll).toHaveBeenCalledTimes(2)
})
it('los cambios de filtros en la misma página no reinician el desplazamiento', () => {
  const scroll = mount()
  fireEvent.click(screen.getByRole('link', { name: 'Directorio' }))
  scroll.mockClear()
  fireEvent.click(screen.getByRole('link', { name: 'Filtro' }))
  expect(scroll).not.toHaveBeenCalled()
})
it('respeta anclas y restaura la entrada anterior del historial', () => {
  const scroll = mount()
  fireEvent.click(screen.getByRole('link', { name: 'Directorio' }))
  scroll.mockClear()
  fireEvent.click(screen.getByRole('link', { name: 'Registro' }))
  expect(scroll).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Atrás' }))
  expect(scroll).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
})

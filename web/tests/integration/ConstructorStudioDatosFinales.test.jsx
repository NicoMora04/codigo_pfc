import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import { crearDocumento } from '../../src/components/perfiles/modular/modelo.js'
import { fuentes, estiloTexto } from '../../src/components/perfiles/modular/textoFormato.jsx'
import { oportunidadesPropiasPerfil } from '../../src/utils/oportunidadesPropiasPerfil.js'

const actividad = {
  id_oportunidad: '11111111-1111-4111-8111-111111111111',
  titulo: 'Actividad vigente', estado: 'PUBLICADA', tipo_actividad: 'Animales',
  fecha_inicio: '2026-01-01T00:00:00Z', fecha_fin: '2099-01-01T00:00:00Z',
  cupos_disponibles: 2,
}
const doc = () => crearDocumento('comunidad', { nombre_visible: 'Fundación', descripcion_publica: 'Descripción' })

describe('Datos institucionales compartidos y tipografías ampliadas', () => {
  it('proyecta solo oportunidades públicas vigentes, sin datos privados', () => {
    const lista = oportunidadesPropiasPerfil([
      { ...actividad, direccion: 'Privada', latitud: 1 },
      { ...actividad, estado: 'BORRADOR' }, { ...actividad, eliminado_en: '2026-01-01' },
      { ...actividad, fecha_fin: '2025-01-01' },
    ], Date.parse('2026-12-15'))
    expect(lista).toHaveLength(1)
    expect(lista[0]).not.toHaveProperty('direccion')
    expect(lista[0]).not.toHaveProperty('latitud')
  })

  it.each(['edicion', 'preview', 'publico'])('muestra etiquetas con iconos en %s', modo => {
    const { container } = render(<MemoryRouter><RenderizadorModular documento={doc()} modo={modo} datos={{ tiposActividad: [{ id_tipo_actividad: 1, nombre: 'Animales' }] }} /></MemoryRouter>)
    const etiquetas = screen.getByRole('group', { name: 'Tipos de actividad de la organización' })
    expect(within(etiquetas).getByText('Animales')).toBeVisible()
    expect(etiquetas.querySelector('svg')).not.toBeNull()
    expect(container.querySelector('.mp-hero-content')).toContainElement(etiquetas)
  })

  it('muestra el carrusel configurado y tarjetas reales', () => {
    const d = doc()
    d.bloques.find(b => b.tipo === 'OPORTUNIDADES').estilo.distribucion = 'carrusel'
    const { container } = render(<MemoryRouter><RenderizadorModular documento={d} datos={{ oportunidades: [actividad] }} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: actividad.titulo })).toBeVisible()
    expect(container.querySelector('.mp-opportunities.mp-carousel-track')).not.toBeNull()
  })

  it('reconoce las nuevas familias y asigna respaldo serif cuando corresponde', () => {
    for (const fuente of ['Lato', 'Montserrat', 'Poppins', 'Merriweather', 'Playfair Display', 'Roboto']) {
      expect(fuentes).toContain(fuente)
      expect(estiloTexto({ fuente }).fontFamily).toContain(fuente)
    }
    expect(estiloTexto({ fuente: 'Merriweather' }).fontFamily).toMatch(/, serif$/)
  })
})

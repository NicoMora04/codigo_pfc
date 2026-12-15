import { describe, it, expect, vi } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import { catalogo, crearDocumento, nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
import { operarTarjeta } from '../../src/components/perfiles/studio/coleccionesBasicas.js'

vi.mock('../../src/config/env.js', () => ({ API_URL: '/api', BACKEND_URL: '' }))
const doc = () => crearDocumento('comunidad', { nombre_visible: 'Fundación de prueba', descripcion_publica: 'Descripción inicial' })
const mount = d => render(<MemoryRouter><ConstructorStudio documento={d} demo /></MemoryRouter>)
const activar = () => fireEvent.click(screen.getByRole('button', { name: 'Básica', exact: true }))
const lienzo = () => screen.getByRole('region', { name: 'Lienzo del perfil' })
const inspector = () => screen.getByRole('complementary', { name: 'Edición contextual' })

describe('WEB-09C — modo básico definitivo', () => {
  it('inicia en Básica, ofrece solo dos modos y no abre propiedades inicialmente', () => {
    const { container } = mount(doc())
    expect(screen.queryByRole('button', { name: 'Edición guiada' })).not.toBeInTheDocument()
    expect(within(screen.getByLabelText('Modo de edición')).getAllByRole('button')).toHaveLength(2)
    expect(container.querySelector('.gv-studio')).toHaveAttribute('data-ux', 'basico')
    expect(screen.queryByRole('complementary', { name: 'Edición contextual' })).not.toBeInTheDocument()
    expect(lienzo().querySelectorAll('.mp-block')).toHaveLength(doc().bloques.length)
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada', exact: true }))
    expect(container.querySelector('.gv-studio')).toHaveAttribute('data-ux', 'avanzado')
    expect(screen.getByRole('complementary', { name: 'Propiedades del bloque' })).toBeInTheDocument()
  })

  it('edita el título directamente y conserva el mismo contenido al cambiar de modo y previsualizar', () => {
    const d = doc()
    d.bloques[0].estilo.textos = { 'contenido.titulo': { base: { peso: 700 } } }
    mount(d)
    activar()
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Editar título: Fundación de prueba' }))
    const campo = within(lienzo()).getByRole('textbox', { name: 'Editar título' })
    fireEvent.change(campo, { target: { value: 'Fundación actualizada' } })
    fireEvent.blur(campo)
    expect(within(lienzo()).getByText('Fundación actualizada')).toHaveStyle({ fontWeight: '700' })
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }))
    expect(within(lienzo()).getByRole('heading', { name: 'Fundación actualizada' })).toBeInTheDocument()
    expect(lienzo().querySelector('.mp-basic-text')).toBeNull()
    expect(lienzo().querySelector('.mp-edit-label')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Volver a edición' }))
    expect(within(lienzo()).getByRole('button', { name: 'Editar título: Fundación actualizada' })).toBeInTheDocument()
    expect(d.identidad.nombre_visible).toBe('Fundación de prueba')
  })

  it('ofrece los 27 tipos agregables y mantiene los espacios existentes en el documento', () => {
    const d = doc()
    d.bloques.push(nuevoBloque('ESPACIO', d.bloques.length))
    mount(d)
    activar()
    const sidebar = screen.getByRole('complementary', { name: 'Biblioteca y estructura' })
    fireEvent.click(within(sidebar).getByRole('button', { name: /Agregar sección/ }))
    const cards = [...sidebar.querySelectorAll('.gvs-block-tile')]
    expect(cards).toHaveLength(Object.keys(catalogo.bloques).length - 1)
    expect(cards.map(x => x.textContent.trim())).not.toContain(catalogo.bloques.ESPACIO.nombre)
    expect(lienzo().querySelector('.mp-type-espacio')).not.toBeNull()
    fireEvent.click(within(sidebar).getByRole('button', { name: catalogo.bloques.VIDEO.nombre, exact: true }))
    expect(lienzo().querySelector('.mp-type-video')).not.toBeNull()
    fireEvent.click(within(inspector()).getByRole('button', { name: 'Elegir video' }))
    const dialogo = screen.getByRole('dialog', { name: 'Editar video' })
    fireEvent.click(within(dialogo).getByRole('button', { name: 'YouTube o Vimeo' }))
    expect(within(dialogo).getByRole('textbox', { name: 'Enlace de YouTube o Vimeo' })).toBeInTheDocument()
  })

  it('agrega, edita y duplica proyectos desde el lienzo; deshacer conserva el historial compartido', () => {
    mount(doc())
    activar()
    fireEvent.click(within(lienzo()).getByRole('button', { name: '+ Agregar proyecto' }))
    const titulo = within(inspector()).getByRole('textbox', { name: 'Título', exact: true })
    fireEvent.change(titulo, { target: { value: 'Huerta barrial' } })
    expect(lienzo().querySelectorAll('.mp-initiative')).toHaveLength(1)
    fireEvent.click(within(inspector()).getByRole('button', { name: 'Duplicar' }))
    expect(lienzo().querySelectorAll('.mp-initiative')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(lienzo().querySelectorAll('.mp-initiative')).toHaveLength(1)
    expect(within(lienzo()).getByText('Huerta barrial')).toBeInTheDocument()
  })

  it('aplica una paleta sin eliminar el estilo local ni el contenido', () => {
    const d = doc()
    d.bloques[1].estilo.color_primario = '#345849'
    mount(d)
    activar()
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Apariencia' }))
    fireEvent.click(within(inspector()).getByRole('button', { name: 'Océano' }))
    expect(lienzo().querySelector('.mp-root').style.getPropertyValue('--mp-primary')).toBe('#214D70')
    expect(lienzo().querySelector('.mp-type-sobre_nosotros').style.getPropertyValue('--mp-primary')).toBe('#345849')
    expect(within(lienzo()).getByText('Fundación de prueba')).toBeInTheDocument()
  })

  it('usa las acciones sobre la sección y conserva el historial al cambiar a Avanzada', () => {
    const d = doc()
    const id = d.bloques[0].id
    mount(d)
    const barra = () => lienzo().querySelector('.mp-selected > .mp-edit-actions')
    expect(screen.queryByRole('button', { name: /Más acciones/ })).not.toBeInTheDocument()
    expect(barra()).not.toBeNull()
    fireEvent.click(within(barra()).getByRole('button', { name: 'Bajar bloque' }))
    expect(lienzo().querySelectorAll('.mp-block')[1].id).toBe(`mp-${id}`)
    fireEvent.click(within(barra()).getByRole('button', { name: 'Subir bloque' }))
    expect(lienzo().querySelector('.mp-block').id).toBe(`mp-${id}`)
    fireEvent.click(within(barra()).getByRole('button', { name: 'Duplicar bloque' }))
    expect(lienzo().querySelectorAll('.mp-type-portada')).toHaveLength(2)
    fireEvent.click(within(barra()).getByRole('button', { name: 'Ocultar bloque' }))
    expect(lienzo().querySelector('.mp-selected')).toHaveClass('mp-hidden')
    fireEvent.click(within(barra()).getByRole('button', { name: 'Mostrar bloque' }))
    fireEvent.click(within(barra()).getByRole('button', { name: 'Eliminar bloque' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Eliminar sección' })).getByRole('button', { name: 'Cancelar' }))
    expect(lienzo().querySelectorAll('.mp-type-portada')).toHaveLength(2)
    fireEvent.click(within(barra()).getByRole('button', { name: 'Eliminar bloque' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Eliminar sección' })).getByRole('button', { name: 'Confirmar' }))
    expect(lienzo().querySelectorAll('.mp-type-portada')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(lienzo().querySelectorAll('.mp-type-portada')).toHaveLength(2)
  })

  it('mantiene el modo elegido al cambiar de plantilla y centra un único selector de modo', () => {
    const { container } = mount(doc())
    const barra = container.querySelector('.gvs-uxbar')
    expect(barra.querySelector('.gvs-ux-design')).toBeInTheDocument()
    expect(barra.querySelectorAll('.gvs-ux-tabs')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar diseño' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Elegir diseño' })).getByRole('button', { name: 'Usar Impacto' }))
    expect(container.querySelector('.gv-studio')).toHaveAttribute('data-ux', 'avanzado')
    fireEvent.click(screen.getByRole('button', { name: 'Básica' }))
    expect(screen.getByRole('button', { name: 'Básica' })).toHaveAttribute('aria-pressed', 'true')
    expect(lienzo().querySelector('.mp-root')).toHaveAttribute('data-plantilla', 'impacto')
  })

  it('reordena y duplica formatos de tarjeta sin perder el formato de otros campos', () => {
    const b = nuevoBloque('PROYECTOS')
    operarTarjeta(b, 'agregar')
    operarTarjeta(b, 'agregar')
    b.contenido.items[0].titulo = 'A'
    b.contenido.items[1].titulo = 'B'
    b.estilo.textos = { titulo: { base: { peso: 700 } }, 'contenido.items.0.titulo': { base: { color: '#164C40' } }, 'contenido.items.1.titulo': { base: { cursiva: true } } }
    expect(operarTarjeta(b, 'bajar', 0)).toBe(1)
    expect(b.contenido.items.map(x => x.titulo)).toEqual(['B', 'A'])
    expect(b.estilo.textos['contenido.items.0.titulo'].base.cursiva).toBe(true)
    expect(operarTarjeta(b, 'duplicar', 1)).toBe(2)
    expect(b.estilo.textos['contenido.items.2.titulo'].base.color).toBe('#164C40')
    operarTarjeta(b, 'eliminar', 1)
    expect(b.contenido.items.map(x => x.titulo)).toEqual(['B', 'A'])
    expect(b.estilo.textos['contenido.items.1.titulo'].base.color).toBe('#164C40')
    expect(b.estilo.textos.titulo.base.peso).toBe(700)
  })
})

describe('WEB-09C.5–C.10 — editor compartido y personalización contextual', () => {
  const avanzada = () => screen.getByRole('complementary', { name: 'Propiedades del bloque' })

  it('edita directamente en Avanzada y selecciona la tipografía del texto exacto', () => {
    mount(doc())
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Editar título: Fundación de prueba' }))
    const texto = within(lienzo()).getByRole('textbox', { name: 'Editar título' })
    fireEvent.change(texto, { target: { value: 'Fundación renovada' } })
    fireEvent.blur(texto)
    expect(within(avanzada()).getByRole('combobox', { name: 'Texto a editar' })).toHaveValue('contenido.titulo')
    fireEvent.change(within(avanzada()).getByRole('combobox', { name: 'Tamaño (px)' }), { target: { value: '37' } })
    fireEvent.click(within(avanzada()).getByRole('button', { name: /^Fuente:/ }))
    fireEvent.click(within(avanzada()).getByRole('button', { name: 'Georgia' }))
    activar()
    expect(within(lienzo()).getByText('Fundación renovada')).toHaveStyle({ fontSize: '37px' })
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }))
    expect(within(lienzo()).getByText('Fundación renovada')).toHaveStyle({ fontSize: '37px' })
  })

  it('activa el cursor táctil en las vistas previas móvil y tablet sin interferir con la edición', () => {
    mount(doc())
    const papel = () => lienzo().querySelector('.gvb-paper')
    for (const dispositivo of ['Móvil', 'Tablet']) {
      fireEvent.click(within(lienzo()).getByRole('button', { name: dispositivo }))
      expect(papel()).toHaveAttribute('data-touch-preview', 'false')
    }
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }))
    expect(papel()).toHaveAttribute('data-viewport', 'tablet')
    expect(papel()).toHaveAttribute('data-touch-preview', 'true')
    expect(within(lienzo()).getByText(/Simulación de tablet/)).toBeVisible()
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Móvil' }))
    expect(papel()).toHaveAttribute('data-touch-preview', 'true')
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Escritorio' }))
    expect(papel()).toHaveAttribute('data-touch-preview', 'false')
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Ajustar' }))
    expect(papel()).toHaveAttribute('data-touch-preview', 'false')
  })

  it('reserva los controles predefinidos de sección para Básica y usa solo la barra de formato en Avanzada', () => {
    mount(doc())
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Diseño de sección' }))
    fireEvent.click(within(inspector()).getByRole('button', { name: 'Tipografía' }))
    expect(within(inspector()).getByText('Estilo de texto de la sección')).toBeVisible()
    expect(within(inspector()).getByText('Tamaño general de títulos')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Editar título: Fundación de prueba' }))
    expect(within(avanzada()).queryByText('Estilo de texto de la sección')).toBeNull()
    expect(within(avanzada()).queryByText('Tamaño general de títulos')).toBeNull()
    expect(within(avanzada()).queryByText('Estilo heredado por los textos que no tienen formato individual.')).toBeNull()
    expect(within(avanzada()).queryByRole('button', { name: 'Automática', exact: true })).toBeNull()
    expect(within(avanzada()).getByRole('button', { name: /^Fuente:/ })).toBeVisible()
    expect(within(avanzada()).getByRole('combobox', { name: 'Aplicar formato a' })).toBeVisible()
    expect(within(avanzada()).getByRole('button', { name: 'Centrar texto' })).toBeVisible()
  })

  it('ofrece cuatro estilos visuales distintos y mantiene el tema en vista previa', () => {
    mount(doc())
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Apariencia' }))
    const fuentes = new Set()
    for (const nombre of ['Moderna', 'Clásica', 'Cercana', 'Editorial']) {
      fireEvent.click(within(inspector()).getByRole('button', { name: nombre, exact: true }))
      const estilo = lienzo().querySelector('.mp-root').style
      fuentes.add(`${estilo.getPropertyValue('--mp-font')}|${estilo.getPropertyValue('--mp-heading-font')}`)
    }
    expect(fuentes.size).toBe(4)
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }))
    expect(lienzo().querySelector('.mp-root').style.getPropertyValue('--mp-heading-font')).toContain('Times New Roman')
  })

  it('mantiene accesibles los datos de contacto solo en su contexto y conserva los valores', () => {
    const d = doc()
    d.contacto.email_contacto_publico = 'equipo@example.org'
    mount(d)
    fireEvent.click(screen.getByRole('button', { name: 'Avanzada' }))
    fireEvent.click(within(lienzo()).getByRole('button', { name: 'Identidad' }))
    expect(within(avanzada()).queryByRole('textbox', { name: 'Correo público' })).not.toBeInTheDocument()
    const contacto = d.bloques.find(b => b.tipo === 'CONTACTO')
    fireEvent.click(lienzo().querySelector(`#mp-${contacto.id} .mp-edit-label`))
    expect(within(avanzada()).getByRole('textbox', { name: 'Correo público' })).toHaveValue('equipo@example.org')
    fireEvent.click(lienzo().querySelector(`#mp-${d.bloques[0].id} .mp-edit-label`))
    expect(within(avanzada()).queryByRole('textbox', { name: 'Correo público' })).not.toBeInTheDocument()
  })
})

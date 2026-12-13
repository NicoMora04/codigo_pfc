import React from 'react'
import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeCollaboration from '../../src/components/home/HomeCollaboration.jsx'

const mount = props => render(<MemoryRouter><HomeCollaboration {...props} /></MemoryRouter>)
it('presenta dos formas de colaborar sin un recorrido duplicado de donación', () => {
  mount({})
  expect(screen.getByRole('heading',{name:'Hay muchas maneras de ayudar'})).toBeInTheDocument()
  expect(screen.getByRole('link',{name:/Registrarme como voluntario/})).toHaveAttribute('href','/registro-voluntario')
  expect(screen.queryByRole('heading',{name:'Donar',exact:true})).not.toBeInTheDocument()
  expect(document.querySelectorAll('.gv-help-grid .gv-help-card')).toHaveLength(2)
  expect(screen.getByRole('link',{name:/Acceso institucional/})).toHaveAttribute('href','/acceso-organizacion')
})
it('utiliza categorías reales y sus identificadores, incluso desconocidos', () => {
  mount({tiposActividad:[{id_tipo_actividad:12,nombre:'Educación'},{id_tipo_actividad:99,nombre:'Nueva causa'}]})
  expect(screen.getByRole('link',{name:'Educación'})).toHaveAttribute('href','/organizaciones?id_tipo_actividad=12')
  expect(screen.getByRole('link',{name:'Nueva causa'})).toHaveAttribute('href','/organizaciones?id_tipo_actividad=99')
  expect(screen.queryByRole('link',{name:'Salud'})).not.toBeInTheDocument()
})
it('presenta el estado de carga sin categorías ficticias', () => {
  mount({cargandoTipos:true})
  expect(screen.getByRole('status')).toHaveTextContent('Cargando categorías')
  expect(screen.queryByRole('link',{name:'Salud'})).not.toBeInTheDocument()
})
it('permite reintentar una consulta fallida', () => {
  const retry = vi.fn()
  mount({errorTipos:'Error de conexión',onRetry:retry})
  expect(screen.getByRole('alert')).toHaveTextContent('Error de conexión')
  fireEvent.click(screen.getByRole('button',{name:'Reintentar'}))
  expect(retry).toHaveBeenCalledTimes(1)
})
it('presenta un estado vacío y conserva el acceso al directorio', () => {
  mount({tiposActividad:[]})
  expect(screen.getByRole('heading',{name:'No hay categorías disponibles'})).toBeInTheDocument()
  expect(screen.getByRole('link',{name:/Ver todas las organizaciones/})).toHaveAttribute('href','/organizaciones')
})

it('cada tarjeta completa es un único enlace con su destino original', () => {
  mount({})
  for (const [title, href] of [
    ['Ser voluntario', '/registro-voluntario'],
    ['Sumar una organización', '/acceso-organizacion'],
  ]) {
    const card = screen.getByRole('heading', { name: title }).closest('a')
    expect(card).toHaveAttribute('href', href)
    expect(card).toHaveClass('gv-help-card')
    expect(card.querySelector('p')).not.toBeNull()
    expect(card.querySelector('.gv-help-link')).not.toBeNull()
    expect(card.querySelector('a, button')).toBeNull()
  }
})

it('cuando existen categorías no repite el acceso genérico al directorio en el encabezado',()=>{mount({tiposActividad:[{id_tipo_actividad:12,nombre:'Educación'}]});expect(screen.queryByRole('link',{name:/Ver todas las organizaciones/})).toBeNull()})

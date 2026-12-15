import { it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeFaq from '../../src/components/home/HomeFaq.jsx'
import HomeFinalCta from '../../src/components/home/HomeFinalCta.jsx'
const mount=()=>render(<MemoryRouter><HomeFaq/><HomeFinalCta/></MemoryRouter>)
const open=()=>fireEvent.click(screen.getByRole('button',{name:'Ver preguntas frecuentes'}))
const panel=()=>screen.getByRole('region',{name:'Ocultar preguntas frecuentes'})
it('inicia cerrado sin preguntas ni filtros montados',()=>{mount();expect(screen.getByRole('button',{name:'Ver preguntas frecuentes'})).toHaveAttribute('aria-expanded','false');expect(screen.queryByText('¿Qué es GeoVoluntario?')).toBeNull()})
it('abre doce preguntas cerradas y permite desmontar y reiniciar',()=>{mount();open();expect(within(panel()).getAllByRole('heading',{level:3})).toHaveLength(12);expect(within(panel()).getAllByRole('button',{expanded:false})).toHaveLength(12);fireEvent.click(within(panel()).getByRole('button',{name:'Voluntarios'}));fireEvent.click(screen.getByRole('button',{name:'Ocultar preguntas frecuentes'}));expect(screen.queryByText('¿Cómo puedo participar como voluntario?')).toBeNull();open();expect(within(panel()).getAllByRole('heading',{level:3})).toHaveLength(12)})
it('abre una respuesta a la vez y permite cerrarla',()=>{mount();open();const a=screen.getByRole('button',{name:'¿Qué es GeoVoluntario?'}),b=screen.getByRole('button',{name:'¿Es obligatorio compartir mi ubicación?'});fireEvent.click(a);expect(a).toHaveAttribute('aria-expanded','true');expect(screen.getByText(/Es una plataforma que conecta/)).toBeVisible();fireEvent.click(b);expect(a).toHaveAttribute('aria-expanded','false');expect(screen.queryByText(/Es una plataforma que conecta/)).toBeNull();expect(screen.getByText(/La autorización de ubicación/)).toBeVisible();fireEvent.click(b);expect(b).toHaveAttribute('aria-expanded','false')})
it('filtra categorías reales y reinicia respuesta al cambiar',()=>{mount();open();fireEvent.click(screen.getByRole('button',{name:'Voluntarios'}));expect(within(panel()).getAllByRole('heading',{level:3})).toHaveLength(4);fireEvent.click(screen.getByRole('button',{name:'¿Cómo puedo participar como voluntario?'}));fireEvent.click(screen.getByRole('button',{name:'Organizaciones'}));expect(within(panel()).getAllByRole('heading',{level:3})).toHaveLength(4);expect(within(panel()).getAllByRole('button',{expanded:false})).toHaveLength(4);fireEvent.click(screen.getByRole('button',{name:'Generales'}));expect(within(panel()).getAllByRole('heading',{level:3})).toHaveLength(4)})
it('llamada final dirige a registro y acceso institucional sin depender de FAQ',()=>{mount();expect(screen.getByRole('link',{name:'Quiero ser voluntario'})).toHaveAttribute('href','/registro-voluntario');expect(screen.getByRole('link',{name:'Soy una organización'})).toHaveAttribute('href','/acceso-organizacion')})

it('enlace directo abre FAQ sin abrir respuestas y permite cerrar',()=>{render(<MemoryRouter><HomeFaq openFromLink/></MemoryRouter>);expect(document.getElementById('gv-home-faq')).toBeInTheDocument();expect(within(panel()).getAllByRole('button',{expanded:false})).toHaveLength(12);fireEvent.click(screen.getByRole('button',{name:'Ocultar preguntas frecuentes'}));expect(screen.queryByText('¿Qué es GeoVoluntario?')).toBeNull()})

it('explica donaciones y oportunidades para ambos roles y disponibilidad de iOS',()=>{mount();open();fireEvent.click(screen.getByRole('button',{name:'¿Qué puedo hacer como voluntario en GeoVoluntario?'}));expect(screen.getByText(/realizar donaciones materiales/)).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'¿Qué beneficios ofrece GeoVoluntario a mi organización?'}));expect(screen.getByText(/publicar oportunidades de voluntariado/)).toBeVisible();fireEvent.click(screen.getByRole('button',{name:'¿La aplicación está disponible para iPhone?'}));expect(screen.getByText(/Por el momento, la aplicación no está disponible para iOS/)).toBeVisible()})

it('prioriza beneficios después de la definición y actualiza el texto del voluntario',()=>{mount();open();expect(within(panel()).getAllByRole('heading',{level:3}).slice(0,3).map(h=>h.querySelector('button').firstChild.textContent)).toEqual(['¿Qué es GeoVoluntario?','¿Qué puedo hacer como voluntario en GeoVoluntario?','¿Qué beneficios ofrece GeoVoluntario a mi organización?']);fireEvent.click(screen.getByRole('button',{name:'¿Qué puedo hacer como voluntario en GeoVoluntario?'}));expect(screen.getByText('Podés descubrir oportunidades de voluntariado cerca tuyo, inscribirte en actividades solidarias, realizar donaciones materiales a organizaciones y recibir recomendaciones según tus intereses.')).toBeVisible()})


it('abre FAQ por un enlace nuevo sin impedir el cierre manual', () => {
  const view = render(<HomeFaq />)
  expect(screen.getByRole('button', { name: 'Ver preguntas frecuentes' })).toHaveAttribute('aria-expanded', 'false')

  view.rerender(<HomeFaq openFromLink />)
  expect(panel()).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar preguntas frecuentes' }))
  view.rerender(<HomeFaq openFromLink />)
  expect(screen.getByRole('button', { name: 'Ver preguntas frecuentes' })).toHaveAttribute('aria-expanded', 'false')

  view.rerender(<HomeFaq />)
  view.rerender(<HomeFaq openFromLink />)
  expect(panel()).toBeVisible()
})

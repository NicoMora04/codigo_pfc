import React from 'react'
import { it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeHowItWorks from '../../src/components/home/HomeHowItWorks.jsx'

const mount = () => render(<MemoryRouter><HomeHowItWorks/></MemoryRouter>)
const volunteer = () => screen.getByRole('button', {name:'Quiero colaborar'})
const organization = () => screen.getByRole('button', {name:'Soy una organización'})
it('inicia con ambos recorridos cerrados y sin pasos montados', () => {
  mount(); expect(volunteer()).toHaveAttribute('aria-expanded','false'); expect(organization()).toHaveAttribute('aria-expanded','false'); expect(screen.queryByRole('list')).toBeNull(); expect(screen.queryByText('Encontrá tu causa')).toBeNull(); expect(screen.queryByText('Registrá tu organización')).toBeNull()
})
it('abre tres pasos de voluntario y los cierra al volver a pulsar', () => {
  mount(); fireEvent.click(volunteer()); expect(volunteer()).toHaveAttribute('aria-expanded','true'); const region=screen.getByRole('region',{name:'Quiero colaborar'}); expect(within(region).getAllByRole('listitem')).toHaveLength(3); expect(within(region).getByRole('link',{name:'Explorar organizaciones'})).toHaveAttribute('href','/organizaciones'); expect(within(region).getByRole('link',{name:'Crear cuenta de voluntario'})).toHaveAttribute('href','/registro-voluntario'); fireEvent.click(volunteer()); expect(screen.queryByRole('list')).toBeNull()
})
it('cambia de recorrido sin dejar contenido anterior visible o montado', () => {
  mount(); fireEvent.click(volunteer()); fireEvent.click(organization()); expect(volunteer()).toHaveAttribute('aria-expanded','false'); expect(organization()).toHaveAttribute('aria-expanded','true'); expect(screen.queryByText('Encontrá tu causa')).toBeNull(); const region=screen.getByRole('region',{name:'Soy una organización'}); expect(within(region).getAllByRole('listitem')).toHaveLength(3); expect(within(region).getByRole('link',{name:'Acceso institucional'})).toHaveAttribute('href','/acceso-organizacion'); fireEvent.click(organization()); expect(screen.queryByRole('list')).toBeNull()
})
it('los botones controlan regiones existentes con identificadores únicos', () => {
  mount(); for(const trigger of [volunteer(),organization()]) { const panel=document.getElementById(trigger.getAttribute('aria-controls')); expect(panel).not.toBeNull(); expect(panel).toHaveAttribute('aria-labelledby',trigger.id); expect(panel).toHaveAttribute('hidden'); expect(trigger).toHaveAttribute('type','button') }; expect(volunteer().getAttribute('aria-controls')).not.toBe(organization().getAttribute('aria-controls'))
})

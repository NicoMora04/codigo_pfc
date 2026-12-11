import React from 'react'
import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import HomeOrganizations from '../../src/components/home/HomeOrganizations.jsx'
import FichaOrganizacionPage from '../../src/pages/FichaOrganizacionPage.jsx'
import { listarOrganizaciones, obtenerFichaPublica } from '../../src/services/publicPortalService.js'
vi.mock('../../src/config/env.js',()=>({BACKEND_URL:''}))
vi.mock('../../src/services/publicPortalService.js',()=>({listarOrganizaciones:vi.fn(),obtenerFichaPublica:vi.fn()}))
const id='24562fb1-604c-4294-95a4-38211c5007ce'
const base={id_organizacion:id,nombre_visible:'Cruz azul',tipos_actividad:['Salud'],ubicacion_aproximada:{localidad:'Santa Fe'},tiene_perfil_publico:false}
beforeEach(()=>{listarOrganizaciones.mockReset().mockResolvedValue([]);obtenerFichaPublica.mockReset().mockResolvedValue(base)})
function mount(path='/'){return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/" element={<HomeOrganizations/>}/><Route path="/organizaciones/id/:id" element={<FichaOrganizacionPage/>}/></Routes></MemoryRouter>)}
it('solicita destacadas y presenta vacío sin inventar tarjetas',async()=>{mount();await screen.findByText('Por ahora no hay organizaciones disponibles');expect(listarOrganizaciones).toHaveBeenCalledWith({destacadas:true},expect.objectContaining({signal:expect.anything()}));expect(screen.getByRole('link',{name:/Ver todas las organizaciones/})).toHaveAttribute('href','/organizaciones')})
it('tarjeta publicada es un único enlace con portada, logo y áreas',async()=>{listarOrganizaciones.mockResolvedValue([{...base,tiene_perfil_publico:true,slug:'asociacion',portada:{url:'/uploads/portada.png',texto_alternativo:'Portada real'},logo:{url:'/uploads/logo.png',texto_alternativo:'Logo real'}}]);mount();const link=await screen.findByRole('link',{name:'Conocer organización: Cruz azul'});expect(link).toHaveAttribute('href','/organizaciones/asociacion');expect(within(link).queryByRole('link')).toBeNull();expect(within(link).getByAltText('Portada real')).toHaveAttribute('src','/uploads/portada.png');expect(within(link).getByAltText('Logo real')).toBeInTheDocument();expect(within(link).getByText('Salud')).toBeInTheDocument()})
it('sin perfil publicado abre ficha básica por ID',async()=>{listarOrganizaciones.mockResolvedValue([base]);mount();fireEvent.click(await screen.findByRole('link',{name:'Conocer organización: Cruz azul'}));expect(await screen.findByRole('heading',{name:'Cruz azul'})).toBeInTheDocument();expect(obtenerFichaPublica).toHaveBeenCalledWith(id,expect.objectContaining({signal:expect.anything()}));expect(screen.getByText(/todavía no tiene una página/)).toBeInTheDocument()})
it('error permite reintentar',async()=>{listarOrganizaciones.mockRejectedValueOnce(new Error('red')).mockResolvedValueOnce([base]);mount();await screen.findByRole('alert');fireEvent.click(screen.getByRole('button',{name:'Reintentar'}));expect(await screen.findByRole('link',{name:'Conocer organización: Cruz azul'})).toBeInTheDocument()})
it('desmontaje aborta solicitud',()=>{listarOrganizaciones.mockReturnValue(new Promise(()=>{}));const view=mount();const signal=listarOrganizaciones.mock.calls[0][1].signal;view.unmount();expect(signal.aborted).toBe(true)})
it('ficha moderada devuelve estado no disponible sin datos',async()=>{obtenerFichaPublica.mockRejectedValue(Object.assign(new Error('no disponible'),{status:404}));mount(`/organizaciones/id/${id}`);expect(await screen.findByText('Organización no disponible')).toBeInTheDocument();expect(screen.queryByText('Cruz azul')).toBeNull()})

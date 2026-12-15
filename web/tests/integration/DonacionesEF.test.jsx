import { beforeEach, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import OrganizacionesPage from '../../src/pages/OrganizacionesPage.jsx'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import { crearDocumento, nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
import { accionDonacion, donacionVisible } from '../../src/components/perfiles/modular/donaciones.js'
import { listarOrganizaciones, listarTiposActividad } from '../../src/services/publicPortalService.js'
vi.mock('../../src/config/env.js',()=>({BACKEND_URL:'',API_URL:'/api'}))
vi.mock('../../src/services/publicPortalService.js',()=>({listarOrganizaciones:vi.fn(),listarTiposActividad:vi.fn()}))
const id='24562fb1-604c-4294-95a4-38211c5007ce'
const item={id_organizacion:id,nombre_visible:'Organización A',tipos_actividad:['Salud'],tiene_perfil_publico:false}
const contacto={email_contacto_publico:'hola@example.org'}
beforeEach(()=>{listarOrganizaciones.mockReset().mockResolvedValue([item]);listarTiposActividad.mockReset().mockResolvedValue([])})
function mount(path='/organizaciones'){return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/organizaciones" element={<OrganizacionesPage/>}/></Routes></MemoryRouter>)}
it('el directorio conserva tarjetas sin acciones de donación duplicadas', async () => {
  mount()
  expect(await screen.findByText(/todavía no tiene una página/)).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Conocer organización: Organización A' })).toBeNull()
  expect(screen.queryByRole('link', { name: /Cómo donar/ })).toBeNull()
  expect(screen.queryByRole('heading', { name: 'Cómo ofrecer una donación' })).toBeNull()
})
it('modos explícitos respetan destino, contacto y ausencia de enlace',()=>{expect(accionDonacion({modo_donacion:'app'},contacto).href).toBe('/#gv-home-app');expect(accionDonacion({modo_donacion:'informativo',enlace:'https://example.org'},contacto)).toBeNull();expect(accionDonacion({modo_donacion:'externo',enlace:'http://example.org'},contacto)).toBeNull();expect(accionDonacion({modo_donacion:'contacto'},contacto,'contacto').href).toBe('#mp-contacto');expect(accionDonacion({texto:'Aportes'},contacto).href).toBe('mailto:hola@example.org');expect(donacionVisible({modo_donacion:'app'},contacto)).toBe(true)})
it('bloque app publicado dirige a información de Android y el informativo no ofrece botón',()=>{const d=crearDocumento('libre',{nombre_visible:'Organización A',descripcion_publica:null});const b=nuevoBloque('DONACIONES');b.contenido.modo_donacion='app';d.bloques=[b];const view=render(<MemoryRouter><RenderizadorModular documento={d}/></MemoryRouter>);expect(screen.getByRole('link',{name:'Conocer la aplicación'})).toHaveAttribute('href','/#gv-home-app');expect(screen.getByText(/Para donar bienes, ingresá como voluntario/)).toBeVisible();const n=structuredClone(d);n.bloques[0].contenido={texto:'Aportes',modo_donacion:'informativo',enlace:'https://example.org'};view.rerender(<MemoryRouter><RenderizadorModular documento={n}/></MemoryRouter>);expect(screen.getByText('Aportes')).toBeVisible();expect(screen.queryByRole('link')).toBeNull()})
it('el destino de la app en edición y preview abre otra pestaña sin abandonar cambios',()=>{const d=crearDocumento('libre',{nombre_visible:'Organización A',descripcion_publica:null});const b=nuevoBloque('DONACIONES');b.contenido.modo_donacion='app';d.bloques=[b];const view=render(<MemoryRouter><RenderizadorModular documento={d} modo="edicion"/></MemoryRouter>);expect(screen.getByRole('link',{name:'Conocer la aplicación'})).toHaveAttribute('target','_blank');view.rerender(<MemoryRouter><RenderizadorModular documento={d} modo="preview"/></MemoryRouter>);expect(screen.getByRole('link',{name:'Conocer la aplicación'})).toHaveAttribute('target','_blank')})

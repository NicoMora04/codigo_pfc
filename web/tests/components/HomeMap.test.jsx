import {it,expect,vi,beforeEach} from 'vitest'
import {render,screen,fireEvent,waitFor} from '@testing-library/react'
import HomeMap from '../../src/components/home/HomeMap.jsx'
import {apiFetch} from '../../src/services/apiClient.js'
vi.mock('../../src/services/apiClient.js',()=>({apiFetch:vi.fn()}))
vi.mock('../../src/components/map/HomeDiscoveryMap.jsx',()=>({default:({points})=><div data-testid="map-points">{points.map(p=>p.title).join(',')}</div>}))
const id='00000000-0000-4000-8000-000000000001',location={latitud:-31,longitud:-60,tipo:'EXACTA',radio_km:null}
const data={organizaciones:[{id_organizacion:id,nombre_visible:'Org',ubicacion_publica:location}],oportunidades:[{id_oportunidad:id,titulo:'Actividad',estado:'PUBLICADA',fecha_fin:'2099-01-01',cupo_ilimitado:true,ubicacion_publica:location}]}
beforeEach(()=>{apiFetch.mockReset().mockResolvedValue({ok:true,json:async()=>data})})
it('carga inicial y filtros sin segunda solicitud',async()=>{render(<HomeMap/>);expect(await screen.findByTestId('map-points')).toHaveTextContent('Org,Actividad');fireEvent.click(screen.getByRole('button',{name:'Organizaciones (1)'}));expect(screen.getByTestId('map-points')).toHaveTextContent('Org');expect(screen.getByTestId('map-points')).not.toHaveTextContent('Actividad');expect(apiFetch).toHaveBeenCalledTimes(1)})
it('error y reintento',async()=>{apiFetch.mockRejectedValueOnce(new Error('red'));render(<HomeMap/>);await screen.findByRole('alert');fireEvent.click(screen.getByRole('button',{name:'Reintentar'}));expect(await screen.findByTestId('map-points')).toHaveTextContent('Actividad')})
it('respuesta vacía no inventa marcadores',async()=>{apiFetch.mockResolvedValue({ok:true,json:async()=>({organizaciones:[],oportunidades:[]})});render(<HomeMap/>);expect(await screen.findByText('No hay resultados con ubicación pública')).toBeInTheDocument();expect(screen.queryByTestId('map-points')).toBeNull()})
it('desmontaje aborta consulta',async()=>{apiFetch.mockReturnValue(new Promise(()=>{}));const view=render(<HomeMap/>);await waitFor(()=>expect(apiFetch).toHaveBeenCalled());const signal=apiFetch.mock.calls[0][1].signal;view.unmount();expect(signal.aborted).toBe(true)})

it('abierto inicialmente, cerrar desmonta el mapa y reabrir consulta datos vigentes',async()=>{render(<HomeMap/>);const toggle=screen.getByRole('button',{name:'Ocultar mapa interactivo'});expect(toggle).toHaveAttribute('aria-expanded','true');await screen.findByTestId('map-points');fireEvent.click(toggle);expect(screen.queryByTestId('map-points')).toBeNull();expect(toggle).toHaveAttribute('aria-expanded','false');fireEvent.click(toggle);await screen.findByTestId('map-points');expect(apiFetch).toHaveBeenCalledTimes(2)})
it('cerrar durante carga aborta la consulta',async()=>{apiFetch.mockReturnValue(new Promise(()=>{}));render(<HomeMap/>);await waitFor(()=>expect(apiFetch).toHaveBeenCalled());const signal=apiFetch.mock.calls[0][1].signal;fireEvent.click(screen.getByRole('button',{name:'Ocultar mapa interactivo'}));expect(signal.aborted).toBe(true);expect(screen.queryByRole('status')).toBeNull()})

import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PublicLocationMap from '../../src/components/map/PublicLocationMap.jsx'
const mock = vi.hoisted(()=>{
  const map={setView:vi.fn(),fitBounds:vi.fn(),remove:vi.fn(),invalidateSize:vi.fn(),stop:vi.fn()}
  const circle={addTo:vi.fn(),getBounds:vi.fn(()=> 'bounds')};circle.addTo.mockReturnValue(circle)
  const tile={addTo:vi.fn(),on:vi.fn()};tile.addTo.mockReturnValue(tile)
  const marker={addTo:vi.fn()}
  return {map,circle,tile,marker,api:{map:vi.fn(()=>map),circle:vi.fn(()=>circle),tileLayer:vi.fn(()=>tile),marker:vi.fn(()=>marker),divIcon:vi.fn(()=> 'icon')}}
})
vi.mock('leaflet',()=>({default:mock.api}))
beforeEach(()=>vi.clearAllMocks())
const exact={tipo:'EXACTA',latitud:-31.6,longitud:-60.7,radio_km:null}
it('ubicación exacta marca el punto sin círculo y limpia al desmontar',()=>{
  const {unmount}=render(<PublicLocationMap location={exact}/>);
  expect(screen.getByRole('region',{name:'Mapa de ubicación exacta'})).toBeInTheDocument();
  expect(mock.api.marker).toHaveBeenCalledWith([-31.6,-60.7],expect.any(Object));expect(mock.api.circle).not.toHaveBeenCalled();
  expect(mock.api.tileLayer).toHaveBeenCalledWith('https://tile.openstreetmap.org/{z}/{x}/{y}.png',expect.objectContaining({referrerPolicy:'strict-origin-when-cross-origin',attribution:expect.stringContaining('OpenStreetMap')}));
  unmount();expect(mock.map.remove).toHaveBeenCalledOnce();
})
it('radio usa metros, mismo centro y ajusta los límites',()=>{
  render(<PublicLocationMap location={{...exact,tipo:'RADIO',radio_km:1.25}}/>);
  expect(screen.getByRole('region',{name:'Mapa de ubicación aproximada'})).toBeInTheDocument();
  expect(screen.getByText(/Radio de referencia: 1,25 km/)).toBeInTheDocument();
  expect(mock.api.circle).toHaveBeenCalledWith([-31.6,-60.7],expect.objectContaining({radius:1250}));expect(mock.api.marker).toHaveBeenCalledWith([-31.6,-60.7],expect.any(Object));expect(mock.map.fitBounds).toHaveBeenCalledWith('bounds',expect.any(Object));
})
it('sin coordenadas o radio válido no crea mapa ni consulta teselas',()=>{
  render(<PublicLocationMap location={{...exact,tipo:'RADIO',radio_km:null}}/>);
  expect(screen.getByText(/No hay coordenadas públicas/)).toBeInTheDocument();expect(mock.api.map).not.toHaveBeenCalled();expect(mock.api.tileLayer).not.toHaveBeenCalled();
})
it('si Leaflet no inicializa ofrece reintento sin eliminar información',()=>{
  mock.api.map.mockImplementationOnce(()=>{throw new Error('offline')});render(<PublicLocationMap location={exact}/>);
  expect(screen.getByRole('status')).toHaveTextContent('No pudimos inicializar el mapa');fireEvent.click(screen.getByRole('button',{name:'Reintentar mapa'}));expect(mock.api.map).toHaveBeenCalledTimes(2);
})

it('centrar recupera el punto original y el zoom sin recrear el mapa',()=>{
  render(<PublicLocationMap location={exact}/>);
  mock.map.setView.mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Centrar ubicación'}));
  expect(mock.map.setView).toHaveBeenCalledWith([-31.6,-60.7],15,{animate:false});
  expect(mock.map.invalidateSize).toHaveBeenCalledWith({pan:false});
  expect(mock.api.map).toHaveBeenCalledOnce();
})
it('centrar una ubicación aproximada recupera el círculo completo',()=>{
  render(<PublicLocationMap location={{...exact,tipo:'RADIO',radio_km:2}}/>);
  mock.map.fitBounds.mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Centrar ubicación'}));
  expect(mock.map.fitBounds).toHaveBeenCalledWith('bounds',{padding:[24,24],maxZoom:15,animate:false});
  expect(mock.api.circle).toHaveBeenCalledOnce();
})
it('el control usa la ubicación nueva después de actualizar los datos',()=>{
  const {rerender}=render(<PublicLocationMap location={exact}/>);
  rerender(<PublicLocationMap location={{...exact,latitud:-32,longitud:-61}}/>);
  mock.map.setView.mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Centrar ubicación'}));
  expect(mock.map.setView).toHaveBeenCalledWith([-32,-61],15,{animate:false});
})


it('libera el mapa anterior al cambiar coordenadas y al desmontar', () => {
  const view = render(<PublicLocationMap location={exact} />)
  expect(mock.api.map).toHaveBeenCalledTimes(1)

  view.rerender(<PublicLocationMap location={{ ...exact }} />)
  expect(mock.api.map).toHaveBeenCalledTimes(1)

  view.rerender(<PublicLocationMap location={{ ...exact, latitud: -32 }} />)
  expect(mock.api.map).toHaveBeenCalledTimes(2)
  expect(mock.map.remove).toHaveBeenCalledTimes(1)

  view.unmount()
  expect(mock.map.remove).toHaveBeenCalledTimes(2)
})

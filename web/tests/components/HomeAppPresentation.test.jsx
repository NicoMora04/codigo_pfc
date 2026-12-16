import { it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import HomeAppPresentation from '../../src/components/home/HomeAppPresentation.jsx'
const none={downloadUrl:null,pageUrl:null}
const trigger=()=>screen.getByRole('button',{name:/Conocé nuestra aplicación móvil|Ocultar información de la aplicación/})
const open=()=>fireEvent.click(trigger())
it('inicia cerrado, sin teléfono ni enlace de descarga montados',()=>{render(<HomeAppPresentation config={none}/>);expect(trigger()).toHaveAttribute('aria-expanded','false');expect(document.getElementById(trigger().getAttribute('aria-controls'))).toHaveAttribute('hidden');expect(screen.queryByText('Pequeñas acciones, grandes cambios.')).toBeNull();expect(screen.queryByRole('img')).toBeNull()})
it('abre beneficios y captura real y cierra desmontando contenido',async()=>{render(<HomeAppPresentation config={none}/>);open();expect(trigger()).toHaveAttribute('aria-expanded','true');expect(screen.getAllByRole('listitem')).toHaveLength(4);expect(screen.getByText('Próximamente para Android')).toBeInTheDocument();expect(screen.getByRole('img',{name:'Captura de la aplicación GeoVoluntario'})).toHaveAttribute('src','/images/geovoluntario-app-real.webp');expect(screen.getByText('Vista de la aplicación')).toBeInTheDocument();expect(screen.queryByRole('link',{name:'Descargar para Android'})).toBeNull();open();expect(trigger()).toHaveAttribute('aria-expanded','false');await waitFor(()=>expect(screen.queryByText('Pequeñas acciones, grandes cambios.')).toBeNull())})
it('descarga real configurada, sin QR si no hay destino',()=>{render(<HomeAppPresentation config={{downloadUrl:'https://example.org/app.apk',pageUrl:null}}/>);open();expect(screen.getByRole('link',{name:'Descargar para Android'})).toHaveAttribute('href','https://example.org/app.apk');expect(screen.queryByText(/Escaneá para descargar/)).toBeNull()})
it('QR permite descargar directamente la aplicación',()=>{render(<HomeAppPresentation config={{downloadUrl:'https://example.org/app.apk',pageUrl:'https://example.org/app.apk'}}/>);open();expect(screen.getByText(/Escaneá para descargar GeoVoluntario/)).toBeInTheDocument();expect(screen.getByTitle('Código QR de descarga de GeoVoluntario')).toBeInTheDocument()})
it('reapertura rápida cancela el desmontaje pendiente',async()=>{render(<HomeAppPresentation config={none}/>);open();open();open();await new Promise(resolve=>setTimeout(resolve,420));expect(trigger()).toHaveAttribute('aria-expanded','true');expect(screen.getByText('Pequeñas acciones, grandes cambios.')).toBeInTheDocument()})

it('enlace directo abre presentación y permite cerrarla normalmente',async()=>{render(<HomeAppPresentation config={none} openFromLink/>);expect(trigger()).toHaveAttribute('aria-expanded','true');expect(document.getElementById('gv-home-app')).toBeInTheDocument();expect(screen.getByText('Próximamente para Android')).toBeVisible();open();expect(trigger()).toHaveAttribute('aria-expanded','false');await waitFor(()=>expect(screen.queryByText('Próximamente para Android')).toBeNull())})

it('utiliza la ilustración local si falla la captura real',()=>{render(<HomeAppPresentation config={none}/>);open();fireEvent.error(screen.getByRole('img',{name:'Captura de la aplicación GeoVoluntario'}));expect(screen.getByText('Vista ilustrativa de la aplicación')).toBeInTheDocument()})


it('abre al llegar por enlace después del montaje y permite cerrar sin reabrir automáticamente', async () => {
  const view = render(<HomeAppPresentation config={none} />)
  expect(trigger()).toHaveAttribute('aria-expanded', 'false')

  view.rerender(<HomeAppPresentation config={none} openFromLink />)
  expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  open()
  expect(trigger()).toHaveAttribute('aria-expanded', 'false')

  view.rerender(<HomeAppPresentation config={none} openFromLink />)
  expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  view.rerender(<HomeAppPresentation config={none} />)
  view.rerender(<HomeAppPresentation config={none} openFromLink />)
  expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  await waitFor(() => expect(screen.getByText('Próximamente para Android')).toBeVisible())
})

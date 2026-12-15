import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import PistaColeccion from '../../src/components/perfiles/modular/PistaColeccion.jsx'
import { useVistaTactilStudio } from '../../src/components/perfiles/studio/useVistaTactilStudio.js'
import BarraTipografiaStudio from '../../src/components/perfiles/studio/BarraTipografiaStudio.jsx'
import DialogoFotoStudio from '../../src/components/perfiles/studio/DialogoFotoStudio.jsx'
import EncuadreStudio from '../../src/components/perfiles/studio/EncuadreStudio.jsx'

const rect = (left, width) => ({ left, right: left + width, top: 0, bottom: 100, width, height: 100 })

function medidasCarrusel(pista) {
  Object.defineProperties(pista, { clientWidth: { configurable: true, value: 320 }, scrollWidth: { configurable: true, value: 540 } })
  pista.getBoundingClientRect = () => rect(0, 320)
  Array.from(pista.children).forEach((n, i) => { n.getBoundingClientRect = () => rect(110 * i - pista.scrollLeft, 100) })
  pista.scrollTo = ({ left }) => { pista.scrollLeft = left }
}

function emitirPuntero(el, tipo, valores) {
  const e = new Event(tipo, { bubbles: true, cancelable: true })
  Object.assign(e, { pointerType: 'mouse', pointerId: 1, button: 0, buttons: 1, clientX: 0, clientY: 0 }, valores)
  fireEvent(el, e)
  return e
}

function medidasFoto(marco, foto, ancho, alto, naturalAncho, naturalAlto) {
  marco.getBoundingClientRect = () => ({ width: ancho, height: alto })
  Object.defineProperties(foto, {
    naturalWidth: { configurable: true, value: naturalAncho },
    naturalHeight: { configurable: true, value: naturalAlto },
  })
  marco.setPointerCapture = vi.fn()
  fireEvent.load(foto)
}

afterEach(() => vi.unstubAllGlobals())

function LienzoPrueba({ habilitado, onClick }) {
  const tactil = useVistaTactilStudio(habilitado)
  return <div className="gvb-scroll"><div data-testid="papel" {...tactil}>
    <div className="mp-carousel-track"><button type="button" onClick={onClick}>Proyecto</button></div>
  </div></div>
}

describe('Refinamiento visual del constructor', () => {
  it('mantiene el encuadre compacto y permite elegir una imagen guardada sin subirla nuevamente', () => {
    const elegir = vi.fn(), cargar = vi.fn()
    render(<DialogoFotoStudio url="blob:actual" idActual="a" imagenes={[{ id_recurso: 'a', visible: true, texto_alternativo: 'Actual' }, { id_recurso: 'b', visible: true, texto_alternativo: 'Otra foto' }]} resolverImagen={id => `blob:${id}`} elegir={elegir} cargar={cargar} aplicar={vi.fn()} cerrar={vi.fn()} />)
    const dialogo = screen.getByRole('dialog')
    expect(within(dialogo).getByRole('button', { name: 'Aplicar encuadre' })).toBeVisible()
    expect(within(dialogo).queryByRole('button', { name: 'Otra foto' })).toBeNull()
    expect(dialogo.querySelector('details')).toBeNull()
    expect(within(dialogo).getAllByRole('slider')).toHaveLength(1)
    fireEvent.click(within(dialogo).getByRole('button', { name: /Mis imágenes/ }))
    expect(within(dialogo).queryByRole('button', { name: 'Aplicar encuadre' })).toBeNull()
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Otra foto' }))
    expect(elegir).toHaveBeenCalledWith('b')
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Cargar nueva fotografía' }))
    expect(cargar).toHaveBeenCalledOnce()
  })

  it.each([false, true])('reencuadra arrastrando en ambos ejes sin barras de posición (avanzado=%s)', avanzado => {
    const aplicar = vi.fn()
    vi.stubGlobal('CSS', { supports: () => true })
    render(<EncuadreStudio url="blob:foto" inicial={{ x: 50, y: 50, zoom: 200 }} avanzado={avanzado} aplicar={aplicar} />)
    const marco = screen.getByRole('group', { name: /Posicionar fotografía/ })
    const foto = screen.getByAltText('Vista del encuadre')
    medidasFoto(marco, foto, 200, 200, 400, 400)
    expect(marco).toHaveAttribute('data-paneo', 'true')
    expect(foto).toHaveAttribute('draggable', 'false')
    const arrastreNativo = new Event('dragstart', { bubbles: true, cancelable: true })
    fireEvent(foto, arrastreNativo)
    expect(arrastreNativo.defaultPrevented).toBe(true)
    expect(screen.getAllByRole('slider')).toHaveLength(1)
    expect(screen.queryByText(/Posición horizontal|Posición vertical|Ajustar posición/i)).toBeNull()
    const inicio = emitirPuntero(marco, 'pointerdown', { clientX: 100, clientY: 100 })
    expect(inicio.defaultPrevented).toBe(true)
    expect(marco.setPointerCapture).toHaveBeenCalledWith(1)
    expect(marco).toHaveAttribute('data-arrastrando', 'true')
    emitirPuntero(marco, 'pointermove', { clientX: 140, clientY: 60 })
    emitirPuntero(marco, 'pointerup', { buttons: 0 })
    expect(screen.getByAltText('Vista del encuadre').style.objectPosition).toBe('30% 70%')
    fireEvent.keyDown(marco, { key: 'ArrowLeft', shiftKey: true })
    fireEvent.keyDown(marco, { key: 'ArrowDown', shiftKey: true })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar encuadre' }))
    expect(aplicar).toHaveBeenLastCalledWith({ x: 40, y: 60, zoom: 200, ajuste: 'cover' })
    fireEvent.click(screen.getByRole('button', { name: 'Centrar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar encuadre' }))
    expect(aplicar).toHaveBeenLastCalledWith({ x: 50, y: 50, zoom: 200, ajuste: 'cover' })
    expect(screen.getByRole('button', { name: 'Restablecer' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Imagen completa' })).toBeVisible()
  })

  it('limita el paneo al desborde real de cada eje y permite invertir el movimiento en el borde', () => {
    const aplicar = vi.fn()
    render(<EncuadreStudio url="blob:foto" aplicar={aplicar} />)
    const marco = screen.getByRole('group', { name: /Posicionar fotografía/ })
    const foto = screen.getByAltText('Vista del encuadre')
    medidasFoto(marco, foto, 200, 200, 600, 200)
    emitirPuntero(marco, 'pointerdown', { clientX: 100, clientY: 100 })
    emitirPuntero(marco, 'pointermove', { clientX: 200, clientY: 160 })
    expect(foto.style.objectPosition).toBe('25% 50%')
    emitirPuntero(marco, 'pointermove', { clientX: 800, clientY: 300 })
    expect(foto.style.objectPosition).toBe('0% 50%')
    emitirPuntero(marco, 'pointermove', { clientX: 760, clientY: 280 })
    expect(foto.style.objectPosition).toBe('10% 50%')
    emitirPuntero(marco, 'pointercancel', { buttons: 0 })
    expect(marco).toHaveAttribute('data-arrastrando', 'false')
    emitirPuntero(marco, 'pointermove', { clientX: 0, clientY: 0 })
    fireEvent.keyDown(marco, { key: 'ArrowUp' })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar encuadre' }))
    expect(aplicar).toHaveBeenLastCalledWith({ x: 10, y: 50, zoom: 100, ajuste: 'cover' })
  })

  it('no desplaza imágenes completas ni imágenes que encajan exactamente sin zoom', () => {
    const aplicar = vi.fn()
    render(<EncuadreStudio url="blob:foto" aplicar={aplicar} />)
    const marco = screen.getByRole('group', { name: /Posicionar fotografía/ })
    const foto = screen.getByAltText('Vista del encuadre')
    medidasFoto(marco, foto, 200, 200, 400, 400)
    const inicio = emitirPuntero(marco, 'pointerdown', { clientX: 100, clientY: 100 })
    expect(inicio.defaultPrevented).toBe(true)
    expect(marco).toHaveAttribute('data-paneo', 'false')
    expect(marco.setPointerCapture).not.toHaveBeenCalled()
    emitirPuntero(marco, 'pointermove', { clientX: 0, clientY: 0 })
    fireEvent.keyDown(marco, { key: 'ArrowRight' })
    expect(foto.style.objectPosition).toBe('50% 50%')
    medidasFoto(marco, foto, 200, 200, 600, 200)
    fireEvent.click(screen.getByRole('button', { name: 'Imagen completa' }))
    emitirPuntero(marco, 'pointerdown', { clientX: 100, clientY: 100 })
    emitirPuntero(marco, 'pointermove', { clientX: 0, clientY: 0 })
    expect(marco).toHaveAttribute('data-paneo', 'false')
    expect(marco.setPointerCapture).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar encuadre' }))
    expect(aplicar).toHaveBeenLastCalledWith({ x: 50, y: 50, zoom: 100, ajuste: 'contain' })
  })

  it('muestra flechas laterales y permite volver desde el final con varias tarjetas visibles', () => {
    render(<PistaColeccion diseno="carrusel" className="mp-grid" estilo={{ columnas: 3 }}>{Array.from({ length: 5 }, (_, i) => <article key={i}>Tarjeta {i + 1}</article>)}</PistaColeccion>)
    const pista = screen.getByLabelText('Contenido desplazable')
    medidasCarrusel(pista)
    fireEvent.scroll(pista)
    const anterior = screen.getByRole('button', { name: 'Anterior en carrusel' })
    const siguiente = screen.getByRole('button', { name: 'Siguiente en carrusel' })
    expect(anterior).toHaveClass('mp-carousel-prev')
    expect(siguiente).toHaveClass('mp-carousel-next')
    expect(anterior).toBeDisabled()
    fireEvent.click(siguiente)
    fireEvent.click(siguiente)
    expect(pista.scrollLeft).toBe(220)
    expect(siguiente).toBeDisabled()
    fireEvent.click(anterior)
    expect(pista.scrollLeft).toBe(110)
    fireEvent.keyDown(pista, { key: 'ArrowLeft' })
    expect(pista.scrollLeft).toBe(0)
  })

  it('emula arrastre horizontal y vertical sin disparar enlaces ni botones accidentalmente', () => {
    const click = vi.fn()
    render(<LienzoPrueba habilitado onClick={click} />)
    const papel = screen.getByTestId('papel'), tarjeta = screen.getByRole('button', { name: 'Proyecto' })
    const pista = tarjeta.parentElement, scroll = papel.parentElement
    medidasCarrusel(pista)
    papel.setPointerCapture = vi.fn()
    emitirPuntero(tarjeta, 'pointerdown', { clientX: 100, clientY: 100 })
    emitirPuntero(papel, 'pointermove', { clientX: 60, clientY: 98 })
    expect(pista.scrollLeft).toBe(40)
    expect(pista).toHaveAttribute('data-studio-arrastre', 'true')
    emitirPuntero(papel, 'pointerup', { buttons: 0 })
    expect(pista).not.toHaveAttribute('data-studio-arrastre')
    fireEvent.click(tarjeta, { detail: 1 })
    expect(click).not.toHaveBeenCalled()
    emitirPuntero(tarjeta, 'pointerdown', { clientX: 100, clientY: 100 })
    emitirPuntero(papel, 'pointermove', { clientX: 98, clientY: 50 })
    expect(scroll.scrollTop).toBe(50)
    emitirPuntero(papel, 'pointerup', { buttons: 0 })
    emitirPuntero(tarjeta, 'pointerdown', { clientX: 100, clientY: 100 })
    emitirPuntero(tarjeta, 'pointerup', { buttons: 0 })
    fireEvent.click(tarjeta, { detail: 1 })
    expect(click).toHaveBeenCalledOnce()
  })

  it('muestra la fuente con su formato y conserva los ajustes tipográficos precisos', () => {
    const aplicar = vi.fn()
    render(<BarraTipografiaStudio actual={{}} aplicar={aplicar} fragmento={false} />)
    fireEvent.click(screen.getByRole('button', { name: /^Fuente:/ }))
    const georgia = screen.getByRole('button', { name: 'Georgia' })
    expect(georgia.style.fontFamily).toContain('Georgia')
    fireEvent.click(georgia)
    expect(aplicar).toHaveBeenCalledWith('fuente', 'Georgia')
    fireEvent.click(screen.getByRole('button', { name: 'Negrita' }))
    expect(aplicar).toHaveBeenCalledWith('peso', 700)
    fireEvent.click(screen.getByRole('button', { name: 'Centrar texto' }))
    expect(aplicar).toHaveBeenCalledWith('alineacion', 'centro')
    fireEvent.click(screen.getByRole('button', { name: 'Ajustes precisos' }))
    fireEvent.change(screen.getByLabelText('Interlineado'), { target: { value: '1.5' } })
    expect(aplicar).toHaveBeenCalledWith('interlineado', 1.5)
  })
})

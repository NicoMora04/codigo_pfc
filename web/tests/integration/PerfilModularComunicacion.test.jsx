import { describe,it,expect,vi } from 'vitest'
import { render,screen,fireEvent,within,waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RenderizadorModular from '../../src/components/perfiles/modular/RenderizadorModular.jsx'
import { crearDocumento,nuevoBloque } from '../../src/components/perfiles/modular/modelo.js'
vi.mock('../../src/config/env.js',()=>({API_URL:'/api',BACKEND_URL:''}))
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222'
const doc=()=>crearDocumento('libre',{nombre_visible:'Organización de prueba',descripcion_publica:null})
function add(d,t,c={},estilo={}){const x=nuevoBloque(t,d.bloques.length);Object.assign(x,{contenido:{...x.contenido,...c},estilo});d.bloques.push(x);return x}
function img(d,id=a,alt='Fotografía propia',visible=true){d.imagenes.push({id_recurso:id,tipo:'GALERIA',texto_alternativo:alt,orden:d.imagenes.length,visible})}
const mount=(d,props={})=>render(<MemoryRouter><RenderizadorModular documento={d} {...props}/></MemoryRouter>)
describe('MF04.7.C.3 — multimedia y comunicación',()=>{
 it('imagen con pie independiente del texto alternativo y proporción',()=>{const d=doc();img(d);add(d,'IMAGEN',{imagen:a,pie:'Pie visible',proporcion:'panoramica'});const {container}=mount(d);expect(container.querySelector('.mp-ratio-panoramica')).toBeTruthy();expect(screen.getByText('Pie visible')).toBeInTheDocument();expect(screen.getByAltText('Fotografía propia')).toHaveAttribute('src',`/api/public/perfiles/recursos/${a}`);expect(screen.queryByText('Fotografía propia')).not.toBeInTheDocument()})
 it('imagen antigua admite ausencia de pie y proporción',()=>{const d=doc();img(d);const x=add(d,'IMAGEN',{imagen:a});delete x.contenido.pie;delete x.contenido.proporcion;const {container}=mount(d);expect(container.querySelector('.mp-ratio-original')).toBeTruthy()})
 it('imagen y texto conservan resolución privada y distribución',()=>{const d=doc();img(d);add(d,'IMAGEN_TEXTO',{imagen:a,texto:'Texto propio'},{distribucion:'imagen_izquierda'});const {container}=mount(d,{modo:'previa',resolverImagen:()=> 'blob:privada'});expect(container.querySelector('.mp-media-editorial.mp-imagen_izquierda')).toBeTruthy();expect(screen.getByAltText('Fotografía propia')).toHaveAttribute('src','blob:privada')})
 it('galería amplía, navega por teclado y restaura foco al cerrar',async()=>{const d=doc();img(d);img(d,b,'Segunda foto');add(d,'GALERIA',{imagenes:[a,b]});mount(d);const origen=screen.getByRole('button',{name:'Ampliar fotografía 1'});origen.focus();fireEvent.click(origen);const visor=screen.getByRole('dialog',{name:'Fotografía ampliada'});expect(within(visor).getByAltText('Fotografía propia')).toBeInTheDocument();fireEvent.keyDown(within(visor).getByRole('button',{name:/Cerrar/}),{key:'ArrowRight'});expect(within(visor).getByAltText('Segunda foto')).toBeInTheDocument();fireEvent.click(within(visor).getByRole('button',{name:'Anterior'}));expect(within(visor).getByAltText('Fotografía propia')).toBeInTheDocument();expect(within(visor).queryByText('1 / 2')).not.toBeInTheDocument();fireEvent.keyDown(visor,{key:'Escape'});expect(screen.queryByRole('dialog',{name:'Fotografía ampliada'})).not.toBeInTheDocument();await waitFor(()=>expect(origen).toHaveFocus())})
 it('galería excluye imágenes ocultas y amplía directamente en edición',()=>{
   const d=doc(); img(d); img(d,b,'Oculta',false); const x=add(d,'GALERIA',{imagenes:[a,b]});
   const seleccionar=vi.fn(), onFoto=vi.fn();
   mount(d,{modo:'edicion',resolverImagen:()=> 'blob:privada',onSeleccionar:seleccionar,onFoto});
   expect(screen.queryByAltText('Oculta')).not.toBeInTheDocument();
   const miniatura=screen.getByRole('button',{name:'Ampliar fotografía 1'});
   expect(miniatura.querySelector('span')).toBeNull();
   fireEvent.click(within(miniatura).getByAltText('Fotografía propia'));
   expect(seleccionar).toHaveBeenCalledWith(x.id);
   expect(screen.getByRole('dialog',{name:'Fotografía ampliada'})).toBeInTheDocument();
   expect(onFoto).not.toHaveBeenCalled();
   fireEvent.click(screen.getByRole('button',{name:'Cerrar fotografía'}));
   fireEvent.click(screen.getByRole('button',{name:'Editar fotografía 1'}));
   expect(onFoto).toHaveBeenCalledWith(expect.objectContaining({bloque:x.id,campo:'galeria',indice:0,anterior:a}));
 })
 it.each(['publico','preview','edicion'])('YouTube se muestra directamente sin reproducción automática (%s)',modo=>{
   const d=doc();add(d,'VIDEO',{url:'https://youtu.be/abcdefghijk?autoplay=1'});mount(d,{modo});
   const iframe=screen.getByTitle('Video');
   expect(iframe).toHaveAttribute('src','https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=0');
   expect(iframe).toHaveAttribute('sandbox');
   expect(iframe).toHaveAttribute('loading','lazy');
   expect(screen.queryByRole('button',{name:'Cargar video'})).not.toBeInTheDocument();
 })
 it('Vimeo utiliza origen fijo y el video se puede editar desde el lienzo',()=>{
   const d=doc();const x=add(d,'VIDEO',{url:'https://vimeo.com/123456'});const editarVideo=vi.fn();
   const p=mount(d,{modo:'edicion',edicionBasica:{editarVideo,seleccionar:vi.fn(),cambiarTexto:vi.fn()}});
   expect(screen.getByTitle('Video')).toHaveAttribute('src','https://player.vimeo.com/video/123456?dnt=1&autoplay=0');
   fireEvent.click(screen.getByRole('button',{name:'Editar video'}));expect(editarVideo).toHaveBeenCalledWith(x.id);
   p.unmount();x.contenido.url='';const {container}=mount(d,{modo:'edicion'});
   expect(container.querySelector('iframe')).toBeNull();
   expect(screen.getByText(/Agregá un video desde tu computadora/)).toBeInTheDocument();
 })
 it('video de origen no autorizado no crea reproductor ni enlace',()=>{const d=doc();add(d,'VIDEO',{url:'https://youtube.com.evil.test/watch?v=abcdefghijk'});const {container}=mount(d);expect(container.querySelector('iframe')).toBeNull();expect(screen.queryByRole('link')).not.toBeInTheDocument()})
 it('noticias conservan fecha, fotografía y enlace seguro',()=>{const d=doc();img(d);add(d,'ACTUALIDAD',{items:[{titulo:'Noticia propia',fecha:'2026-12-12',texto:'Contenido',imagen:a,enlace:'https://example.org/noticia'}]});mount(d);expect(screen.getByRole('heading',{name:'Noticia propia'})).toBeInTheDocument();expect(screen.getByText('2026-12-12')).toBeInTheDocument();expect(screen.getByRole('link',{name:/Leer más/})).toHaveAttribute('rel','noopener noreferrer');expect(screen.getByAltText('Fotografía propia')).toBeInTheDocument()})
 it('testimonios muestran cita y cargo opcional sin inventar fotografías',()=>{const d=doc();add(d,'TESTIMONIOS',{items:[{nombre:'Ana',texto:'Mi experiencia',imagen:null,cargo:'Voluntaria'},{nombre:'Luis',texto:'Otro relato',imagen:null}]});const {container}=mount(d);expect(container.querySelectorAll('blockquote')).toHaveLength(2);expect(screen.getByText('Voluntaria')).toBeInTheDocument();expect(screen.queryByRole('img')).not.toBeInTheDocument()})
 it('FAQ comienza cerrada y permite abrir sin navegación',()=>{const d=doc();add(d,'FAQ',{items:[{pregunta:'¿Cómo participar?',respuesta:'Consultar oportunidades'}]});const {container}=mount(d);const details=container.querySelector('details');expect(details.open).toBe(false);fireEvent.click(screen.getByText('¿Cómo participar?'));expect(details.open).toBe(true);expect(screen.getByText('Consultar oportunidades')).toBeInTheDocument()})
 it('enlaces HTTPS y texto literal sin insertar HTML',()=>{const d=doc();add(d,'ENLACES',{items:[{titulo:'<b>Recurso</b>',url:'https://example.org'},{titulo:'Inseguro',url:'javascript:alert(1)'}]});const {container}=mount(d);expect(screen.getByRole('link',{name:/Recurso/})).toHaveAttribute('href','https://example.org/');expect(screen.queryByText('Inseguro')).not.toBeInTheDocument();expect(container.querySelector('b')).toBeNull()})
})


describe('WEB-09C.23 — álbum y acciones individuales', () => {
  it('el álbum permite abrir directamente una foto posterior y navegar sin contador', () => {
    const d = doc(); img(d); img(d,b,'Segunda foto'); add(d,'GALERIA',{imagenes:[a,b]},{distribucion:'album'});
    const {container} = mount(d);
    const album = container.querySelector('.mp-album');
    expect(album.querySelectorAll('.mp-album-back')).toHaveLength(1);
    fireEvent.click(within(album).getByRole('button',{name:'Siguiente'}));
    expect(within(album.querySelector('.mp-album-front')).getByAltText('Segunda foto')).toBeInTheDocument();
    fireEvent.click(within(album.querySelector('.mp-album-back')).getByRole('button',{name:'Ampliar fotografía 1'}));
    const visor = screen.getByRole('dialog',{name:'Fotografía ampliada'});
    expect(within(visor).getByAltText('Fotografía propia')).toBeInTheDocument();
    expect(within(visor).queryByText('1 / 2')).not.toBeInTheDocument();
  });
  it('las acciones de quitar foto y tarjeta se envían al editor y no al perfil público', () => {
    const d = doc(); img(d); const gal = add(d,'GALERIA',{imagenes:[a]});
    const testimonio = add(d,'TESTIMONIOS',{items:[{nombre:'Ana',texto:'Mi experiencia',imagen:null,cargo:''}]});
    const operarGaleria = vi.fn(), operarItem = vi.fn();
    const edicionBasica = {operarGaleria,operarItem,editarItem:vi.fn(),agregarItem:vi.fn(),seleccionar:vi.fn()};
    mount(d,{modo:'edicion',resolverImagen:()=> 'blob:privada',edicionBasica});
    fireEvent.click(screen.getByRole('button',{name:'Quitar fotografía 1'}));
    fireEvent.click(screen.getByRole('button',{name:'Quitar tarjeta 1'}));
    expect(operarGaleria).toHaveBeenCalledWith(gal.id,'eliminar',a);
    expect(operarItem).toHaveBeenCalledWith(testimonio.id,'eliminar',0);
  });
});


describe('WEB-09C.24 — video propio', () => {
  it.each(['publico','preview','edicion'])('reproductor nativo con controles (%s)', modo => {
    const d = doc()
    d.imagenes.push({ id_recurso: a, tipo: 'VIDEO', texto_alternativo: 'Video', orden: 0, visible: true })
    add(d, 'VIDEO', { archivo: a })
    const {container} = mount(d, { modo, resolverImagen: () => 'blob:video' })
    const video = container.querySelector('video')
    expect(video).toHaveAttribute('src', modo === 'publico' ? `/api/public/perfiles/recursos/${a}` : 'blob:video')
    expect(video).toHaveAttribute('controls')
    expect(video).not.toHaveAttribute('autoplay')
    expect(container.querySelector('iframe')).toBeNull()
  })
  it('no usa recursos que no son videos', () => {
    const d = doc(); img(d); add(d, 'VIDEO', { archivo: a })
    const {container} = mount(d)
    expect(container.querySelector('video')).toBeNull()
  })
})

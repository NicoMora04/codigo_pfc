import {it,expect} from 'vitest'
import {render,screen,within,fireEvent} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import ConstructorStudio from '../../src/components/perfiles/studio/ConstructorStudio.jsx'
import {crearDocumento,nuevoBloque} from '../../src/components/perfiles/modular/modelo.js'
const ids=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333']
it('biblioteca sin asignaciones; elección contextual y selección de logo sin volver a subir',()=>{
 const d=crearDocumento('impacto',{nombre_visible:'Prueba',descripcion_publica:'Descripción'});
 d.bloques.push(nuevoBloque('GALERIA',d.bloques.length));
 d.imagenes=ids.map((id,i)=>({id_recurso:id,tipo:'GALERIA',visible:i!==0,orden:i,texto_alternativo:`Foto ${i+1}`}));
 render(<MemoryRouter><ConstructorStudio documento={d} demo resolverImagen={id=>`blob:${id}`}/></MemoryRouter>);
 fireEvent.click(screen.getByRole('button',{name:'Avanzada'}));
 const panel=screen.getByRole('complementary',{name:'Propiedades del bloque'}), lienzo=screen.getByRole('region',{name:'Lienzo del perfil'});
 fireEvent.click(within(lienzo).getByRole('button',{name:'Imágenes'}));
 expect(within(panel).getByLabelText('Agregar imagen')).toBeInTheDocument();
 expect(within(panel).queryByRole('button',{name:'Usar como portada'})).toBeNull();
 const portada=lienzo.querySelector('.mp-type-portada');
 fireEvent.click(within(portada).getByRole('button',{name:'Añadir imagen'}));
 const dialogo=screen.getByRole('dialog',{name:'Elegir fotografía'});
 fireEvent.click(within(dialogo).getByRole('button',{name:/Foto 1/}));
 expect(lienzo.querySelector('.mp-hero-photo')).toHaveAttribute('src',`blob:${ids[0]}`);
 fireEvent.click(within(portada).getByRole('button',{name:'Cambiar imagen'}));
 const edicion=screen.getByRole('dialog',{name:'Elegir fotografía'});
 expect(within(edicion).getByRole('button',{name:'Cargar nueva fotografía'})).toBeInTheDocument();
 fireEvent.click(within(edicion).getByRole('button',{name:/Mis imágenes/}));
 fireEvent.click(within(edicion).getByRole('button',{name:'Foto 2'}));
 expect(lienzo.querySelector('.mp-hero-photo')).toHaveAttribute('src',`blob:${ids[1]}`);
 fireEvent.click(within(lienzo).getByRole('button',{name:'Identidad'}));
 fireEvent.change(within(panel).getByRole('combobox',{name:'Logo institucional'}),{target:{value:ids[1]}});
 expect(lienzo.querySelector('.mp-hero-logo')).toHaveAttribute('src',`blob:${ids[1]}`);
 const galeria=lienzo.querySelector('.mp-type-galeria');
 fireEvent.click(within(galeria).getByRole('button',{name:/Añadir fotografía a la galería/}));
 fireEvent.click(within(screen.getByRole('dialog',{name:'Elegir fotografía'})).getByRole('button',{name:'Foto 3'}));
 expect(within(lienzo).getByAltText('Foto 3')).toHaveAttribute('src',`blob:${ids[2]}`);
})


it('quita una fotografía de portada sin eliminar su uso en galería y permite deshacer',()=>{
 const d=crearDocumento('libre',{nombre_visible:'Prueba',descripcion_publica:null});
 const portada=nuevoBloque('PORTADA',0), galeria=nuevoBloque('GALERIA',1);
 portada.contenido.imagen=ids[0]; galeria.contenido.imagenes=[ids[0]];
 d.bloques.push(portada,galeria);
 d.imagenes=[{id_recurso:ids[0],tipo:'GALERIA',visible:true,orden:0,texto_alternativo:'Foto compartida'}];
 render(<MemoryRouter><ConstructorStudio documento={d} demo resolverImagen={id=>`blob:${id}`}/></MemoryRouter>);
 const lienzo=screen.getByRole('region',{name:'Lienzo del perfil'});
 const p=lienzo.querySelector('.mp-type-portada');
 fireEvent.click(within(p).getByRole('button',{name:'Cambiar imagen'}));
 fireEvent.click(within(screen.getByRole('dialog',{name:'Elegir fotografía'})).getByRole('button',{name:'Quitar imagen'}));
 fireEvent.click(within(screen.getByRole('dialog',{name:'Quitar imagen'})).getByRole('button',{name:'Confirmar'}));
 expect(within(p).getByRole('button',{name:'Añadir imagen'})).toBeInTheDocument();
 expect(within(lienzo.querySelector('.mp-type-galeria')).getByAltText('Foto compartida')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Deshacer'}));
 expect(within(p).getByRole('button',{name:'Cambiar imagen'})).toHaveAttribute('src',`blob:${ids[0]}`);
})

it('quita un video desde el lienzo y permite deshacer',()=>{
 const d=crearDocumento('libre',{nombre_visible:'Prueba',descripcion_publica:null});
 const video=nuevoBloque('VIDEO',0);video.contenido.url='https://youtu.be/abcdefghijk';d.bloques.push(video);
 render(<MemoryRouter><ConstructorStudio documento={d} demo/></MemoryRouter>);
 const lienzo=screen.getByRole('region',{name:'Lienzo del perfil'});
 expect(within(lienzo).getByTitle('Video')).toBeInTheDocument();
 fireEvent.click(within(lienzo).getByRole('button',{name:'Editar video'}));
 fireEvent.click(within(screen.getByRole('dialog',{name:'Editar video'})).getByRole('button',{name:'Quitar video'}));
 fireEvent.click(within(screen.getByRole('dialog',{name:'Quitar video'})).getByRole('button',{name:'Confirmar'}));
 expect(within(lienzo).queryByTitle('Video')).not.toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:'Deshacer'}));
 expect(within(lienzo).getByTitle('Video')).toBeInTheDocument();
})

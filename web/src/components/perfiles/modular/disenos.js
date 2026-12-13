import { catalogo } from './modelo.js'
export const nombresDiseno={imagen_derecha:'Texto e imagen',imagen_izquierda:'Imagen y texto',panoramica:'Panorámica',editorial:'Editorial',centrada:'Centrada',fondo:'Imagen de fondo',vertical:'Listado / vertical',cuadricula:'Tarjetas / cuadrícula',destacado:'Destacado y secundarios',directorio:'Directorio',mosaico:'Mosaico',carrusel:'Carrusel horizontal',franja:'Franja de resultados',panel:'Panel dividido',acordeon:'Acordeón interactivo'}
export function disenoBloque(b,plantilla){
 const config=catalogo.bloques[b.tipo]?.disenos
 return (config?.opciones.includes(b.estilo?.distribucion)?b.estilo.distribucion:config?.predeterminados[plantilla]) || 'cuadricula'
}

// Columns are a count of repeated cards, not the structure of the entire page.
export function admiteColumnas(b,plantilla){return !!b&&['VALORES','AREAS','PROYECTOS','EQUIPO','OPORTUNIDADES','ACTUALIDAD','TESTIMONIOS','GALERIA','IMPACTO','CONTACTO','REDES_SOCIALES','ENLACES'].includes(b.tipo)&&disenoBloque(b,plantilla)==='cuadricula'}

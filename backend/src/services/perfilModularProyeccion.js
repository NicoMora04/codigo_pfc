'use strict';
const M=require('./perfilModularDocumento');
const D=require('./perfilVersionadoDocumento');
const E=require('./perfilVersionadoEdicion');
const {isDeepStrictEqual}=require('node:util');
const modular=d=>d?.formato==='MODULAR';
const ordenarImagenes=xs=>[...xs].sort((a,b)=>a.orden-b.orden||a.id_recurso.localeCompare(b.id_recurso));
// La FK de plantilla antigua sigue apuntando a una plantilla 1.0 de compatibilidad.
// El documento publicado es la única autoridad sobre la plantilla modular y sus bloques.
function proyeccion(d,plantillaLegada){M.validarDocumento(d);return {formato:'LEGADO',version_esquema:1,plantilla:plantillaLegada,identidad:d.identidad,contacto:d.contacto,tema:{},bloques:[],imagenes:ordenarImagenes(d.imagenes.filter(i=>i.tipo!=='VIDEO'))};}
function coincide(d,l){return isDeepStrictEqual(modular(d)?proyeccion(d,l.plantilla):d,l);}
function validar(d){return modular(d)?M.validarDocumento(d):D.validarLegado(d);}
function exigirLegado(d){if(modular(d))throw D.error(409,'Usá el contrato modular para editar esta página');return d;}
// No se eliminan referencias de bloques en silencio: el usuario debe desvincularlas primero.
function cambiarInventario(d,imagenes){return M.validarDocumento({...d,imagenes});}
function agregarImagen(d,t,id,alt){if(!E.tiposImagen.includes(t)||!D.uuid(id))throw D.error(400,'Imagen inválida');const xs=d.imagenes.filter(i=>t==='GALERIA'||i.tipo!==t);return cambiarInventario(d,[...xs,{id_recurso:id,tipo:t,texto_alternativo:E.texto(alt,255),orden:Math.max(-1,...xs.map(i=>i.orden))+1,visible:true}]);}
module.exports={agregarImagen,modular,proyeccion,coincide,validar,exigirLegado,cambiarInventario};

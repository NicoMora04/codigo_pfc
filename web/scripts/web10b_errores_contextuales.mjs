import test from 'node:test'
import assert from 'node:assert/strict'
import { contextoFoto, destinoError, errorOperacion } from '../src/components/perfiles/studio/erroresStudio.js'
const b = (id,tipo,contenido={}) => ({id,tipo,visible:true,contenido})
const documento = {bloques:[b('portada','PORTADA'),b('contacto','CONTACTO'),b('redes','REDES_SOCIALES'),b('columnas','COLUMNAS',{columnas:[[b('proyecto','PROYECTOS')],[]]})]}
test('localiza bloque anidado y tarjeta por su índice',()=>{
 const contexto={bloque:'proyecto',panel:'contenido',campo:'contenido.items.1.enlace'}
 assert.deepEqual(destinoError(documento,contexto),{...contexto,indice:1})
})
test('mapea identidad, contacto y redes a sus controles reales',()=>{
 assert.equal(destinoError(documento,{panel:'identidad',campo:'identidad.nombre_visible'}).campo,'contenido.titulo')
 assert.equal(destinoError(documento,{panel:'contacto',campo:'contacto.sitio_web_url'}).bloque,'contacto')
 assert.equal(destinoError(documento,{panel:'redes',campo:'contacto.redes_sociales.instagram'}).bloque,'redes')
 assert.equal(destinoError({bloques:[]},{panel:'identidad',campo:'identidad.nombre_visible'}).panel,'identidad')
})
test('no abre una sección inexistente ni inventa un origen',()=>{
 assert.equal(destinoError(documento,{bloque:'desconocido',panel:'contenido'}),null)
 assert.equal(destinoError(documento,null),null)
 assert.equal(destinoError({bloques:[]},{panel:'contacto',campo:'contacto.sitio_web_url'}),null)
 assert.equal(destinoError(documento,{panel:'identidad',campo:42}),null)
})
test('mantiene prioridad del servidor sobre el origen de carga, y no confunde fallos generales',()=>{
 const contexto={bloque:'proyecto',panel:'contenido',campo:'contenido.items.1.enlace'}, foto=contextoFoto({bloque:'portada',campo:'imagen'})
 assert.deepEqual(errorOperacion(Object.assign(Error('URL inválida'),{status:400,contexto}),foto).contexto,contexto)
 assert.deepEqual(errorOperacion(Object.assign(Error('Archivo inválido'),{status:413}),foto).contexto,foto)
 assert.equal(errorOperacion(Object.assign(Error('Conflicto'),{status:409}),foto).contexto,null)
 assert.equal(errorOperacion(Object.assign(Error('Servidor'),{status:503}),foto).contexto,null)
 assert.equal(errorOperacion(new TypeError('Failed to fetch'),foto).contexto,null)
 assert.equal(errorOperacion(Object.assign(Error('Guardar'),{status:400,sinContexto:true}),foto).contexto,null)
})
test('identifica objetivo de imagen en colección y galería',()=>{
 assert.equal(contextoFoto({bloque:'a',campo:'item',indice:2}).campo,'contenido.items.2.imagen')
 assert.equal(contextoFoto({bloque:'a',campo:'galeria'}).campo,'contenido.imagenes')
})

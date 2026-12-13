'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../src/services/perfilModularDocumento');
const id='11111111-1111-4111-8111-111111111111';
const doc=()=>M.crearDocumento('libre',{nombre_visible:'Prueba',descripcion_publica:null});
const foto=(visible=true)=>({id_recurso:id,tipo:'GALERIA',texto_alternativo:'Foto',orden:0,visible});
for(const tipo of ['SOBRE_NOSOTROS','HISTORIA','MISION','VISION']) test(`${tipo}: compatibilidad, referencia y consolidación`,()=>{const d=doc(),b=M.nuevoBloque(tipo);d.bloques.push(b);delete b.contenido.imagen;M.validarDocumento(d);b.contenido.imagen=id;assert.throws(()=>M.validarDocumento(d));d.imagenes=[foto()];assert.throws(()=>M.validarPropiedad(d,[]));assert.equal(M.consolidar(d,[id]).imagenes[0].id_recurso,id);d.imagenes[0].visible=false;assert.throws(()=>M.consolidar(d,[id]));});
test('Portada: cuatro variantes acotadas',()=>{const d=doc(),b=M.nuevoBloque('PORTADA');d.bloques.push(b);for(const distribucion of ['fondo','imagen_izquierda','imagen_derecha','vertical']){b.estilo={distribucion};M.validarDocumento(d);}b.estilo={distribucion:'css arbitrario'};assert.throws(()=>M.validarDocumento(d));});

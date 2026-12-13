'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/services/perfilModularDocumento');
const { randomUUID } = require('node:crypto');
const identidad = { nombre_visible: 'Organización de prueba', descripcion_publica: null };
const doc = () => M.crearDocumento('libre', identidad);
const invalid = e => e.status === 400;
function agregar(d, tipo, contenido, estilo = {}) {
  const b = M.nuevoBloque(tipo, d.bloques.length);
  Object.assign(b, {contenido: {...b.contenido, ...contenido}, estilo});
  d.bloques.push(b); return b;
}
function recurso(d, visible = true) {
  const id = randomUUID();
  d.imagenes.push({id_recurso:id,tipo:'GALERIA',texto_alternativo:null,orden:d.imagenes.length,visible});
  return id;
}
const iniciativa = (imagen=null, enlace='') => ({titulo:'Proyecto propio',texto:'Descripción',imagen,enlace});
const miembro = (imagen=null) => ({nombre:'Persona',cargo:'Coordinación',texto:'Descripción',imagen});
test('C2-U01 equipo: foto opcional, propiedad y referencias', () => {
  const d=doc(),id=recurso(d); agregar(d,'EQUIPO',{items:[miembro(id),miembro()]});
  assert.equal(M.validarDocumento(d),d);
  assert.throws(()=>M.validarPropiedad(d,[]),invalid);
  assert.equal(M.consolidar(d,[id]).imagenes[0].id_recurso,id);
});
test('C2-U02 áreas y proyectos: enlace HTTPS e imagen propia', () => {
  const d=doc(),id=recurso(d); agregar(d,'AREAS',{items:[iniciativa()]});
  const b=agregar(d,'PROYECTOS',{items:[iniciativa(id,'https://example.org/proyecto')]});
  assert.equal(M.validarDocumento(d),d); b.contenido.items[0].enlace='javascript:alert(1)';
  assert.throws(()=>M.validarDocumento(d),invalid);
});
test('C2-U03 impacto: valores definidos por la organización, sin estadísticas predeterminadas', () => {
  const d=doc(),b=agregar(d,'IMPACTO',{}); assert.deepEqual(b.contenido.items,[]);
  b.contenido.items=[{valor:'+1.200',unidad:'personas',etiqueta:'Participantes'}];
  assert.equal(M.consolidar(d,[]).bloques[0].contenido.items[0].valor,'+1.200');
  b.contenido.items[0].valor=1200; assert.throws(()=>M.validarDocumento(d),invalid);
});
test('C2-U04 oportunidades: límite y filtro estricto, no admite oportunidades inventadas', () => {
  const d=doc(),b=agregar(d,'OPORTUNIDADES',{limite:12,solo_disponibles:false});
  assert.equal(M.validarDocumento(d),d);b.contenido.limite=13; assert.throws(()=>M.validarDocumento(d),invalid);
  b.contenido.limite=6;b.contenido.items=[];assert.throws(()=>M.validarDocumento(d),invalid);
});
test('C2-U05 donaciones informativas y CTA con destinos permitidos', () => {
  const d=doc();agregar(d,'DONACIONES',{texto:'Acercá alimentos'});const b=agregar(d,'CTA',{texto:'Colaborá',boton:'Contactanos',destino:'contacto'});
  assert.equal(M.validarDocumento(d),d);b.contenido.destino='pago';assert.throws(()=>M.validarDocumento(d),invalid);
});
test('C2-U06 los siete bloques conservan estilo local en las cuatro plantillas', () => {
  for (const codigo of Object.keys(M.catalogo.plantillas)) {
    const d=M.crearDocumento(codigo,identidad);for(const tipo of ['EQUIPO','AREAS','PROYECTOS','OPORTUNIDADES','IMPACTO','DONACIONES','CTA']) agregar(d,tipo,{}, {columnas:2,distribucion:'vertical',color_primario:'#164C40'});
    assert.equal(M.validarDocumento(d),d);
  }
});
test('C2-U07 referencia oculta no se publica y bloque oculto conserva borrador', () => {
  const d=doc(),id=recurso(d,false),b=agregar(d,'PROYECTOS',{items:[iniciativa(id)]});agregar(d,'DONACIONES',{texto:'Información pública'});
  assert.throws(()=>M.consolidar(d,[id]),invalid);b.visible=false;
  assert.equal(M.consolidar(d,[id]).imagenes.length,0);assert.equal(d.imagenes.length,1);
});

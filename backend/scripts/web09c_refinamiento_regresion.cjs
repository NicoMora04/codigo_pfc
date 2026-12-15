'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { crearDocumento, nuevoBloque, validarDocumento, consolidar, catalogo } = require('../src/services/perfilModularDocumento');
const id = '11111111-1111-4111-8111-111111111111';
const otro = '22222222-2222-4222-8222-222222222222';
const recurso = (id_recurso, orden) => ({ id_recurso, orden, tipo:'GALERIA', visible:true, texto_alternativo:null });
const encuadre = recurso => ({ recurso, x:30, y:65, zoom:175, ajuste:'cover' });
const doc = () => crearDocumento('libre', { nombre_visible:'Organización', descripcion_publica:null });
const add = (d,tipo) => { const b = nuevoBloque(tipo,d.bloques.length); d.bloques.push(b); return b; };
test('encuadre por uso se conserva al consolidar y se depura si cambia la imagen', () => {
  const d = doc(), b = add(d,'PORTADA');
  d.imagenes = [recurso(id,0), recurso(otro,1)]; b.contenido.imagen = id;
  b.estilo.encuadres = { imagen:encuadre(id) };
  validarDocumento(d);
  assert.deepEqual(consolidar(d,[id,otro]).bloques[0].estilo.encuadres, b.estilo.encuadres);
  b.contenido.imagen = otro;
  assert.equal(consolidar(d,[id,otro]).bloques[0].estilo.encuadres, undefined);
});
test('encuadres rechazan valores arbitrarios, rutas y zoom fuera de rango', () => {
  const d = doc(), b = add(d,'PORTADA'); d.imagenes=[recurso(id,0)]; b.contenido.imagen=id;
  for (const campos of [{zoom:251},{x:-1},{ajuste:'url(x)'},{recurso:'arbitrario'},{css:'x'}]) {
    b.estilo.encuadres={imagen:{...encuadre(id),...campos}};
    assert.throws(()=>validarDocumento(d));
  }
  b.estilo.encuadres={'item.30':encuadre(id)}; assert.throws(()=>validarDocumento(d));
});
test('todos los carruseles autorizados validan y se publican sin modificar el contenido', () => {
  for (const [tipo,def] of Object.entries(catalogo.bloques)) {
    for (const layout of def.disenos?.opciones.filter(x=>x.startsWith('carrusel')) || []) {
      const d=doc(), b=add(d,tipo); b.estilo.distribucion=layout;
      b.estilo.carrusel={flechas:true,indicador:false,separacion:22,saturacion:false};
      validarDocumento(d);
      const publicado=consolidar(d,[]).bloques[0];
      assert.deepEqual(publicado.contenido,b.contenido);
      assert.deepEqual(publicado.estilo,b.estilo);
    }
  }
});
test('rechaza configuración de carrusel fuera de rango y sección incompatible', () => {
  const d=doc(), b=add(d,'AREAS'); b.estilo.distribucion='carrusel';
  for(const config of [{separacion:100},{flechas:'true'},{css:'arbitrario'}]) {b.estilo.carrusel=config;assert.throws(()=>validarDocumento(d));}
  b.estilo.carrusel={}; const c=add(d,'CONTACTO');c.estilo.carrusel={flechas:true};assert.throws(()=>validarDocumento(d));
});
test('unificar selectivamente conserva color de texto, contenido, distribución y encuadres', async () => {
  const { unificarPagina } = await import('../../web/src/components/perfiles/studio/unificarEstilos.js');
  const d=doc(), b=add(d,'AREAS'); b.estilo={tipografia:'serif',radio:9,distribucion:'carrusel',encuadres:{imagen:encuadre(id)},textos:{titulo:{base:{color:'#123456',tamano:30},fragmentos:[{inicio:0,fin:2,estilo:{color:'#ABCDEF',peso:700}}]}}};
  const original=structuredClone(b.contenido);unificarPagina(d,['tipografia']);
  assert.equal(b.estilo.tipografia,undefined);assert.deepEqual(b.estilo.textos.titulo.base,{color:'#123456'});assert.equal(b.estilo.textos.titulo.fragmentos[0].estilo.peso,undefined);
  unificarPagina(d,['colores','apariencia']);assert.equal(b.estilo.textos,undefined);assert.equal(b.estilo.radio,undefined);assert.equal(b.estilo.distribucion,'carrusel');assert.equal(b.estilo.encuadres.imagen.zoom,175);assert.deepEqual(b.contenido,original);
});
test('los encuadres se leen únicamente para la referencia actual', async () => {
  const { leerEncuadre, estiloEncuadre, limpiarEncuadres } = await import('../../web/src/components/perfiles/modular/encuadres.js');
  const d=doc(), b=add(d,'PORTADA'); b.contenido.imagen=id; b.estilo.encuadres={imagen:encuadre(id)};
  assert.equal(leerEncuadre(b,{campo:'imagen'},id).zoom,175);assert.equal(leerEncuadre(b,{campo:'imagen'},otro),null);
  assert.match(estiloEncuadre(encuadre(id)).objectViewBox,/^inset\(/);
  b.contenido.imagen=otro;limpiarEncuadres(d.bloques);assert.equal(b.estilo.encuadres,undefined);
});

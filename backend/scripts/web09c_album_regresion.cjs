'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { crearDocumento, nuevoBloque, validarDocumento, consolidar, catalogo } = require('../src/services/perfilModularDocumento');
const a = '11111111-1111-4111-8111-111111111111';
const b = '22222222-2222-4222-8222-222222222222';
const doc = () => crearDocumento('libre', { nombre_visible:'Organización', descripcion_publica:null });
const recurso = (id_recurso, orden) => ({ id_recurso, orden, tipo:'GALERIA', visible:true, texto_alternativo:null });
const encuadre = recurso => ({ recurso, x:30, y:65, zoom:175, ajuste:'cover' });
const galeria = d => { const g = nuevoBloque('GALERIA',0); d.bloques.push(g); d.imagenes=[recurso(a,0),recurso(b,1)]; g.contenido.imagenes=[a,b]; g.estilo={distribucion:'album',encuadres:{[`galeria.${a}`]:encuadre(a),[`galeria.${b}`]:encuadre(b)}}; return g; };
test('el álbum valida y se conserva en publicación con sus fotografías y encuadres', () => {
  const d=doc(), g=galeria(d); validarDocumento(d);
  const publicado=consolidar(d,[a,b]).bloques[0]; assert.deepEqual(publicado.estilo,g.estilo); assert.deepEqual(publicado.contenido,g.contenido);
});
test('álbum solo permitido en galería', () => {
  for (const [tipo,def] of Object.entries(catalogo.bloques)) {
    if (tipo==='GALERIA') continue;
    assert.ok(!def.disenos?.opciones.includes('album'));
    const d=doc(), g=nuevoBloque(tipo,0); g.estilo.distribucion='album'; d.bloques.push(g); assert.throws(()=>validarDocumento(d));
  }
});
test('mover una foto mantiene su encuadre ligado al recurso', async () => {
  const { operarFotoGaleria } = await import('../../web/src/components/perfiles/studio/coleccionesBasicas.js');
  const d=doc(), g=galeria(d), antes=structuredClone(g.estilo.encuadres); operarFotoGaleria(g,'bajar',a);
  assert.deepEqual(g.contenido.imagenes,[b,a]); assert.deepEqual(g.estilo.encuadres,antes); validarDocumento(d);
  operarFotoGaleria(g,'bajar',a); assert.deepEqual(g.contenido.imagenes,[b,a]);
});
test('quitar una foto no borra el recurso ni los encuadres restantes', async () => {
  const { operarFotoGaleria } = await import('../../web/src/components/perfiles/studio/coleccionesBasicas.js');
  const d=doc(), g=galeria(d); const otra=nuevoBloque('GALERIA',1); otra.contenido.imagenes=[a]; d.bloques.push(otra);
  operarFotoGaleria(g,'eliminar',a); assert.deepEqual(g.contenido.imagenes,[b]); assert.deepEqual(otra.contenido.imagenes,[a]); assert.equal(d.imagenes.length,2);
  assert.equal(g.estilo.encuadres[`galeria.${a}`],undefined); assert.deepEqual(g.estilo.encuadres[`galeria.${b}`],encuadre(b)); validarDocumento(d);
  assert.throws(()=>operarFotoGaleria(g,'eliminar',a));
});
test('eliminar un elemento desplaza sus estilos y encuadres de forma consistente', async () => {
  const { operarTarjeta } = await import('../../web/src/components/perfiles/studio/coleccionesBasicas.js');
  const d=doc(), g=nuevoBloque('PROYECTOS',0); d.bloques.push(g); d.imagenes=[recurso(a,0),recurso(b,1)];
  g.contenido.items=[{titulo:'Uno',texto:'',imagen:a,enlace:''},{titulo:'Dos',texto:'',imagen:b,enlace:''}];
  g.estilo={encuadres:{'item.0':encuadre(a),'item.1':encuadre(b)},textos:{'contenido.items.0.titulo':{base:{tamano:24}},'contenido.items.1.titulo':{base:{tamano:30}}}};
  operarTarjeta(g,'eliminar',0); assert.equal(g.contenido.items[0].titulo,'Dos'); assert.equal(g.estilo.textos['contenido.items.0.titulo'].base.tamano,30); assert.deepEqual(g.estilo.encuadres,{'item.0':encuadre(b)}); validarDocumento(d);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/services/perfilModularDocumento');
const doc = () => M.crearDocumento('libre', {nombre_visible:'Organización de prueba',descripcion_publica:null});
const agregar = (d,tipo) => {const b=M.nuevoBloque(tipo,d.bloques.length);d.bloques.push(b);return b;};
const item = (enlace='') => ({titulo:'Proyecto',texto:'Texto',imagen:null,enlace});
const comprobar = (fn, contexto, mensaje) => assert.throws(fn,e=>{assert.equal(e.status,400);if(mensaje)assert.equal(e.message,mensaje);assert.deepEqual(e.contexto,contexto);return true;});
test('localiza la segunda tarjeta con URL inválida sin confundirla con la sección anterior',()=>{
 const d=doc();agregar(d,'TEXTO');const b=agregar(d,'PROYECTOS');b.contenido.items.push(item(),item('no-es-url'));
 comprobar(()=>M.validarDocumento(d),{bloque:b.id,panel:'contenido',campo:'contenido.items.1.enlace'},'URL inválida');
 b.contenido.items[1].enlace='https://example.org';assert.equal(M.validarDocumento(d),d);
});
test('localiza un bloque anidado dentro de columnas',()=>{
 const d=doc(), c=agregar(d,'COLUMNAS'),b=M.nuevoBloque('AREAS',0);c.contenido.columnas[1].push(b);b.contenido.items.push(item('http://example.org'));
 comprobar(()=>M.validarDocumento(d),{bloque:b.id,panel:'contenido',campo:'contenido.items.0.enlace'},'URL no admitida');
});
test('identifica correo, teléfono, sitio web y redes en los datos compartidos',()=>{
 for(const [campo,valor,mensaje] of [['email_contacto_publico','no-email','Correo inválido'],['telefono_contacto_publico','abc','Teléfono inválido'],['sitio_web_url','sin-url','URL inválida']]){
  const d=doc();d.contacto[campo]=valor;comprobar(()=>M.validarDocumento(d),{panel:'contacto',campo:`contacto.${campo}`},mensaje);
 }
 const d=doc();d.contacto.redes_sociales.instagram='sin-url';comprobar(()=>M.validarDocumento(d),{panel:'redes',campo:'contacto.redes_sociales.instagram'},'URL inválida');
});
test('distingue el estilo local del tema global',()=>{
 const d=doc();const b=agregar(d,'TEXTO');b.estilo.radio=99;
 comprobar(()=>M.validarDocumento(d),{bloque:b.id,panel:'seccion',campo:'estilo.radio'});
 delete b.estilo.radio;d.tema.espaciado=999;comprobar(()=>M.validarDocumento(d),{bloque:null,panel:'apariencia',campo:'tema.espaciado'});
});
test('valida el enlace de video y referencias multimedia',()=>{
 const d=doc();const b=agregar(d,'VIDEO');b.contenido.url='https://example.org/video';
 comprobar(()=>M.validarDocumento(d),{bloque:b.id,panel:'contenido',campo:'contenido.url'},'Proveedor de video no admitido');
 b.contenido.url='';b.contenido.archivo='11111111-1111-4111-8111-111111111111';comprobar(()=>M.validarDocumento(d),{bloque:b.id,panel:'contenido',campo:'contenido.archivo'},'Referencia multimedia inválida');
});
test('publicar sin nombre remite a identidad y no modifica el borrador',()=>{
 const d=doc();d.identidad.nombre_visible=null;agregar(d,'TEXTO');const antes=structuredClone(d);
 comprobar(()=>M.consolidar(d,[]),{panel:'identidad',campo:'identidad.nombre_visible'},'Falta nombre público');assert.deepEqual(d,antes);
});
test('los errores sin ubicación identificable siguen siendo generales',()=>{
 const d=doc();d.version_esquema=999;comprobar(()=>M.validarDocumento(d),undefined,'Esquema modular incompatible');
});
test('mantiene las cuatro plantillas y las publicaciones válidas',()=>{
 for(const codigo of Object.keys(M.catalogo.plantillas)){
  const d=M.crearDocumento(codigo,{nombre_visible:'Prueba',descripcion_publica:null});if(!d.bloques.length)agregar(d,'TEXTO');
  assert.equal(M.validarDocumento(d),d);assert.equal(M.consolidar(d,[]).identidad.nombre_visible,'Prueba');
 }
});

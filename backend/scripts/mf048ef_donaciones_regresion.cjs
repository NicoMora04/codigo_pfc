const {test}=require('node:test');const a=require('node:assert/strict');const M=require('../src/services/perfilModularDocumento');
const crear=()=>{const d=M.crearDocumento('libre',{nombre_visible:'Organización de prueba',descripcion_publica:null});const b=M.nuevoBloque('DONACIONES');d.bloques=[b];return {d,b}};
test('EF-01 perfiles antiguos sin modo conservan contrato y publicación',()=>{const {d,b}=crear();b.contenido={texto:'Aportes'};a.deepEqual(M.consolidar(d,[]).bloques[0].contenido,b.contenido)});
test('EF-02 modos permitidos conservados al guardar y publicar',()=>{for(const modo of ['automatico','app','externo','contacto','informativo']){const {d,b}=crear();b.contenido.modo_donacion=modo;a.equal(M.consolidar(d,[]).bloques[0].contenido.modo_donacion,modo)}});
test('EF-03 modo arbitrario y campos de pago rechazados',()=>{const {d,b}=crear();b.contenido.modo_donacion='javascript:';a.throws(()=>M.validarDocumento(d),e=>e.status===400);b.contenido.modo_donacion='app';b.contenido.pago=100;a.throws(()=>M.validarDocumento(d),e=>e.status===400)});
test('EF-04 catálogos idénticos',()=>{a.deepEqual(M.catalogo,require('../../web/src/components/perfiles/modular/catalogo.json'))});

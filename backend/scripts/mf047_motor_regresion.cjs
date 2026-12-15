'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const M=require('../src/services/perfilModularDocumento');
const {crearDocumento,nuevoBloque,validarDocumento,validarPropiedad,cambiarPlantilla,consolidar,convertirLegado}=M;
const id='11111111-1111-4111-8111-111111111111',id2='22222222-2222-4222-8222-222222222222',id3='33333333-3333-4333-8333-333333333333';
const identidad={nombre_visible:'Organización de prueba',descripcion_publica:'Descripción de prueba'};
const d=()=>crearDocumento('libre',identidad);
const err=e=>e.status===400;
const imagen=(id,tipo='GALERIA',visible=true,orden=0)=>({id_recurso:id,tipo,texto_alternativo:null,orden,visible});
function agregar(doc,tipo,contenido={},visible=true){const b=nuevoBloque(tipo,doc.bloques.length);b.contenido={...b.contenido,...contenido};b.visible=visible;doc.bloques.push(b);return b;}
function legado(){return {formato:'LEGADO',version_esquema:1,plantilla:{id_plantilla:9,codigo:'clasica',version:'1.0'},identidad:{...identidad},contacto:{email_contacto_publico:null,telefono_contacto_publico:null,sitio_web_url:null,redes_sociales:{},horario_atencion:{}},tema:{},bloques:[{id:id3,tipo:'MISION',titulo:'Misión personalizada',contenido:{texto:'Contenido oculto'},orden:0,visible:false,estilo:{}}],imagenes:[imagen(id,'PORTADA'),imagen(id2,'GALERIA',true,1)]};}
test('B01 catálogo único: 28 tipos y cuatro plantillas, copia web idéntica',()=>{assert.equal(Object.keys(M.catalogo.bloques).length,28);assert.equal(Object.keys(M.catalogo.plantillas).length,4);assert.deepEqual(JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../web/src/components/perfiles/modular/catalogo.json'),'utf8')),M.catalogo);});
test('B02 configuraciones iniciales 8,7,8,0, sin datos inventados',()=>{for(const [k,n] of Object.entries({comunidad:8,impacto:7,institucional:8,libre:0})){const doc=crearDocumento(k);assert.equal(doc.bloques.length,n);assert.equal(doc.imagenes.length,0);assert.equal(doc.identidad.nombre_visible,null);assert.equal(validarDocumento(doc),doc);}});
test('B03 todos los 28 tipos tienen configuración inicial válida',()=>{for(const k of Object.keys(M.catalogo.bloques)){const doc=d();agregar(doc,k);validarDocumento(doc);}});
test('B04 cambiar plantilla conserva contenido, IDs y tema por defecto',()=>{const a=crearDocumento('comunidad',identidad);const n=cambiarPlantilla(a,'impacto');assert.deepEqual(n.bloques,a.bloques);assert.deepEqual(n.tema,a.tema);assert.equal(a.plantilla.codigo,'comunidad');assert.equal(n.plantilla.codigo,'impacto');assert.deepEqual(cambiarPlantilla(a,'impacto',{restablecerTema:true}).tema,M.catalogo.plantillas.impacto.tema);});
test('B05 bloques repetidos permitidos, IDs duplicados rechazados',()=>{const doc=d();agregar(doc,'TEXTO');agregar(doc,'TEXTO');validarDocumento(doc);doc.bloques[1].id=doc.bloques[0].id;assert.throws(()=>validarDocumento(doc),err);});
test('B06 orden explícito y visibilidad estricta',()=>{const a=d();agregar(a,'MISION').orden=2;assert.throws(()=>validarDocumento(a),err);a.bloques[0].orden=0;a.bloques[0].visible='true';assert.throws(()=>validarDocumento(a),err);});
test('B07 no admite datos protegidos ni prototipos arbitrarios',()=>{for(const f of [x=>x.identidad.cuit='123',x=>x.estado_publicacion='PUBLICADO',x=>x.tema.css='*{}',x=>x.contacto.redes_sociales=JSON.parse('{"__proto__":"https://example.com"}'),x=>agregar(x,'TEXTO',{html:'<script>'})]){const a=d();f(a);assert.throws(()=>validarDocumento(a),err);}});
test('B08 colores, espaciado, tipografías y estilo local acotados',()=>{for(const [k,v] of [['color_primario','url(x)'],['radio',100],['espaciado',-1],['tipografia','arbitraria']]){const a=d();a.tema[k]=v;assert.throws(()=>validarDocumento(a),err);}const a=d();agregar(a,'TEXTO').estilo={alineacion:'centro',columnas:2,opacidad:80};validarDocumento(a);});
test('B09 enlaces HTTPS sin credenciales y videos de proveedores admitidos',()=>{for(const url of ['javascript:alert(1)','http://example.com','https://a:b@example.com','https://example.com/video','https://youtube.com.evil.test/watch?v=12345678901']){const a=d();agregar(a,'VIDEO',{url});assert.throws(()=>validarDocumento(a),err);}for(const url of ['https://www.youtube.com/watch?v=12345678901','https://youtu.be/12345678901','https://vimeo.com/123456']){const a=d();agregar(a,'VIDEO',{url});validarDocumento(a);}});
test('B10 referencia multimedia debe estar en inventario y pertenecer al perfil',()=>{const a=d();agregar(a,'IMAGEN',{imagen:id});assert.throws(()=>validarDocumento(a),err);a.imagenes=[imagen(id)];validarDocumento(a);assert.throws(()=>validarPropiedad(a,[id2]),err);validarPropiedad(a,[id]);});
test('B11 columna permite composición e IDs únicos en todo el árbol',()=>{const a=d(),b=agregar(a,'COLUMNAS');b.contenido.columnas=[[nuevoBloque('TEXTO')],[nuevoBloque('MISION')]];validarDocumento(a);b.contenido.columnas[1][0].id=b.contenido.columnas[0][0].id;assert.throws(()=>validarDocumento(a),err);});
test('B12 columnas anidadas y límites de listas rechazados',()=>{const a=d();agregar(a,'COLUMNAS').contenido.columnas=[[nuevoBloque('COLUMNAS')],[]];assert.throws(()=>validarDocumento(a),err);const b=d();agregar(b,'FAQ',{items:Array.from({length:31},()=>({pregunta:'P',respuesta:'R'}))});assert.throws(()=>validarDocumento(b),err);});
test('B13 límite de cantidad y tamaño del documento',()=>{const a=d();for(let i=0;i<101;i++)agregar(a,'TEXTO');assert.throws(()=>validarDocumento(a),err);const b=d();for(let i=0;i<50;i++)agregar(b,'TEXTO',{texto:'á'.repeat(5000)}); // 500 kB más estructura; añadir hasta exceder
for(let i=0;i<4;i++)agregar(b,'TEXTO',{texto:'á'.repeat(5000)});assert.throws(()=>validarDocumento(b),err);});
test('B14 consolidación filtra ocultos y referencias no utilizadas sin alterar borrador',()=>{const a=d();a.imagenes=[imagen(id),imagen(id2,'GALERIA',true,1),imagen(id3,'LOGO',true,2)];agregar(a,'IMAGEN',{imagen:id});agregar(a,'IMAGEN',{imagen:id2},false);const copia=structuredClone(a),p=consolidar(a,[id,id2,id3]);assert.deepEqual(a,copia);assert.equal(p.bloques.length,1);assert.deepEqual(p.imagenes.map(i=>i.id_recurso),[id,id3]);});
test('B15 consolidación no publica vacío ni imágenes ocultas referenciadas',()=>{const a=d();assert.throws(()=>consolidar(a,[]),err);agregar(a,'SEPARADOR');assert.throws(()=>consolidar(a,[]),err);a.imagenes=[imagen(id,'GALERIA',false)];agregar(a,'IMAGEN',{imagen:id});assert.throws(()=>consolidar(a,[id]),err);});
test('B16 consolidación filtra hijos ocultos y renumera su orden',()=>{const a=d(),b=agregar(a,'COLUMNAS');b.contenido.columnas=[[{...nuevoBloque('TEXTO'),visible:false},nuevoBloque('MISION',1)],[]];const p=consolidar(a,[]);assert.equal(p.bloques[0].contenido.columnas[0].length,1);assert.equal(p.bloques[0].contenido.columnas[0][0].orden,0);});
test('B17 conversión clásica conserva identidad, ocultos, IDs y multimedia',()=>{const l=legado(),copia=structuredClone(l),a=convertirLegado(l);assert.equal(a.plantilla.codigo,'institucional');assert.deepEqual(a.identidad,l.identidad);assert.deepEqual(a.imagenes,l.imagenes);assert.equal(a.bloques.find(b=>b.id===id3).visible,false);assert.equal(a.bloques.find(b=>b.id===id3).titulo,'Misión personalizada');assert.equal(a.bloques.find(b=>b.tipo==='PORTADA').contenido.imagen,id);assert.deepEqual(a.bloques.find(b=>b.tipo==='GALERIA').contenido.imagenes,[id2]);assert.deepEqual(l,copia);});
test('B18 conversión comunidad y noticias con referencia propia',()=>{const l=legado();l.plantilla.codigo='comunidad';l.bloques[0]={...l.bloques[0],tipo:'ACTUALIDAD',visible:true,contenido:{items:[{titulo:'Noticia',imagen:'/uploads/perfiles/a.png'}]}};const a=convertirLegado(l,[{id_recurso:id2,url_legacy:'/uploads/perfiles/a.png'}]);assert.equal(a.plantilla.codigo,'comunidad');assert.equal(a.bloques.find(b=>b.tipo==='ACTUALIDAD').contenido.items[0].imagen,id2);});
test('B19 conversión rechaza incompatibilidades en lugar de descartar contenido',()=>{const a=legado();a.bloques[0].contenido.extra='dato';assert.throws(()=>convertirLegado(a),err);const b=legado();b.bloques[0].tipo='ACTUALIDAD';b.bloques[0].contenido={items:[{imagen:'https://example.com/a.png'}]};assert.throws(()=>convertirLegado(b),err);});
test('B20 no se acepta documento modular como documento legado',()=>{const D=require('../src/services/perfilVersionadoDocumento');assert.throws(()=>D.validarLegado(d()),e=>e.status===409);});

test('B21 admite los seis estilos de Studio y conserva la tipografía anterior', () => {
  for (const tipografia of ['sans', 'serif', 'humanista', 'editorial', 'geometrica', 'serena', 'system']) {
    const doc = d();
    doc.tema.tipografia = tipografia;
    const bloque = agregar(doc, 'TEXTO', { texto: 'Texto de prueba' });
    bloque.estilo = {
      tipografia,
      textos: { 'contenido.texto': { base: { fuente: 'DM Sans', tamano: 37 } } },
    };
    validarDocumento(doc);
    const publicado = consolidar(doc, []);
    assert.equal(publicado.tema.tipografia, tipografia);
    assert.deepEqual(publicado.bloques[0].estilo, bloque.estilo);
    bloque.estilo.tipografia = 'fuente-arbitraria';
    assert.throws(() => validarDocumento(doc), err);
    bloque.estilo.tipografia = tipografia;
    bloque.estilo.textos['contenido.texto'].base.fuente = 'fuente-arbitraria';
    assert.throws(() => validarDocumento(doc), err);
  }
});


test('B22 familias adicionales se validan y conservan al publicar', () => {
  for (const fuente of ['Lato', 'Montserrat', 'Poppins', 'Merriweather', 'Playfair Display', 'Roboto']) {
    const doc = d();
    const bloque = agregar(doc, 'TEXTO', { texto: 'Texto de prueba' });
    bloque.estilo = { textos: { 'contenido.texto': { base: { fuente } } } };
    validarDocumento(doc);
    assert.equal(consolidar(doc, []).bloques[0].estilo.textos['contenido.texto'].base.fuente, fuente);
  }
});

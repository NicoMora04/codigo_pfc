import { portadaPrincipal, contenidoPortada } from '../modular/identidadPortada.js'
import { nuevoBloque, catalogo } from '../modular/modelo.js'
export const copia = d => structuredClone(d)
export function localizar(bs,id){for(let i=0;i<bs.length;i++){const b=bs[i];if(b.id===id)return {lista:bs,i,b};if(b.tipo==='COLUMNAS')for(const col of b.contenido.columnas){const r=localizar(col,id);if(r)return r}}return null}
export function contar(bs){return bs.reduce((n,b)=>n+1+(b.tipo==='COLUMNAS'?b.contenido.columnas.reduce((s,c)=>s+contar(c),0):0),0)}
export function ordenar(bs){bs.forEach((b,i)=>{b.orden=i;if(b.tipo==='COLUMNAS')b.contenido.columnas.forEach(ordenar)});return bs}
function destino(d,id,col){if(!id)return d.bloques;const p=localizar(d.bloques,id);if(!p||p.b.tipo!=='COLUMNAS'||!p.b.contenido.columnas[col])throw Error('Columna no disponible');return p.b.contenido.columnas[col]}
function nuevoId(b){b.id=crypto.randomUUID();if(b.tipo==='COLUMNAS')b.contenido.columnas.flat().forEach(nuevoId);return b}
export function operar(d,op){const n=copia(d),r=op.id?localizar(n.bloques,op.id):null;let seleccionado=op.id||null;
 if(op.tipo==='agregar'){const lista=destino(n,op.padre,op.columna);if(op.padre&&op.bloque==='COLUMNAS')throw Error('No se permiten columnas anidadas');const b=nuevoBloque(op.bloque);lista.splice(op.indice??lista.length,0,b);seleccionado=b.id}
 else if(!r)throw Error('Bloque no encontrado');
 else if(op.tipo==='duplicar'){const b=nuevoId(copia(r.b));r.lista.splice(r.i+1,0,b);seleccionado=b.id}
 else if(op.tipo==='eliminar'){r.lista.splice(r.i,1);seleccionado=null}
 else if(op.tipo==='visible')r.b.visible=!r.b.visible;
 else if(op.tipo==='mover'){const i=r.i+op.delta;if(i>=0&&i<r.lista.length){r.lista.splice(r.i,1);r.lista.splice(i,0,r.b)}}
 else if(op.tipo==='trasladar'){if(r.b.tipo==='COLUMNAS'&&op.padre)throw Error('No se permiten columnas anidadas');const lista=destino(n,op.padre,op.columna);let i=op.indice??lista.length;r.lista.splice(r.i,1);if(lista===r.lista&&i>r.i)i--;lista.splice(Math.max(0,i),0,r.b)}
 else if(op.tipo==='columnas'){if(r.b.tipo!=='COLUMNAS'||![2,3,4].includes(op.cantidad))throw Error('Cantidad inválida');const cols=r.b.contenido.columnas;if(cols.slice(op.cantidad).some(c=>c.length))throw Error('Mové los bloques de las columnas que querés eliminar primero');while(cols.length<op.cantidad)cols.push([]);cols.length=op.cantidad}
 else throw Error('Operación no admitida');
 ordenar(n.bloques);if(contar(n.bloques)>100)throw Error('Máximo de 100 bloques');return {documento:n,seleccionado}}
export function cambiar(d,id,fn){const n=copia(d);const b=localizar(n.bloques,id)?.b;if(!b)throw Error('Bloque no encontrado');fn(b);return n}
export const reglasTexto=['titulo','tituloOpcional','texto','textoOpcional','fecha'];
export function camposTexto(b){const out=['PORTADA','COLUMNAS','SEPARADOR','ESPACIO'].includes(b.tipo)?[]:[{ruta:'titulo',valor:b.titulo??'',label:'Título del bloque',max:150}];for(const [k,r] of Object.entries(catalogo.bloques[b.tipo].campos)){if(reglasTexto.includes(r))out.push({ruta:`contenido.${k}`,valor:b.contenido[k]??'',label:k,max:r==='fecha'?40:r.startsWith('titulo')?150:5000});else if(r.lista)(b.contenido[k]||[]).forEach((item,i)=>Object.entries(r.lista).forEach(([f,t])=>{if(reglasTexto.includes(t))out.push({ruta:`contenido.${k}.${i}.${f}`,valor:item[f]??'',label:`Elemento ${i+1} · ${{titulo:"Título",texto:"Descripción",nombre:"Nombre",cargo:"Cargo",fecha:"Fecha",pregunta:"Pregunta",respuesta:"Respuesta",valor:"Valor",etiqueta:"Etiqueta",unidad:"Unidad"}[f]||f}`,max:t==='fecha'?40:t.startsWith('titulo')?150:5000})}))}return out}
export function limpiarFormatos(b,prefijo){if(!b.estilo.textos)return;for(const k of Object.keys(b.estilo.textos))if(k===prefijo||k.startsWith(prefijo+'.'))delete b.estilo.textos[k]}
export function cambiarTexto(b,ruta,valor){const parts=ruta.split('.');let target=b;for(const p of parts.slice(0,-1))target=target[p];const anterior=target[parts.at(-1)]??'';target[parts.at(-1)]=valor;const f=b.estilo.textos?.[ruta];if(f?.fragmentos&&anterior!==valor){let ini=0;while(ini<anterior.length&&ini<valor.length&&anterior[ini]===valor[ini])ini++;let cola=0;while(cola<anterior.length-ini&&cola<valor.length-ini&&anterior[anterior.length-1-cola]===valor[valor.length-1-cola])cola++;const fin=anterior.length-cola,delta=valor.length-anterior.length;f.fragmentos=f.fragmentos.flatMap(r=>{if(r.fin<=ini)return [r];if(r.inicio>=fin)return [{...r,inicio:r.inicio+delta,fin:r.fin+delta}];const rs=[];if(r.inicio<ini)rs.push({...r,fin:ini});if(r.fin>fin)rs.push({...r,inicio:fin+delta,fin:r.fin+delta});return rs}).slice(0,64)}}
export function aplicarFragmento(fragmentos,rango,estilo){const otros=(fragmentos||[]).flatMap(x=>{if(x.fin<=rango.inicio||x.inicio>=rango.fin)return [x];const r=[];if(x.inicio<rango.inicio)r.push({...x,fin:rango.inicio});if(x.fin>rango.fin)r.push({...x,inicio:rango.fin});return r});if(Object.keys(estilo).length)otros.push({...rango,estilo});if(otros.length>64)throw Error('Máximo de 64 fragmentos por texto');return otros.sort((a,b)=>a.inicio-b.inicio)}
export function recursoEnUso(d,id){function usados(bs){return bs.some(b=>b.tipo==='COLUMNAS'?b.contenido.columnas.some(usados):Object.entries(catalogo.bloques[b.tipo].campos).some(([k,r])=>['recursoOpcional','videoRecursoOpcional'].includes(r)?b.contenido[k]===id:r==='recursos'?b.contenido[k].includes(id):typeof r==='object'&&b.contenido[k].some(item=>Object.entries(r.lista).some(([f,t])=>t==='recursoOpcional'&&item[f]===id))))}return usados(d.bloques)}

// Build a new structure without losing any existing block or its resource references.
export function trasladarDiseno(documento, base){
 const n=copia(documento), pendientes=[...n.bloques], salida=[];
 const limpiar=b=>{delete b.estilo.distribucion;if(b.tipo==='GALERIA')delete b.estilo.columnas;if(b.tipo==='COLUMNAS')b.contenido.columnas.flat().forEach(limpiar)};
 for(const bloque of base.bloques){const i=pendientes.findIndex(b=>b.tipo===bloque.tipo);salida.push(i>=0?pendientes.splice(i,1)[0]:copia(bloque))}
 // Never exceed the existing document limit. Prefer all original content over suggested empty sections.
 while(contar([...salida,...pendientes])>100){const i=salida.findLastIndex(b=>!documento.bloques.some(x=>x.id===b.id));if(i<0)throw Error('Máximo de 100 bloques');salida.splice(i,1)}
 const contacto=salida.findIndex(b=>b.tipo==='CONTACTO');salida.splice(contacto<0?salida.length:contacto,0,...pendientes);
 salida.forEach(limpiar);n.bloques=ordenar(salida);n.plantilla=copia(base.plantilla);n.tema=copia(base.tema);return n;
}
export function activarRecursos(documento, ids){
 for(const id of ids){const recurso=documento.imagenes.find(i=>i.id_recurso===id);if(!recurso)throw Error('La imagen no pertenece al borrador');recurso.visible=true}
}
export function seleccionarFoto(documento,objetivo,id){
 activarRecursos(documento,[id]);
 const b=localizar(documento.bloques,objetivo.bloque)?.b;
 if(objetivo.campo==='galeria'&&b?.contenido.imagenes?.includes(id)){
   if(objetivo.indice==null||b.contenido.imagenes[objetivo.indice]===id)return documento;
   throw Error('La imagen ya está en esta galería');
 }
 return asociarFoto(documento,objetivo,id);
}
export function referenciaVisible(d,id){
 const visibles=bs=>bs.filter(b=>b.visible).map(b=>b.tipo==='COLUMNAS'?{...b,contenido:{...b.contenido,columnas:b.contenido.columnas.map(visibles)}}:b);
 return recursoEnUso({...d,bloques:visibles(d.bloques)},id);
}
export function asociarFoto(documento, objetivo, id){
 const b=localizar(documento.bloques,objetivo.bloque)?.b;if(!b)throw Error('La sección ya no existe');
 const c=b.contenido, campos=catalogo.bloques[b.tipo].campos;
 if(objetivo.campo==='galeria'&&campos.imagenes==='recursos'){
  if(objetivo.indice==null){if(c.imagenes.length>=32)throw Error('La galería alcanzó su límite');c.imagenes.push(id)}else{if(c.imagenes[objetivo.indice]!==objetivo.anterior)throw Error('La fotografía cambió');c.imagenes[objetivo.indice]=id}
 }else if(objetivo.campo==='item'&&campos.items?.lista?.imagen==='recursoOpcional'&&c.items[objetivo.indice])c.items[objetivo.indice].imagen=id;
 else if(objetivo.campo==='imagen'&&campos.imagen==='recursoOpcional')c.imagen=id;
 else throw Error('La sección no admite esa fotografía');
 return documento;
}

// Keep the main cover and public directory identity in sync on explicit text edits.
// Older distinct values are not overwritten by opening the editor or styling a block.
export function editarPortadaPrincipal(d,id,fn){
 const b=localizar(d.bloques,id)?.b;
 if(!b)throw Error('Bloque no encontrado');
 if(b.tipo!=='PORTADA'||portadaPrincipal(d)?.id!==id){fn(b);return}
 const antes=contenidoPortada(d,b);
 const original={titulo:b.contenido.titulo,subtitulo:b.contenido.subtitulo};
 const formatos=JSON.stringify(b.estilo.textos||{});
 b.contenido.titulo=antes.titulo;b.contenido.subtitulo=antes.subtitulo;
 fn(b);
 for(const [campo,clave,max] of [['titulo','nombre_visible',150],['subtitulo','descripcion_publica',1000]]){
   if(b.contenido[campo]!==antes[campo]){
     if(b.contenido[campo].length>max)throw Error(`Máximo de ${max} caracteres para la identidad pública`);
     d.identidad[clave]=b.contenido[campo]||null;
   }else if(formatos===JSON.stringify(b.estilo.textos||{}))b.contenido[campo]=original[campo];
 }
}

// Explicit one-time alignment for older drafts that stored different identities.
export function unificarIdentidadPortada(d){
 const b=portadaPrincipal(d);if(!b)return;
 const c=contenidoPortada(d,b);
 if(c.titulo.length>150||c.subtitulo.length>1000)throw Error('Ajustá el título (150) o subtítulo (1000) antes de unificar la identidad.');
 d.identidad.nombre_visible=c.titulo||null;d.identidad.descripcion_publica=c.subtitulo||null;
}

// Detach a single use, never delete the shared resource or change its visibility.
export function quitarFoto(documento, objetivo, id) {
  const b = localizar(documento.bloques, objetivo.bloque)?.b
  if (!b || !id) throw Error('La fotografía ya no está disponible')
  const c = b.contenido
  const campos = catalogo.bloques[b.tipo].campos
  let clave
  if (objetivo.campo === 'galeria' && campos.imagenes === 'recursos') {
    if (c.imagenes[objetivo.indice] !== id) throw Error('La fotografía cambió')
    c.imagenes.splice(objetivo.indice, 1)
    clave = `galeria.${id}`
  } else if (objetivo.campo === 'item' && campos.items?.lista?.imagen === 'recursoOpcional') {
    if (c.items?.[objetivo.indice]?.imagen !== id) throw Error('La fotografía cambió')
    c.items[objetivo.indice].imagen = null
    clave = `item.${objetivo.indice}`
  } else if (objetivo.campo === 'imagen' && campos.imagen === 'recursoOpcional') {
    if (c.imagen !== id) throw Error('La fotografía cambió')
    c.imagen = null
    clave = 'imagen'
  } else throw Error('La sección no admite esa fotografía')
  if (b.estilo.encuadres) {
    delete b.estilo.encuadres[clave]
    if (!Object.keys(b.estilo.encuadres).length) delete b.estilo.encuadres
  }
  return documento
}

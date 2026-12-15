'use strict';
const { randomUUID } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const D = require('./perfilVersionadoDocumento');
const E = require('./perfilVersionadoEdicion');
const catalogo = require('../config/perfilModularCatalogo.json');
const { bloques: tipos, plantillas } = catalogo;
const MAX_BLOQUES = 100, MAX_IMAGENES = 64, MAX_BYTES = 512 * 1024;
const fail = m => { throw D.error(400, m); };
// Enrich validation errors without changing the validation rules or exposing values.
function enContexto(contexto, fn) {
  try { return fn(); } catch (e) {
    if (e.status === 400 && !e.contexto) e.contexto = contexto;
    throw e;
  }
}
const global = (panel, campo, fn) => enContexto({panel, campo}, fn);

const own = (o,k) => Object.hasOwn(o,k);
function objeto(v, campos, nombre) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || ![Object.prototype,null].includes(Object.getPrototypeOf(v)) || Object.keys(v).some(k=>!campos.includes(k))) fail(`${nombre}: campos inválidos`);
  return v;
}
function txt(v,max) { if(typeof v!=='string'||v.length>max||/[\u0000\uD800-\uDFFF]/u.test(v)) fail('Texto inválido'); return v; }
function opcional(v,max) { return v===null?null:txt(v,max); }
function entero(v,min,max) { if(!Number.isInteger(v)||v<min||v>max)fail('Número fuera de rango'); return v; }
function uno(v,lista) { if(!lista.includes(v))fail('Valor no permitido');return v; }
function bool(v) { if(typeof v!=='boolean')fail('Visibilidad o valor booleano inválido');return v; }
function id(v) { if(!D.uuid(v)||v!==v.toLowerCase())fail('Identificador inválido');return v; }
function url(v,video=false) {
  txt(v,2048); if(!v)return v;
  let u;try{u=new URL(v);}catch{fail('URL inválida');}
  if(u.protocol!=='https:'||u.username||u.password||u.port||/[\s\\]/.test(v))fail('URL no admitida');
  if(video && !((['www.youtube.com','youtube.com'].includes(u.hostname)&&u.pathname==='/watch'&&/^[\w-]{11}$/.test(u.searchParams.get('v')||''))||(u.hostname==='youtu.be'&&/^\/[\w-]{11}$/.test(u.pathname))||(u.hostname==='vimeo.com'&&/^\/[0-9]{1,12}$/.test(u.pathname))))fail('Proveedor de video no admitido');
  return v;
}
function validarWhatsApp(v){
  const u=new URL(v);
  if(!/^https:\/\/wa\.me\//.test(v)||/[\u0000-\u001f\u007f]/.test(v)||u.hostname!=='wa.me'||!/^\/(?:[1-9]\d{6,14}|message\/[A-Za-z0-9]{5,64})$/.test(u.pathname)||u.hash||[...u.searchParams.keys()].some(k=>k!=='text')||u.searchParams.getAll('text').length>1)fail('Enlace de WhatsApp inválido');
  const text=u.searchParams.get('text');if(text&&(text.length>500||/[\u0000-\u001f\u007f]/.test(text)))fail('Mensaje de WhatsApp inválido');
}
const globalKeys=Object.keys(plantillas.comunidad.tema);
const localKeys=[...globalKeys,'alineacion','columnas','opacidad','distribucion','textos','encuadres','carrusel'];
function estilo(v,global=false,tipo=null,bloque=null) {
  const keys=global?globalKeys:localKeys;objeto(v,keys,'Estilo');
  if(global&&keys.some(k=>!own(v,k)))fail('Tema incompleto');
  for(const [k,x] of Object.entries(v)) enContexto({bloque,panel:global?'apariencia':'seccion',campo:`${global?'tema':'estilo'}.${k}`},()=>{
    if(k.startsWith('color_')) {if(typeof x!=='string'||!/^#[0-9a-f]{6}$/i.test(x))fail('Color inválido');}
    else if(k==='tipografia')uno(x,['sans','serif','system','humanista','editorial','geometrica','serena']);
    else if(k==='radio')entero(x,0,40);
    else if(k==='espaciado')entero(x,0,96);
    else if(k==='ancho')uno(x,['estrecho','normal','amplio','completo']);
    else if(k==='tamano_titulo')uno(x,['normal','grande','extra']);
    else if(k==='alineacion')uno(x,['izquierda','centro','derecha']);
    else if(k==='columnas')entero(x,1,4);
    else if(k==='opacidad')entero(x,0,90);
    else if(k==='distribucion')uno(x,[...new Set(['imagen_izquierda','imagen_derecha','vertical','fondo',...(tipos[tipo]?.disenos?.opciones||[])])]);
    else if(k==='textos') validarFormatos(x);
    else if(k==='encuadres') validarEncuadres(x);
    else if(k==='carrusel') {
      if (!tipos[tipo]?.disenos?.opciones.includes('carrusel')) fail('Esta sección no admite carrusel');
      objeto(x,['flechas','indicador','separacion','saturacion'],'Carrusel');
      for (const [propiedad,valor] of Object.entries(x)) {
        if (propiedad==='separacion') entero(valor,4,40);
        else bool(valor);
      }
    }
  });return v;
}
const fuentesTexto=['DM Sans','Inter','Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','Lato','Montserrat','Poppins','Merriweather','Playfair Display','Roboto','system'];
const formatoKeys=['fuente','tamano','peso','cursiva','subrayado','color','alineacion','interlineado','letras'];
function formato(x,fragmento=false){objeto(x,fragmento?formatoKeys.filter(k=>!['alineacion','interlineado'].includes(k)):formatoKeys,'Formato de texto');for(const [k,v] of Object.entries(x)){if(k==='fuente')uno(v,fuentesTexto);else if(k==='tamano')entero(v,12,64);else if(k==='peso')uno(v,[400,500,600,700]);else if(k==='cursiva'||k==='subrayado')bool(v);else if(k==='color'){if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))fail('Color inválido');}else if(k==='alineacion')uno(v,['izquierda','centro','derecha','justificado']);else if(k==='interlineado')uno(v,[1,1.25,1.5,1.75,2]);else if(k==='letras')entero(v,-1,4);}}
function validarFormatos(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>160)fail('Formatos inválidos');for(const [ruta,f] of Object.entries(v)){if(!/^(titulo|contenido\.[a-z_]+(?:\.[0-9]{1,2}\.[a-z_]+)?)$/.test(ruta))fail('Ruta de texto inválida');objeto(f,['base','fragmentos'],'Texto');if(f.base!==undefined)formato(f.base);if(f.fragmentos!==undefined){if(!Array.isArray(f.fragmentos)||f.fragmentos.length>64)fail('Fragmentos inválidos');let fin=0;for(const r of f.fragmentos){objeto(r,['inicio','fin','estilo'],'Fragmento');entero(r.inicio,fin,5000);entero(r.fin,r.inicio+1,5000);formato(r.estilo,true);fin=r.fin;}}}}
function validarTextosBloque(b){const permitidos=new Map([['titulo',b.titulo??'']]);const tiposTexto=['titulo','tituloOpcional','texto','textoOpcional','fecha'];for(const [k,r] of Object.entries(tipos[b.tipo].campos)){if(tiposTexto.includes(r))permitidos.set('contenido.'+k,b.contenido[k]??'');else if(typeof r==='object')b.contenido[k].forEach((item,i)=>Object.entries(r.lista).forEach(([f,t])=>{if(tiposTexto.includes(t))permitidos.set(`contenido.${k}.${i}.${f}`,item[f]??'');}));}for(const [k,f] of Object.entries(b.estilo.textos||{})){if(!permitidos.has(k)||f.fragmentos?.some(r=>r.fin>permitidos.get(k).length))fail('Formato fuera del texto');}}
// Optional, backward-compatible image framing. Only bounded numeric values and known modes.
function validarEncuadres(mapa) {
  if (!mapa || typeof mapa !== 'object' || Array.isArray(mapa) || Object.keys(mapa).length > 32) fail('Encuadres inválidos');
  for (const [clave, e] of Object.entries(mapa)) {
    if (!/^(imagen|item\.(?:[0-9]|[12][0-9])|galeria\.[0-9a-f-]{36})$/.test(clave)) fail('Ruta de encuadre inválida');
    objeto(e, ['recurso','x','y','zoom','ajuste'], 'Encuadre');
    id(e.recurso); entero(e.x,0,100); entero(e.y,0,100); entero(e.zoom,100,250); uno(e.ajuste,['cover','contain']);
    if (clave.startsWith('galeria.') && clave !== `galeria.${e.recurso}`) fail('Recurso de encuadre inválido');
  }
}
function limpiarEncuadresPublicos(b) {
  const mapa = b.estilo.encuadres;
  if (!mapa) return;
  for (const [clave, e] of Object.entries(mapa)) {
    const recurso = clave === 'imagen' ? b.contenido.imagen : clave.startsWith('item.') ? b.contenido.items?.[Number(clave.split('.')[1])]?.imagen : b.contenido.imagenes?.find(x => clave === `galeria.${x}`);
    if (recurso !== e.recurso) delete mapa[clave];
  }
  if (!Object.keys(mapa).length) delete b.estilo.encuadres;
}
function validarDocumento(d) {
  objeto(d,['formato','version_esquema','plantilla','identidad','contacto','tema','bloques','imagenes'],'Documento');
  if(d.formato!=='MODULAR'||d.version_esquema!==2)fail('Esquema modular incompatible');
  objeto(d.plantilla,['codigo','version'],'Plantilla');if(!own(plantillas,d.plantilla.codigo)||d.plantilla.version!==plantillas[d.plantilla.codigo].version)fail('Plantilla no admitida');
  objeto(d.identidad,['nombre_visible','descripcion_publica'],'Identidad');global('identidad','identidad.nombre_visible',()=>opcional(d.identidad.nombre_visible,150));global('identidad','identidad.descripcion_publica',()=>opcional(d.identidad.descripcion_publica,1000));
  objeto(d.contacto,['email_contacto_publico','telefono_contacto_publico','sitio_web_url','redes_sociales','horario_atencion'],'Contacto');
  const k=d.contacto;
  global('contacto','contacto.email_contacto_publico',()=>{const correo=opcional(k.email_contacto_publico,255);if(correo&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))fail('Correo inválido');});
  global('contacto','contacto.telefono_contacto_publico',()=>{const tel=opcional(k.telefono_contacto_publico,30);if(tel&&!/^[0-9+\-\s()]{7,30}$/.test(tel))fail('Teléfono inválido');});
  global('contacto','contacto.sitio_web_url',()=>{if(k.sitio_web_url!==null)url(k.sitio_web_url);});
  global('contacto','contacto.redes_sociales',()=>objeto(k.redes_sociales,['instagram','facebook','linkedin','whatsapp'],'Redes'));
  for(const [red,x] of Object.entries(k.redes_sociales))global(red==='whatsapp'?'contacto':'redes',`contacto.redes_sociales.${red}`,()=>{url(x);if(red==='whatsapp'&&x)validarWhatsApp(x);});
  global('contacto','contacto.horario_atencion.texto',()=>{objeto(k.horario_atencion,['texto'],'Horario');if(own(k.horario_atencion,'texto'))txt(k.horario_atencion.texto,500);});
  global('apariencia','tema',()=>estilo(d.tema,true));
  const recursos=new Map();let logos=0,portadas=0,videos=0;
  global('media','imagenes',()=>{if(!Array.isArray(d.imagenes)||d.imagenes.length>MAX_IMAGENES)fail('Imágenes inválidas');
  for(const i of d.imagenes){objeto(i,['id_recurso','tipo','texto_alternativo','orden','visible'],'Imagen');id(i.id_recurso);if(recursos.has(i.id_recurso))fail('Recurso repetido');uno(i.tipo,['LOGO','PORTADA','GALERIA','VIDEO']);if(i.tipo==='VIDEO')videos++;if(i.tipo==='LOGO')logos++;if(i.tipo==='PORTADA')portadas++;opcional(i.texto_alternativo,255);entero(i.orden,0,32767);bool(i.visible);recursos.set(i.id_recurso,i);}
  if(videos>5)fail('Máximo de 5 videos por perfil');if(logos>1||portadas>1)fail('Identidad multimedia duplicada');});
  const ids=new Set();let cantidad=0;
  function recurso(v,video=false){id(v);if(!recursos.has(v)||(recursos.get(v).tipo==='VIDEO')!==video)fail('Referencia multimedia inválida');}
  function valor(v,regla,prof,bloque,ruta){
    if(typeof regla==='object'){if(!Array.isArray(v)||v.length>30)fail('Lista inválida');v.forEach((item,i)=>contenido(item,regla.lista,prof,false,bloque,`${ruta}.${i}`));return;}
    switch(regla){case 'textoOpcional':case 'texto':txt(v,5000);break;case 'separadorOpcional':uno(v,['continua','discontinua','decorativa']);break;case 'tituloOpcional':txt(v,150);break;case 'proporcionOpcional':uno(v,['original','panoramica','cuadrada','vertical']);break;case 'titulo':txt(v,150);break;case 'fecha':txt(v,40);break;case 'urlOpcional':case 'url':url(v);break;case 'video':url(v,true);break;case 'videoRecursoOpcional':if(v!==null)recurso(v,true);break;case 'recursoOpcional':if(v!==null)recurso(v);break;case 'recursos':if(!Array.isArray(v)||v.length>32||new Set(v).size!==v.length)fail('Galería inválida');v.forEach(x=>recurso(x));break;case 'booleano':bool(v);break;case 'modoDonacionOpcional':uno(v,['automatico','app','externo','contacto','informativo']);break;case 'limite':entero(v,1,12);break;case 'altura':entero(v,8,160);break;case 'destino':uno(v,['oportunidades','contacto','donaciones','proyectos']);break;case 'columnas':if(prof>=1||!Array.isArray(v)||v.length<2||v.length>4)fail('Columnas inválidas o anidadas');v.forEach(x=>lista(x,prof+1));break;default:fail('Regla no reconocida');}
  }
  function contenido(v,reglas,prof,compatImagen=false,bloque=null,prefijo="contenido"){const ks=Object.keys(reglas);objeto(v,ks,'Contenido');for(const key of ks){const ruta=`${prefijo}.${key}`;enContexto({bloque,panel:'contenido',campo:ruta},()=>{if(!own(v,key)){if((compatImagen&&key==='imagen')||(typeof reglas[key]==='string'&&['textoOpcional','tituloOpcional','proporcionOpcional','separadorOpcional','urlOpcional','modoDonacionOpcional','videoRecursoOpcional'].includes(reglas[key])))return;fail('Contenido incompleto');}valor(v[key],reglas[key],prof,bloque,ruta);});}}
  function lista(v,prof){if(!Array.isArray(v)||v.length>MAX_BLOQUES)fail('Bloques inválidos');v.forEach((b,orden)=>enContexto({bloque:D.uuid(b?.id)?b.id:null,panel:'contenido'},()=>{if(++cantidad>MAX_BLOQUES)fail('Demasiados bloques');objeto(b,['id','tipo','titulo','contenido','orden','visible','estilo'],'Bloque');id(b.id);if(ids.has(b.id))fail('Bloque repetido');ids.add(b.id);if(!own(tipos,b.tipo))fail('Tipo de bloque no admitido');if(b.orden!==orden)fail('Orden de bloques inválido');enContexto({bloque:b.id,panel:'contenido',campo:'titulo'},()=>opcional(b.titulo,150));bool(b.visible);enContexto({bloque:b.id,panel:'seccion',campo:'estilo'},()=>estilo(b.estilo,false,b.tipo,b.id));contenido(b.contenido,tipos[b.tipo].campos,prof,['SOBRE_NOSOTROS','HISTORIA','MISION','VISION'].includes(b.tipo),b.id);if(b.tipo==='VIDEO'&&b.contenido.archivo&&b.contenido.url)fail('Elegí un archivo o un enlace de video');enContexto({bloque:b.id,panel:'seccion',campo:'estilo.textos'},()=>validarTextosBloque(b));}));}
  lista(d.bloques,0);if(Buffer.byteLength(JSON.stringify(d),'utf8')>MAX_BYTES)fail('Documento demasiado grande');return d;
}
function validarPropiedad(d, idsAutorizados){validarDocumento(d);const autorizados=new Set(idsAutorizados);if(d.imagenes.some(i=>!autorizados.has(i.id_recurso)))global('media','imagenes',()=>fail('Recurso no pertenece al perfil'));return d;}
function nuevoBloque(tipo,orden=0){if(!own(tipos,tipo))fail('Tipo de bloque no admitido');return {id:randomUUID(),tipo,titulo:tipos[tipo].nombre,contenido:structuredClone(tipos[tipo].inicial),orden,visible:true,estilo:{}};}
function crearDocumento(codigo='comunidad', identidad={nombre_visible:null,descripcion_publica:null}){if(!own(plantillas,codigo))fail('Plantilla no admitida');const t=plantillas[codigo];return validarDocumento({formato:'MODULAR',version_esquema:2,plantilla:{codigo,version:t.version},identidad:structuredClone(identidad),contacto:{email_contacto_publico:null,telefono_contacto_publico:null,sitio_web_url:null,redes_sociales:{},horario_atencion:{}},tema:structuredClone(t.tema),bloques:t.bloques.map(nuevoBloque),imagenes:[]});}
function cambiarPlantilla(d,codigo,{restablecerTema=false}={}){validarDocumento(d);if(!own(plantillas,codigo))fail('Plantilla no admitida');return validarDocumento({...structuredClone(d),plantilla:{codigo,version:plantillas[codigo].version},tema:structuredClone(restablecerTema?plantillas[codigo].tema:d.tema)});}
function referenciasBloque(b){const ids=[];function rec(v,regla){if(typeof regla==='object'){v.forEach(x=>Object.entries(regla.lista).forEach(([k,r])=>rec(x[k],r)));}else if(['recursoOpcional','videoRecursoOpcional'].includes(regla)&&v)ids.push(v);else if(regla==='recursos')ids.push(...v);}
  for(const [k,r] of Object.entries(tipos[b.tipo].campos))if(r!=='columnas')rec(b.contenido[k],r);return ids;}
function consolidar(d,idsAutorizados){validarPropiedad(d,idsAutorizados);if(!d.identidad.nombre_visible?.trim())global('identidad','identidad.nombre_visible',()=>fail('Falta nombre público'));const usados=new Set();let contenidoVisible=false;
  function filtrar(bs){return bs.filter(b=>b.visible).map((b,orden)=>{const n=structuredClone(b);n.orden=orden;if(n.tipo==='COLUMNAS')n.contenido.columnas=n.contenido.columnas.map(filtrar);else if(!['ESPACIO','SEPARADOR'].includes(n.tipo))contenidoVisible=true;referenciasBloque(n).forEach(x=>usados.add(x));limpiarEncuadresPublicos(n);return n;});}
  const bs=filtrar(d.bloques);if(!contenidoVisible)fail('Falta un bloque visible de contenido');for(const i of d.imagenes)if(i.tipo==='LOGO'&&i.visible)usados.add(i.id_recurso);if(d.imagenes.some(i=>usados.has(i.id_recurso)&&!i.visible))fail('Un bloque visible referencia una imagen oculta');return validarDocumento({...structuredClone(d),bloques:bs,imagenes:d.imagenes.filter(i=>usados.has(i.id_recurso)).map(i=>structuredClone(i))});}
// Conversión explícita, sin alterar el legado ni descartar silenciosamente campos desconocidos.
function convertirLegado(legacy, recursosLegacy=[]){D.validarLegado(legacy);objeto(legacy,['formato','version_esquema','plantilla','identidad','contacto','tema','bloques','imagenes'],'Documento legado');objeto(legacy.plantilla,['id_plantilla','codigo','version'],'Plantilla legada');if(!isDeepStrictEqual(legacy.tema,{}))fail('Tema legado requiere revisión');const codigo=legacy.plantilla.codigo==='clasica'?'institucional':legacy.plantilla.codigo==='comunidad'?'comunidad':null;if(!codigo)fail('Plantilla legada desconocida');const d=crearDocumento(codigo,legacy.identidad);d.contacto=structuredClone(legacy.contacto);d.imagenes=structuredClone(legacy.imagenes);d.bloques=[];
  const portada=nuevoBloque('PORTADA');portada.contenido.titulo=d.identidad.nombre_visible||'';portada.contenido.subtitulo=d.identidad.descripcion_publica||'';portada.contenido.imagen=d.imagenes.find(i=>i.tipo==='PORTADA'&&i.visible)?.id_recurso??null;d.bloques.push(portada);
  function exigirCampos(o,ks){objeto(o,ks,'Contenido legado');}
  for(const b of [...legacy.bloques].sort((a,b)=>a.orden-b.orden||a.id.localeCompare(b.id))){if(!['SOBRE_NOSOTROS','MISION','IMPACTO','ACTUALIDAD'].includes(b.tipo))fail('Sección legada requiere revisión');if(!isDeepStrictEqual(b.estilo,{}))fail('Estilo legado requiere revisión');let c;
    if(b.tipo==='ACTUALIDAD'){exigirCampos(b.contenido,['items']);if(!Array.isArray(b.contenido.items))fail('Noticias legadas requieren revisión');c={items:b.contenido.items.map(x=>{exigirCampos(x,['titulo','fecha','texto','imagen','enlace']);const imagen=x.imagen?(E.idImagenRuta(x.imagen)||recursosLegacy.find(r=>r.url_legacy===x.imagen)?.id_recurso):null;if(x.imagen!=null&&typeof x.imagen!=='string')fail('Imagen de noticia inválida');if(x.imagen&&!imagen)fail('Noticia con imagen sin referencia propia');return {titulo:x.titulo??'',fecha:x.fecha??'',texto:x.texto??'',imagen:imagen||null,enlace:x.enlace??''};})};}
    else {exigirCampos(b.contenido,['texto']);c={texto:b.contenido.texto??'',...(b.tipo==='IMPACTO'?{items:[]}: {})};}
    d.bloques.push({...b,contenido:c,orden:d.bloques.length,estilo:{}});}
  const galeria=d.imagenes.filter(i=>i.tipo==='GALERIA'&&i.visible).map(i=>i.id_recurso);if(galeria.length){const g=nuevoBloque('GALERIA',d.bloques.length);g.contenido.imagenes=galeria;d.bloques.push(g);}
  for(const tipo of ['OPORTUNIDADES','CONTACTO'])d.bloques.push(nuevoBloque(tipo,d.bloques.length));return validarDocumento(d);
}
module.exports={catalogo,validarDocumento,validarPropiedad,crearDocumento,nuevoBloque,cambiarPlantilla,consolidar,convertirLegado};

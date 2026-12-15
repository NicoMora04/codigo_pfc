'use strict';
// Primitivas internas. No exponer directamente como endpoints.
const fs = require('node:fs/promises');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const D = require('./perfilVersionadoDocumento');
const MAX = 5*1024*1024;
const { MAX_VIDEO, validarCabecera, validarVideo } = require('./perfilVideoArchivo');
const privado = path.resolve(__dirname,'../../private-media/perfiles');
const legado = path.resolve(__dirname,'../../uploads/perfiles');
const claveValida = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|mp4)$/;
function nombreLegacy(url) {
  const m = typeof url==='string' && /^\/uploads\/perfiles\/(perfil-[0-9]+-[0-9]+\.(?:jpg|jpeg|png))$/i.exec(url);
  return m ? m[1] : null;
}
function mimeNombre(nombre) {return /\.mp4$/i.test(nombre)?'video/mp4':/\.png$/i.test(nombre)?'image/png':'image/jpeg';}
function extArchivo(file) {
  if (!Buffer.isBuffer(file?.buffer)||!file.buffer.length) throw D.error(400,'Imagen inválida');
  if(file.buffer.length>MAX) throw D.error(413,'Imagen supera 5 MB');
  const ext=path.extname(file.originalname||'').toLowerCase();
  if(file.mimetype==='image/jpeg'&&['.jpg','.jpeg'].includes(ext))return 'jpg';
  if(file.mimetype==='image/png'&&ext==='.png')return 'png';
  throw D.error(400,'Formato no permitido');
}
async function leerLimitado(dir,nombre,max=MAX) {
  const archivo=path.join(dir,nombre);
  // No aceptar enlaces simbólicos ni archivos fuera del directorio esperado.
  const st=await fs.lstat(archivo);
  if(!st.isFile()||st.isSymbolicLink()||st.size<1||st.size>max)throw D.error(404,'Imagen no disponible');
  const real=await fs.realpath(archivo), base=await fs.realpath(dir);
  if(path.dirname(real)!==base)throw D.error(404,'Imagen no disponible');
  const h=await fs.open(real,'r');
  try {
    const buffer=Buffer.alloc(st.size+1);let n=0;
    while(n<buffer.length){const r=await h.read(buffer,n,buffer.length-n,n);if(!r.bytesRead)break;n+=r.bytesRead;}
    if(n<1||n>st.size||n>max)throw D.error(404,'Imagen no disponible');
    return buffer.subarray(0,n);
  } finally {await h.close();}
}
function crearAlmacen({directorio=privado,directorioLegacy=legado,sanear=(b,e)=>require('./oportunidadImagenProcessing').sanear(b,e)}={}) {
  async function guardarBuffer(buffer,ext,mime){
    if(!Buffer.isBuffer(buffer)||!buffer.length||buffer.length>(mime==='video/mp4'?MAX_VIDEO:MAX))throw D.error(400,'Recurso procesado inválido');
    const clave_almacenamiento=`${randomUUID()}.${ext}`;
    await fs.mkdir(directorio,{recursive:true});
    const h=await fs.open(path.join(directorio,clave_almacenamiento),'wx',0o600);
    try {await h.writeFile(buffer);await h.sync();}catch(e){await h.close().catch(()=>{});await fs.unlink(path.join(directorio,clave_almacenamiento)).catch(()=>{});throw e;}
    await h.close();return {clave_almacenamiento,mime_type:mime,tamano_bytes:buffer.length};
  }
  return {
    async importarInstitucional(url,candidatos=[]){
      const m=typeof url==='string'&&/^\/uploads\/perfiles\/(institucional-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png))$/i.exec(url);
      if(!m)throw D.error(409,'La imagen institucional no tiene una ruta local válida. Volvé a cargarla desde Android.');
      const mime=mimeNombre(m[1]), ext=mime==='image/png'?'png':'jpg';
      let buffer;try{buffer=await sanear(await leerLimitado(directorioLegacy,m[1]),ext);}catch(e){if(e.code==='ENOENT'||[400,404,413].includes(e.status))throw D.error(409,'No se pudo recuperar la imagen institucional. Volvé a cargarla desde Android.');throw e;}
      for(const r of candidatos){if(!claveValida.test(r.clave_almacenamiento)||r.mime_type!==mime||Number(r.tamano_bytes)!==buffer.length)continue;try{if((await leerLimitado(directorio,r.clave_almacenamiento)).equals(buffer))return {id_recurso:r.id_recurso};}catch(e){if(e.code!=='ENOENT'&&e.status!==404)throw e;}}
      return guardarBuffer(buffer,ext,mime);
    },
    // El llamador debe registrar el recurso en su transacción. No eliminar
    // tras un COMMIT incierto; la conciliación de huérfanos será explícita.
    async preparar(file){
      const ext=extArchivo(file), buffer=await sanear(file.buffer,ext);
      return guardarBuffer(buffer,ext,file.mimetype);
    },
    async prepararVideo(file){
      return guardarBuffer(await validarVideo(file),'mp4','video/mp4');
    },
    async leer(recurso){
      const clave=recurso.clave_almacenamiento;
      const nombre=clave||nombreLegacy(recurso.url_legacy);
      if(!nombre||(clave&&!claveValida.test(clave))||(clave&&recurso.url_legacy))throw D.error(404,'Imagen no disponible');
      const mime=mimeNombre(nombre);
      if(recurso.mime_type&&recurso.mime_type!==mime)throw D.error(404,'Imagen no disponible');
      try {
        const buffer=await leerLimitado(clave?directorio:directorioLegacy,nombre,mime==='video/mp4'?MAX_VIDEO:MAX);
        if(recurso.tamano_bytes!=null&&Number(recurso.tamano_bytes)!==buffer.length)throw D.error(404,'Imagen no disponible');
        if(mime==='video/mp4'){if(!clave||recurso.mime_type!==mime)throw D.error(404,'Video no disponible');validarCabecera(buffer);return {buffer,mime};}
        // Incluso recursos antiguos se decodifican y limpian antes de servir.
        return {buffer:await sanear(buffer,mime==='image/png'?'png':'jpg'),mime};
      }catch(e){if(e.code==='ENOENT'||e.status===400||e.status===413)throw D.error(404,'Imagen no disponible');throw e;}
    }
  };
}
function crearConsulta(pool,almacen=crearAlmacen()){
  return async function consultar(id,acceso){
    if(!D.uuid(id))throw D.error(404,'Imagen no disponible');
    const args=[id];let filtro;
    if(acceso?.tipo==='publico') filtro=`p.estado_publicacion='PUBLICADO' AND p.revision_publicada IS NOT NULL AND EXISTS (SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND f.revision_version=p.revision_publicada)`;
    else if(acceso?.tipo==='organizacion'&&D.uuid(acceso.usuario)){
      args.push(acceso.usuario);filtro=`o.id_usuario=$2 AND EXISTS (SELECT 1 FROM perfil_publico_recurso f WHERE f.id_perfil_publico=p.id_perfil_publico AND f.id_recurso=r.id_recurso AND f.revision_version IS NULL)`;
    }else throw D.error(403,'Acceso no permitido');
    const {rows:[r]}=await pool.query(`SELECT r.clave_almacenamiento,r.url_legacy,r.mime_type,r.tamano_bytes FROM recurso_perfil_publico r JOIN perfil_publico_organizacion p USING(id_perfil_publico) JOIN organizacion o USING(id_organizacion) JOIN usuario u ON u.id_usuario=o.id_usuario WHERE r.id_recurso=$1 AND o.estado_verificacion='VERIFICADA' AND u.estado_cuenta='ACTIVA' AND (${filtro})`,args);
    if(!r)throw D.error(404,'Imagen no disponible');
    return almacen.leer(r);
  };
}
module.exports={nombreLegacy,extArchivo,crearAlmacen,crearConsulta};

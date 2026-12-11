const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const pool = require('../config/db');
const { sanear } = require('./oportunidadImagenProcessing');
const { TAMANO_MAXIMO_BYTES } = require('./imageStorageService');
const directorio = path.resolve(__dirname, '../../private-media/oportunidades');
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const nombreValido = /^[0-9a-f-]{36}\.(jpg|png)$/;
const error = (status, message) => Object.assign(new Error(message), { status });
function validarId(id) { if (!uuid.test(id)) throw error(404, 'Oportunidad no disponible'); }
function validarArchivo(file) {
  const b = file?.buffer;
  if (!Buffer.isBuffer(b) || !b.length) throw error(400, 'Seleccioná una imagen JPG o PNG');
  if (b.length > TAMANO_MAXIMO_BYTES) throw error(413, 'La imagen supera 5 MB');
  const ext = path.extname(file.originalname || '').toLowerCase();
  const jpg = b.length > 12 && b[0] === 255 && b[1] === 216 && b[2] === 255 && b[b.length-2] === 255 && b[b.length-1] === 217;
  const png = b.length >= 45 && b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) && b.readUInt32BE(8) === 13 && b.toString('ascii',12,16) === 'IHDR' && b.readUInt32BE(16)>0 && b.readUInt32BE(20)>0 && b.subarray(-12).equals(Buffer.from('0000000049454e44ae426082','hex'));
  if (jpg && file.mimetype === 'image/jpeg' && ['.jpg','.jpeg'].includes(ext)) return 'jpg';
  if (png && file.mimetype === 'image/png' && ext === '.png') return 'png';
  throw error(400, 'El contenido no corresponde a una imagen JPG o PNG admitida');
}
function ruta(nombre) { if (!nombreValido.test(nombre)) throw error(500,'Imagen no disponible'); return path.join(directorio,nombre); }
async function limpiar(nombre) { if (!nombre) return; try { await fs.unlink(ruta(nombre)); } catch(e) { if(e.code !== 'ENOENT') console.error('[imagen oportunidad] limpieza pendiente', e.code); } }
const metadata = row => row ? { version: row.nombre_archivo, mime_type: row.mime_type, tamano_bytes: row.tamano_bytes } : null;
async function modificar(id, organizacion, file, eliminar = false) {
  validarId(id);
  const ext = eliminar ? null : validarArchivo(file);
  const client = await pool.connect();
  let nuevo, anterior, commitIntentado = false, confirmado = false;
  try {
    await client.query('BEGIN');
    const {rows} = await client.query(`SELECT op.estado FROM oportunidad op JOIN organizacion o ON o.id_organizacion=op.id_organizacion JOIN usuario u ON u.id_usuario=o.id_usuario WHERE op.id_oportunidad=$1 AND op.id_organizacion=$2 AND op.eliminado_en IS NULL AND o.estado_verificacion='VERIFICADA' AND u.estado_cuenta='ACTIVA' FOR UPDATE OF op,o,u`,[id,organizacion]);
    if (!rows[0]) throw error(404,'Oportunidad no disponible');
    if (rows[0].estado !== 'BORRADOR') throw error(409,'Solo se pueden modificar imágenes de oportunidades en borrador');
    const contenido = eliminar ? null : await sanear(file.buffer, ext);
    const prev = await client.query('SELECT nombre_archivo FROM imagen_oportunidad WHERE id_oportunidad=$1',[id]);
    anterior = prev.rows[0]?.nombre_archivo;
    let resultado = null;
    if (eliminar) await client.query('DELETE FROM imagen_oportunidad WHERE id_oportunidad=$1',[id]);
    else {
      await fs.mkdir(directorio,{recursive:true});
      nuevo = `${randomUUID()}.${ext}`;
      await fs.writeFile(ruta(nuevo),contenido,{flag:'wx',mode:0o600});
      const r = await client.query(`INSERT INTO imagen_oportunidad (id_oportunidad,nombre_archivo,mime_type,tamano_bytes,saneada) VALUES ($1,$2,$3,$4,true) ON CONFLICT(id_oportunidad) DO UPDATE SET nombre_archivo=EXCLUDED.nombre_archivo,mime_type=EXCLUDED.mime_type,tamano_bytes=EXCLUDED.tamano_bytes,saneada=true,actualizado_en=NOW() RETURNING nombre_archivo,mime_type,tamano_bytes`,[id,nuevo,file.mimetype,contenido.length]);
      resultado=metadata(r.rows[0]);
    }
    commitIntentado=true;
    await client.query('COMMIT'); confirmado=true;
    await limpiar(anterior);
    return resultado;
  } catch(e) {
    if (!confirmado) { try { await client.query('ROLLBACK'); } catch {} }
    // Si COMMIT tuvo resultado incierto, conservar archivo para reconciliación; nunca borrar una referencia posiblemente confirmada.
    if (!commitIntentado) await limpiar(nuevo);
    throw e;
  } finally { client.release(); }
}
const baseLectura = `SELECT im.nombre_archivo,im.mime_type,im.tamano_bytes,im.saneada FROM imagen_oportunidad im JOIN oportunidad op ON op.id_oportunidad=im.id_oportunidad JOIN organizacion o ON o.id_organizacion=op.id_organizacion JOIN usuario u ON u.id_usuario=o.id_usuario WHERE op.id_oportunidad=$1 AND op.eliminado_en IS NULL`;
const vigente = `op.estado='PUBLICADA' AND op.fecha_fin>NOW() AND o.estado_verificacion='VERIFICADA' AND u.estado_cuenta='ACTIVA'`;
async function consultar(id, acceso) {
  validarId(id);
  let condicion, args=[id];
  if (acceso.tipo==='publico') condicion=`${vigente} AND NOT EXISTS (SELECT 1 FROM perfil_publico_organizacion p WHERE p.id_organizacion=o.id_organizacion AND p.estado_publicacion='OCULTO')`;
  else if(acceso.tipo==='organizacion') { condicion="o.id_usuario=$2 AND o.estado_verificacion='VERIFICADA' AND u.estado_cuenta='ACTIVA'"; args.push(acceso.usuario); }
  else if(acceso.tipo==='voluntario') { condicion=`NOT EXISTS (SELECT 1 FROM inscripcion i WHERE i.id_oportunidad=op.id_oportunidad AND i.id_voluntario=$2 AND i.ocultada_en IS NOT NULL) AND ((${vigente}) OR (op.estado IN ('PUBLICADA','CERRADA','FINALIZADA','CANCELADA') AND EXISTS (SELECT 1 FROM inscripcion i WHERE i.id_oportunidad=op.id_oportunidad AND i.id_voluntario=$2)))`; args.push(acceso.usuario); }
  else throw error(403,'Acceso no permitido');
  const {rows}=await pool.query(`${baseLectura} AND (${condicion})`,args);
  if(!rows[0]) throw error(404,'Imagen no disponible');
  try {
    const row=rows[0];
    const buffer=await fs.readFile(ruta(row.nombre_archivo));
    // Las imágenes anteriores a 032 se entregan saneadas, nunca en bruto.
    const limpio=row.saneada === true ? buffer : await sanear(buffer,row.mime_type==='image/jpeg'?'jpg':'png');
    return {buffer:limpio,mime:row.mime_type};
  } catch(e) { if(e.code==='ENOENT') throw error(404,'Imagen no disponible'); throw e; }
}
module.exports={validarArchivo,modificar,consultar};

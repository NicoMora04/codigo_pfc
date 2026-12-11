const sharp = require('sharp');
const MAX = 5 * 1024 * 1024;
let activos = 0;
const error = (status, message) => Object.assign(new Error(message), {status});
async function sanear(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || !buffer.length || buffer.length > MAX) throw error(400,'Imagen inválida');
  if (!['jpg','png'].includes(ext)) throw error(400,'Formato inválido');
  // No entregar entradas de otros formatos al decodificador.
  if (ext === 'jpg' ? !buffer.subarray(0,3).equals(Buffer.from('ffd8ff','hex')) : !buffer.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) throw error(400,'Formato inválido');
  if (activos >= 2) throw error(503,'Procesamiento ocupado. Intentá nuevamente');
  activos++;
  try {
    const image = sharp(buffer,{failOn:'warning',limitInputPixels:24000000});
    const meta = await image.metadata();
    if (meta.format !== (ext === 'jpg' ? 'jpeg' : 'png') || (meta.pages || 1) !== 1) throw error(400,'Formato inválido');
    // Decodificar primero a píxeles, sin conservar bloques de metadatos del original.
    const {data,info} = await image.rotate().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
    const clean = sharp(data,{raw:{width:info.width,height:info.height,channels:info.channels},limitInputPixels:24000000}).resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true});
    const out = await (ext === 'jpg' ? clean.jpeg({quality:85}) : clean.png({compressionLevel:6})).toBuffer();
    if (out.length > MAX) throw error(413,'La imagen procesada supera 5 MB');
    return out;
  } catch(e) { if(e.status) throw e; throw error(400,'No se pudo decodificar la imagen JPG o PNG'); }
  finally { activos--; }
}
module.exports={sanear};

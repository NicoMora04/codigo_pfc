'use strict';
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const D = require('./perfilVersionadoDocumento');
const ejecutar = promisify(execFile);
const MAX_VIDEO = 25 * 1024 * 1024;

function validarCabecera(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16 || buffer.toString('ascii', 4, 8) !== 'ftyp') {
    throw D.error(400, 'El archivo no es un MP4 válido');
  }
  if (buffer.length > MAX_VIDEO) throw D.error(413, 'El video supera 25 MB');
}

async function validarVideo(file) {
  if (file?.mimetype !== 'video/mp4' || path.extname(file.originalname || '').toLowerCase() !== '.mp4') {
    throw D.error(400, 'Elegí un archivo MP4');
  }
  validarCabecera(file.buffer);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'gv-video-'));
  try {
    const entrada = path.join(dir, 'video.mp4');
    await fs.writeFile(entrada, file.buffer, { mode: 0o600 });
    let salida;
    try {
      salida = await ejecutar(process.env.FFPROBE_PATH || 'ffprobe', [
        '-v', 'error', '-protocol_whitelist', 'file,pipe', '-show_entries',
        'format=format_name,duration:stream=codec_type,codec_name,width,height',
        '-of', 'json', entrada,
      ], { timeout: 12000, maxBuffer: 128 * 1024, windowsHide: true });
    } catch (e) {
      if (e.code === 'ENOENT') throw D.error(503, 'El servidor necesita FFprobe para validar videos');
      throw D.error(400, 'No se pudo validar el video MP4');
    }
    let datos;
    try { datos = JSON.parse(salida.stdout); } catch { throw D.error(400, 'Video inválido'); }
    const streams = datos.streams || [];
    const videos = streams.filter(x => x.codec_type === 'video');
    const duracion = Number(datos.format?.duration);
    if (!datos.format?.format_name?.split(',').includes('mp4') || !Number.isFinite(duracion) || duracion <= 0 || duracion > 180 ||
        videos.length !== 1 || !videos[0].width || !videos[0].height || videos[0].width > 1920 || videos[0].height > 1920 ||
        streams.some(x => !((x.codec_type === 'video' && x.codec_name === 'h264') || (x.codec_type === 'audio' && x.codec_name === 'aac')))) {
      throw D.error(400, 'Usá MP4 H.264/AAC, hasta 3 minutos y 1920 px por lado');
    }
    return file.buffer;
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
}
module.exports = { MAX_VIDEO, validarCabecera, validarVideo };

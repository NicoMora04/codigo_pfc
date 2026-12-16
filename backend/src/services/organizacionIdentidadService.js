const fs = require('fs/promises');
const path = require('path');
const repo = require('../repositories/organizacionIdentidadRepository');
const { normalizarTelefonoInternacional, esCelularArgentino } = require('../utils/telefono');
const { validarImagen } = require('./imageStorageService');
const { normalizarSitioWebExterno } = require('../utils/sitioWebExterno');

const prefijo = '/uploads/perfiles/';
const directorio = path.join(__dirname, '../../uploads/perfiles');
// Solo se eliminan archivos creados para identidad institucional. No se borran
// rutas externas ni archivos heredados del perfil web o de otros módulos.
const nombreInstitucional = /^institucional-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png)$/i;
const errorHttp = (status, mensaje) => Object.assign(new Error(mensaje), { status });

async function eliminarArchivo(url) {
  if (typeof url !== 'string' || !url.startsWith(prefijo)) return;
  const nombre = url.slice(prefijo.length);
  if (!nombreInstitucional.test(nombre)) return;
  try { await fs.unlink(path.join(directorio, nombre)); }
  catch (error) {
    if (error.code !== 'ENOENT') console.warn('No se pudo retirar una imagen institucional:', error.code);
  }
}

async function actualizarTelefono(idUsuario, telefono) {
  const normalizado = normalizarTelefonoInternacional(telefono);
  if (!esCelularArgentino(normalizado)) {
    throw errorHttp(400, 'Ingresá un número de celular argentino válido en formato internacional (+54 9).');
  }
  return repo.actualizarTelefono(idUsuario, normalizado);
}

async function actualizarSitioWeb(idUsuario, url) {
  return repo.actualizarSitioWeb(idUsuario, normalizarSitioWebExterno(url));
}

async function guardarImagen(idUsuario, tipo, archivo) {
  if (!archivo?.filename || !nombreInstitucional.test(archivo.filename)) {
    throw errorHttp(400, 'Debe seleccionarse una imagen JPG o PNG');
  }
  const url = prefijo + archivo.filename;
  try {
    if (!repo.columnaImagen(tipo)) throw errorHttp(400, 'Tipo de imagen institucional inválido');
    validarImagen({ tipo: tipo === 'logo' ? 'LOGO' : 'PORTADA', mimeType: archivo.mimetype, tamanoBytes: archivo.size });
  } catch (error) {
    await eliminarArchivo(url);
    throw error;
  }
  let resultado;
  try {
    resultado = await repo.actualizarImagen(idUsuario, tipo, url);
  } catch (error) {
    if (error.imagenNoPersistida) await eliminarArchivo(url);
    throw error;
  }
  if (resultado.imagenAnterior !== url) await eliminarArchivo(resultado.imagenAnterior);
  return resultado.organizacion;
}

async function eliminarImagen(idUsuario, tipo) {
  const resultado = await repo.actualizarImagen(idUsuario, tipo, null);
  await eliminarArchivo(resultado.imagenAnterior);
  return resultado.organizacion;
}

module.exports = { actualizarTelefono, actualizarSitioWeb, guardarImagen, eliminarImagen };

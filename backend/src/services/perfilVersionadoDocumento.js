'use strict';
const { isDeepStrictEqual } = require('node:util');
const error = (status, message) => Object.assign(new Error(message), { status });
const objeto = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function revision(v) {
  if (typeof v === 'number' && !Number.isSafeInteger(v)) throw error(400, 'Revisión inválida');
  if (!['string', 'number'].includes(typeof v) || !/^[1-9][0-9]{0,18}$/.test(String(v)) || BigInt(v) > 9223372036854775807n) throw error(400, 'Revisión inválida');
  return String(v);
}
function texto(v, max, requerido = false) {
  if (v === null && !requerido) return null;
  if (typeof v !== 'string' || v.includes('\u0000')) throw error(400, 'Texto inválido');
  const t = v.trim();
  if (t.length > max || (requerido && !t)) throw error(400, 'Longitud de texto inválida');
  return t || null;
}
// Primera entrega: SOLO identidad pública. No admite documentos arbitrarios,
// URLs, HTML ejecutable, bloques nuevos ni referencias proporcionadas por clientes.
function validarParche(parche) {
  if (!objeto(parche) || !Object.keys(parche).length || Object.keys(parche).some(k => !['nombre_visible','descripcion_publica'].includes(k))) throw error(400, 'Campos de edición no admitidos');
  const salida = {};
  if (Object.hasOwn(parche,'nombre_visible')) salida.nombre_visible = texto(parche.nombre_visible,150,true);
  if (Object.hasOwn(parche,'descripcion_publica')) salida.descripcion_publica = texto(parche.descripcion_publica,1000);
  return salida;
}
function validarLegado(d) {
  if (!objeto(d) || d.formato !== 'LEGADO' || d.version_esquema !== 1 || !objeto(d.identidad) || !objeto(d.plantilla) || !objeto(d.contacto) || !objeto(d.tema) || !Array.isArray(d.bloques) || !Array.isArray(d.imagenes)) throw error(409,'Documento legado incompatible');
  for (const [lista,campo] of [[d.bloques,'id'],[d.imagenes,'id_recurso']]) {
    const ids = new Set();
    for (const item of lista) {
      if (!objeto(item) || !uuid(item[campo]) || ids.has(item[campo]) || typeof item.visible !== 'boolean') throw error(409,'Elementos legados inconsistentes');
      ids.add(item[campo]);
    }
  }
  return d;
}
function aplicarParche(d, p) {
  validarLegado(d);
  return {...d, identidad:{...d.identidad,...validarParche(p)}};
}
function consolidar(d) {
  validarLegado(d);
  return {...d, bloques:d.bloques.filter(x=>x.visible), imagenes:d.imagenes.filter(x=>x.visible)};
}
function equivalentesSinIdentidad(a,b) {
  validarLegado(a); validarLegado(b);
  return isDeepStrictEqual({...a,identidad:null},{...b,identidad:null});
}
module.exports = {error,uuid,revision,validarParche,validarLegado,aplicarParche,consolidar,equivalentesSinIdentidad};

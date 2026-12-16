'use strict';
const { resolverImagenesDirectorio } = require('./perfilModularDirectorio');
const { uuid } = require('./perfilVersionadoDocumento');
const { urlRecurso } = require('./perfilVersionadoEdicion');
const { resolverActivacionVersionada, produccionConfirmada } = require('../config/perfilVersionadoActivacion');

// La lectura de identidad publicada exige que el perfil versionado esté
// autorizado y suma un consentimiento separado por entorno.
function habilitada(env = process.env) {
  if (env.MF048_IDENTIDAD_PUBLICA !== 'true' || env.MF046A_INTEGRACION !== 'true') return false;
  if (env.DB_NAME === 'codigo_pfc_test' && env.NODE_ENV === 'test') return true;
  const local = env.DB_NAME === 'voluntariado_db' && env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1', '::1'].includes(typeof env.DB_HOST === 'string' ? env.DB_HOST.toLowerCase() : '') &&
    env.MF046A_ACTIVAR_BASE_LOCAL === 'true' && env.MF047_ACTIVAR_MODULAR_LOCAL === 'true' &&
    env.MF048_ACTIVAR_BASE_LOCAL === 'true';
  if (local) return true;
  if (!produccionConfirmada(env) || env.MF047_ACTIVAR_MODULAR_PRODUCCION !== 'true' ||
      env.MF048_ACTIVAR_PRODUCCION !== 'true') return false;
  try { return resolverActivacionVersionada(env).habilitarModular === true; }
  catch { return false; }
}
// Fragmentos constantes. p es la unión existente, restringida a PUBLICADO.
const columnas = `, v_identidad.documento AS identidad_documento_publicado,
  r_identidad.imagenes AS identidad_recursos_publicados`;
const uniones = `
  LEFT JOIN perfil_publico_version v_identidad
    ON v_identidad.id_perfil_publico = p.id_perfil_publico
    AND v_identidad.revision = p.revision_publicada
  LEFT JOIN LATERAL (
    SELECT jsonb_agg(jsonb_build_object('id_recurso', i.id_imagen,
      'url', '/api/public/perfiles/recursos/' || i.id_imagen::text,
      'texto_alternativo', i.texto_alternativo)) AS imagenes
    FROM imagen_perfil_organizacion i
    JOIN perfil_publico_recurso f ON f.id_perfil_publico = i.id_perfil_publico
      AND f.id_recurso = i.id_imagen AND f.revision_version = v_identidad.revision
    WHERE i.id_perfil_publico = v_identidad.id_perfil_publico AND i.visible = TRUE
  ) r_identidad ON TRUE`;
const texto = x => typeof x === 'string' ? x.trim() || null : null;
function enlace(x) {
  try {const u = new URL(x);return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : null;}
  catch {return null;}
}
function proyectar(fila) {
  const { identidad_documento_publicado: d, identidad_recursos_publicados: recursos, ...base } = fila;
  if (base.tiene_perfil_publico !== true || !d || !['LEGADO','MODULAR'].includes(d.formato) ||
      !d.identidad || !Array.isArray(d.imagenes) || !Array.isArray(d.bloques)) return base;
  const permitidos = Array.isArray(recursos) ? recursos : [];
  let logo, portada;
  if (d.formato === 'MODULAR') {
    const img = resolverImagenesDirectorio({documento_directorio:d, imagenes_directorio:permitidos});
    logo = {url:img.logo_url, texto_alternativo:img.logo_texto_alternativo};
    portada = {url:img.portada_url, texto_alternativo:img.portada_texto_alternativo};
  } else {
    const porTipo = tipo => {
      const i = d.imagenes.find(x => x.visible === true && x.tipo === tipo && uuid(x.id_recurso));
      return i && permitidos.find(r => r.id_recurso === i.id_recurso && r.url === urlRecurso(i.id_recurso));
    };
    logo = porTipo('LOGO'); portada = porTipo('PORTADA');
  }
  const contacto = d.contacto || {};
  const redes = {};
  for (const k of ['instagram','facebook','linkedin','whatsapp']) {
    const url = enlace(contacto.redes_sociales?.[k]);
    if (url) redes[k] = url;
  }
  // NULL explícito es intencional: no recuperar una foto móvil o un correo privado
  // cuando la publicación vigente no los incluye.
  return {...base, identidad_publicada:true,
    nombre_visible:texto(d.identidad.nombre_visible) || texto(base.razon_social),
    descripcion_institucional:texto(d.identidad.descripcion_publica),
    foto_perfil_url:logo?.url || null, logo_url:logo?.url || null,
    logo_texto_alternativo:texto(logo?.texto_alternativo),
    portada_url:portada?.url || null, portada_texto_alternativo:texto(portada?.texto_alternativo),
    email_institucional:texto(contacto.email_contacto_publico),
    telefono_institucional:texto(contacto.telefono_contacto_publico),
    sitio_web_url:enlace(contacto.sitio_web_url), redes_sociales:redes};
}
module.exports = {habilitada,columnas,uniones,proyectar};

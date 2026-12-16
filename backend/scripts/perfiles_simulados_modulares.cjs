'use strict';

// Herramientas exclusivas del seed y de la reparación de las cuentas ficticias.
// No se conectan a rutas HTTP ni se ejecutan al arrancar el backend.
const { randomUUID } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const D = require('../src/services/perfilVersionadoDocumento');
const M = require('../src/services/perfilModularDocumento');
const P = require('../src/services/perfilModularProyeccion');

function exigir(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
}

function crearDocumentoSimulado(item) {
  // El legado existe únicamente en memoria para reutilizar el mismo conversor
  // que usa Studio. Nunca se guarda un borrador o publicación LEGADO.
  const legado = {
    formato: 'LEGADO', version_esquema: 1, plantilla: { codigo: item.plantilla },
    identidad: { nombre_visible: item.razon, descripcion_publica: item.descripcion },
    contacto: {
      email_contacto_publico: item.email, telefono_contacto_publico: item.telefono,
      sitio_web_url: null, redes_sociales: {}, horario_atencion: { texto: 'Lunes a viernes de 9:00 a 17:00' }
    },
    tema: {}, imagenes: [],
    bloques: [
      ['SOBRE_NOSOTROS', 'Sobre nosotros', item.descripcion],
      ['MISION', 'Nuestra misión', item.mision],
      ['IMPACTO', 'Nuestro impacto', item.impacto]
    ].map(([tipo, titulo, texto], orden) => ({
      id: randomUUID(), tipo, titulo, contenido: { texto }, orden, visible: true, estilo: {}
    }))
  };
  return M.convertirLegado(legado);
}

// El conversor genera UUID nuevos solamente para estos bloques añadidos.
// Los IDs de secciones ya existentes deben coincidir, al igual que toda su
// información y el orden, tema, identidad y contacto del documento completo.
function sinIdsGenerados(d) {
  return { ...d, bloques: d.bloques.map(b =>
    ['PORTADA', 'OPORTUNIDADES', 'CONTACTO'].includes(b.tipo) ? { ...b, id: null } : b) };
}

function planificarReparacion({ estado, borrador, revisionBorrador, publicado, revisionOrigen, legado }) {
  exigir(estado === 'PUBLICADO', 'Perfil no publicado/oculto; no se alterará su visibilidad');
  exigir(borrador && publicado && legado, 'Falta borrador, publicación o proyección');
  const rev = D.revision(revisionBorrador);
  const origen = D.revision(revisionOrigen);
  P.validar(borrador);
  P.validar(publicado);
  exigir(P.coincide(publicado, legado), 'La proyección pública no coincide con la versión publicada');

  if (P.modular(publicado)) {
    exigir(P.modular(borrador) && rev === origen &&
      isDeepStrictEqual(M.consolidar(borrador, borrador.imagenes.map(i => i.id_recurso)), publicado),
    'Perfil modular con cambios pendientes o datos divergentes; requiere revisión manual');
    return { accion: 'YA_MODULAR', documento: borrador };
  }

  // Las cinco cuentas sembradas originalmente no tenían imágenes. Si alguien
  // añadió recursos o editó el perfil, no se publica ese material por sorpresa.
  exigir(!borrador.imagenes.length && !publicado.imagenes.length && !legado.imagenes.length,
    'Perfil con imágenes o videos; requiere revisión manual antes de convertir');
  const convertido = M.convertirLegado(publicado);
  if (!P.modular(borrador)) {
    exigir(rev === origen && isDeepStrictEqual(borrador, publicado),
      'Borrador legado distinto de la publicación; no se publicarán cambios privados');
    return { accion: 'CONVERTIR_Y_PUBLICAR', documento: convertido };
  }
  // Red Comunitaria: la única diferencia permitida es la conversión efectuada
  // por la aplicación. No se vuelve a crear su borrador ni se cambian sus UUID.
  exigir(BigInt(rev) === BigInt(origen) + 1n &&
    isDeepStrictEqual(sinIdsGenerados(borrador), sinIdsGenerados(convertido)),
  'Borrador modular no equivale a una conversión pura; no se publicarán cambios privados');
  return { accion: 'PUBLICAR_CONVERSION_EXISTENTE', documento: borrador };
}

async function publicarSinImagenes(client, id, revisionBorrador, documento, { retirarSeccionesLegadas = false } = {}) {
  // Mismo contrato de publicación y proyección que perfilVersionadoIntegracionRepository.
  // Operación interna, sobre el cliente de la transacción externa ya bloqueado.
  exigir(P.modular(documento) && !documento.imagenes.length, 'Se esperaba un perfil modular sin imágenes');
  const publicado = M.consolidar(documento, []);
  D.validarParche(publicado.identidad);
  const { rows: [recursos] } = await client.query(`SELECT
    EXISTS(SELECT 1 FROM perfil_publico_recurso WHERE id_perfil_publico=$1 AND revision_version IS NULL) AS borrador,
    EXISTS(SELECT 1 FROM imagen_perfil_organizacion WHERE id_perfil_publico=$1) AS proyeccion`, [id]);
  exigir(!recursos.borrador && !recursos.proyeccion, 'Referencias de imágenes inesperadas');
  const { rows: [version] } = await client.query(`INSERT INTO perfil_publico_version
    (id_perfil_publico,revision,revision_borrador,documento,publicado_en,origen)
    SELECT $1,COALESCE(MAX(revision),0)+1,$2,$3,now(),'PUBLICACION'
    FROM perfil_publico_version WHERE id_perfil_publico=$1
    RETURNING revision::text`, [id, revisionBorrador, publicado]);
  // Los bloques quedan en la nueva versión modular y en la versión legada
  // histórica. La proyección relacional del nuevo formato no tiene secciones.
  if (retirarSeccionesLegadas) {
    await client.query('DELETE FROM seccion_perfil_organizacion WHERE id_perfil_publico=$1', [id]);
  }
  const { rowCount } = await client.query(`UPDATE perfil_publico_organizacion SET
    revision_publicada=$2,publicado_en=now(),actualizado_en=now(),retirado_en=NULL
    WHERE id_perfil_publico=$1 AND estado_publicacion='PUBLICADO'`, [id, version.revision]);
  exigir(rowCount === 1, 'No se actualizó la publicación esperada');
  const { rows: [comprobacion] } = await client.query('SELECT documento_perfil_legacy($1,true) AS documento', [id]);
  exigir(P.coincide(publicado, comprobacion.documento), 'Proyección modular inconsistente');
  return version.revision;
}

module.exports = { crearDocumentoSimulado, planificarReparacion, publicarSinImagenes, exigir };

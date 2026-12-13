'use strict';
const { uuid } = require('./perfilVersionadoDocumento');
const { urlRecurso } = require('./perfilVersionadoEdicion');

// Igual que el renderizador: primera portada visible en orden de recorrido.
// Una portada sin fotografía no se reemplaza por una sección secundaria.
function primeraPortada(bloques) {
  for (const b of bloques || []) {
    if (!b.visible) continue;
    if (b.tipo === 'PORTADA') return b;
    if (b.tipo === 'COLUMNAS') {
      for (const columna of b.contenido.columnas) {
        const portada = primeraPortada(columna);
        if (portada) return portada;
      }
    }
  }
  return null;
}

// Los dos campos auxiliares proceden exclusivamente de la versión publicada
// y de su proyección de recursos autorizados; nunca del borrador.
function resolverImagenesDirectorio(fila) {
  const { documento_directorio: d, imagenes_directorio: recursos, ...publica } = fila;
  if (d?.formato !== 'MODULAR') return publica;
  function imagen(id) {
    if (!uuid(id) || !d.imagenes.some(i => i.id_recurso === id && i.visible)) return null;
    const recurso = (recursos || []).find(i => i.id_recurso === id);
    if (!recurso || recurso.url !== urlRecurso(id)) return null;
    return recurso;
  }
  const portada = imagen(primeraPortada(d.bloques)?.contenido.imagen);
  const logo = imagen(d.imagenes.find(i => i.tipo === 'LOGO' && i.visible)?.id_recurso);
  return {
    ...publica,
    portada_url: portada?.url ?? null,
    portada_texto_alternativo: portada?.texto_alternativo ?? null,
    logo_url: logo?.url ?? null,
    logo_texto_alternativo: logo?.texto_alternativo ?? null
  };
}
module.exports = { resolverImagenesDirectorio };

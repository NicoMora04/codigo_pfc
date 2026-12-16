// La API valida y normaliza el destino de forma autoritativa. Nunca abrir otros esquemas.
export function normalizarSitioWebExterno(valor) {
  if (typeof valor !== 'string') return null;
  const url = valor.trim();
  if (url.length > 2048 || /[\s\\\x00-\x1f\x7f]/.test(url)) return null;
  const autoridad = /^https?:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(url)?.[1];
  if (!autoridad || autoridad.includes('@')) return null;
  return url;
}

export function resolverDestinoPerfilWeb({ sitioWebExterno, tienePerfilPublico, slug, webUrl }) {
  const externo = normalizarSitioWebExterno(sitioWebExterno);
  if (externo) return { url: externo, externo: true };
  if (tienePerfilPublico !== true || typeof slug !== 'string' ||
      !/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(slug.trim())) return null;
  const base = normalizarSitioWebExterno(webUrl)?.replace(/\/+$/, '');
  return base ? { url: `${base}/organizaciones/${encodeURIComponent(slug.trim())}`, externo: false } : null;
}

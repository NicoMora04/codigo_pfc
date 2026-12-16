// Un enlace público se abre en el navegador: nunca se consulta desde el servidor.
function normalizarSitioWebExterno(valor) {
  if (valor === null) return null;
  const invalido = () => Object.assign(
    new Error('Ingresá una dirección web válida que comience con https:// o http://.'), { status: 400 });
  if (typeof valor !== 'string') throw invalido();
  const texto = valor.trim();
  if (!texto) return null;
  if (texto.length > 2048 || !/^https?:\/\//i.test(texto) || /[\s\\\x00-\x1f\x7f]/.test(texto)) throw invalido();
  let url;
  try { url = new URL(texto); } catch { throw invalido(); }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname ||
      url.username || url.password || url.href.length > 2048) throw invalido();
  return url.href;
}
module.exports = { normalizarSitioWebExterno };

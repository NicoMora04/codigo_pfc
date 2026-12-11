// Compatible con el entorno React Native: no depende del constructor URL.
export function construirEnlacePerfilPublico(base, slug) {
  if (typeof base !== 'string' || typeof slug !== 'string' || !slug || ['.', '..'].includes(slug) || /[/\\\s?#%]/.test(slug)) return null;
  const origin = base.trim().replace(/\/+$/, '');
  if (!/^https?:\/\/(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::[0-9]{1,5})?$/i.test(origin)) return null;
  return `${origin}/organizaciones/${encodeURIComponent(slug)}`;
}

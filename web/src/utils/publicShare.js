// Construye enlaces exclusivamente a rutas públicas, sin query ni fragmento.
export function publicShareUrl(kind, identifier, origin) {
  const prefix = { oportunidad: 'oportunidades', organizacion: 'organizaciones' }[kind]
  if (!['oportunidad', 'organizacion'].includes(kind) || typeof identifier !== 'string' || !identifier.trim() || ['.', '..'].includes(identifier.trim()) || /[/\\\s?#%]/.test(identifier)) return null
  try {
    const base = new URL(origin)
    if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password || base.pathname !== '/' || base.search || base.hash) return null
    return `${base.origin}/${prefix}/${encodeURIComponent(identifier)}`
  } catch { return null }
}

export async function sharePublicUrl(nav, url, title) {
  if (!url) return 'unavailable'
  const data = { title, url }
  if (typeof nav.share === 'function') {
    try {
      if (!nav.canShare || nav.canShare(data)) {
        await nav.share(data)
        return 'shared'
      }
    } catch (error) { if (error?.name === 'AbortError') return 'cancelled' }
  }
  return 'link'
}

// Devuelve éxito únicamente si alguno de los mecanismos confirma la copia.
export async function copyPublicUrl(nav, doc, url) {
  if (!url) return false
  try {
    if (typeof nav.clipboard?.writeText === 'function') {
      await nav.clipboard.writeText(url)
      return true
    }
  } catch { /* Intentar la alternativa compatible. */ }
  if (!doc?.body || typeof doc.execCommand !== 'function') return false
  const previous = doc.activeElement
  const field = doc.createElement('textarea')
  field.value = url
  field.readOnly = true
  field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px;'
  try {
    doc.body.appendChild(field)
    field.focus({ preventScroll: true })
    field.select()
    field.setSelectionRange(0, url.length)
    return doc.execCommand('copy') === true
  } catch { return false }
  finally { field.remove(); previous?.focus?.({ preventScroll: true }) }
}

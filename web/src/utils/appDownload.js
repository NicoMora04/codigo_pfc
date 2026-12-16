// Configuración explícita y segura para descargar la aplicación Android.
export function securePublicUrl(value) {
  if (typeof value !== 'string' || !value.trim() || /[\s\\]/.test(value.trim())) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}

export function appDownloadConfig(env = {}) {
  const downloadUrl = securePublicUrl(env.VITE_APP_DOWNLOAD_URL)
  return {
    downloadUrl,
    pageUrl: downloadUrl
  }
}
// Solo imágenes propias. Las fotografías locales previas se conservan para pruebas de carga.
export function opportunityImage(opportunity) {
  const id = opportunity?.id_oportunidad
  const version = opportunity?.imagen_version
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '') && /^[0-9a-f-]{36}\.(jpg|png)$/.test(version || '')) return { url: `/api/public/oportunidades/${id}/imagen?v=${version}`, texto_alternativo: '' }
  const own = opportunity?.imagen?.url
  return typeof own === 'string' && own.trim() ? opportunity.imagen : null
}

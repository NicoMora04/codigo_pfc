import { enlaceHttps, enlaceCorreo, enlaceTelefono } from './enlaces.js'
import { normalizarWhatsApp } from './redesSociales.js'
export const DESTINO_APP_DONACION = '/#gv-home-app'
export function accionDonacion(c = {}, contacto = {}, ancla) {
  const url = enlaceHttps(c.enlace)
  const directo = enlaceCorreo(contacto.email_contacto_publico) || normalizarWhatsApp(contacto.redes_sociales?.whatsapp) || enlaceTelefono(contacto.telefono_contacto_publico)
  const hrefContacto = ancla ? `#mp-${ancla}` : directo
  const modo = c.modo_donacion || 'automatico'
  if (modo === 'informativo') return null
  if (modo === 'app') return {href:DESTINO_APP_DONACION, label:'Conocer la aplicación'}
  if (modo === 'externo') return url ? {href:url,label:'Cómo donar'} : null
  if (modo === 'contacto') return hrefContacto ? {href:hrefContacto,label:'Consultar cómo donar'} : null
  if (modo !== 'automatico') return null
  return url ? {href:url,label:'Cómo donar'} : hrefContacto ? {href:hrefContacto,label:'Consultar cómo donar'} : null
}
export function donacionVisible(c = {}, contacto, ancla) {
  return Boolean(c.texto?.trim() || (c.modo_donacion === 'app' && accionDonacion(c,contacto,ancla)) || (['automatico','externo',undefined].includes(c.modo_donacion) && enlaceHttps(c.enlace)))
}

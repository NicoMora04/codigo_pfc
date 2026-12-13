import catalogo from './catalogo.json'
export { catalogo }
export function nuevoBloque(tipo, orden = 0) {
  if (!Object.hasOwn(catalogo.bloques, tipo)) throw new Error('Bloque desconocido')
  const b = catalogo.bloques[tipo]
  return { id: crypto.randomUUID(), tipo, titulo: b.nombre, contenido: structuredClone(b.inicial), orden, visible: true, estilo: {} }
}
export function crearDocumento(codigo, identidad = { nombre_visible: null, descripcion_publica: null }) {
  if (!Object.hasOwn(catalogo.plantillas, codigo)) throw new Error('Plantilla desconocida')
  const p = catalogo.plantillas[codigo]
  return { formato: 'MODULAR', version_esquema: 2, plantilla: { codigo, version: p.version }, identidad: structuredClone(identidad), contacto: { email_contacto_publico: null, telefono_contacto_publico: null, sitio_web_url: null, redes_sociales: {}, horario_atencion: {} }, tema: structuredClone(p.tema), bloques: p.bloques.map(nuevoBloque), imagenes: [] }
}
export function cambiarPlantilla(d, codigo, restablecerTema = false) {
  if (!Object.hasOwn(catalogo.plantillas, codigo)) throw new Error('Plantilla desconocida')
  const p = catalogo.plantillas[codigo]
  return { ...structuredClone(d), plantilla: { codigo, version: p.version }, tema: structuredClone(restablecerTema ? p.tema : d.tema) }
}

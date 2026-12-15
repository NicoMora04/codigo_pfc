import { apiFetchAutenticado } from './apiClient.js'
export const perfilesVersionados = import.meta.env.VITE_PERFILES_VERSIONADOS === 'true'
const ruta = '/organizaciones/mi-perfil/versionado'
const prefijoPrivado = `/api${ruta}/recursos/`
export function esRecursoPrivado(url) {
  return typeof url === 'string' && /^\/api\/organizaciones\/mi-perfil\/versionado\/recursos\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(url)
}
export async function versionado(path = '', method = 'GET', datos) {
  const options = { method, cache: 'no-store' }
  if (datos instanceof FormData) options.body = datos
  else if (datos !== undefined) { options.headers = { 'Content-Type': 'application/json' }; options.body = JSON.stringify(datos) }
  const res = await apiFetchAutenticado(ruta + path, options)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) { const e = new Error(body.error || 'No se pudo guardar el borrador'); e.status = res.status; e.contexto = body.contexto; throw e }
  return body
}
export async function cargarBorrador(datosLegados) {
  const { documento: d, ...estado } = await versionado()
  if (!d || !Array.isArray(d.imagenes) || !Array.isArray(d.bloques)) throw new Error('Documento de borrador inválido')
  const imagenes = d.imagenes.map(i => ({ ...i, id_imagen: i.id_recurso, url: prefijoPrivado + i.id_recurso }))
  const map = new Map(imagenes.flatMap(i => [[`/api/public/perfiles/recursos/${i.id_recurso}`, i.url], [i.url,i.url]]))
  for (const r of estado.recursos_legacy || []) if (imagenes.some(i=>i.id_recurso===r.id_recurso)) map.set(r.url_legacy,prefijoPrivado+r.id_recurso)
  const noticiasImagenesPendientes = d.formato === 'MODULAR' ? 0 : d.bloques.filter(b=>b.tipo==='ACTUALIDAD'&&Array.isArray(b.contenido?.items)).flatMap(b=>b.contenido.items).filter(x=>x.imagen&&!map.has(x.imagen)).length
  const secciones = d.bloques.map(b => ({ ...b, id_seccion: b.id, tipo_seccion: b.tipo,
    contenido: b.tipo === 'ACTUALIDAD' && Array.isArray(b.contenido?.items) ? { ...b.contenido, items: b.contenido.items.map(x=>({...x,imagen:map.get(x.imagen)||''})) } : b.contenido }))
  return { ...datosLegados, perfil: { ...datosLegados.perfil, ...estado, ...d.identidad, ...d.contacto,
    plantilla: { ...d.plantilla, nombre: d.plantilla.codigo === 'comunidad' ? 'Comunidad' : 'Clásica' },
    ...(d.formato === 'MODULAR' ? { documento_modular: d, plantilla: { ...d.plantilla, nombre: d.plantilla.codigo } } : {}),
    imagenes, secciones, noticias_imagenes_pendientes: noticiasImagenesPendientes } }
}
export function subirRecursoVersionado(tipo, archivo, alt, revision) {
  const form = new FormData(); form.append('revision', String(revision)); form.append('texto_alternativo', alt || ''); form.append('imagen', archivo)
  return versionado(`/imagenes/${tipo}`, 'POST', form)
}
export function subirVideoVersionado(archivo, revision) {
  const form = new FormData()
  form.append('revision', String(revision))
  form.append('video', archivo)
  return versionado('/videos', 'POST', form)
}
export async function obtenerBlobPrivado(url, signal) {
  if (!esRecursoPrivado(url)) throw new Error('Ruta de imagen privada inválida')
  const res = await apiFetchAutenticado(url.slice(4), { signal, cache: 'no-store' })
  if (!res.ok) throw Object.assign(new Error('No se pudo cargar la imagen privada'), { status: res.status })
  const blob = await res.blob()
  if (!['image/jpeg','image/png','video/mp4'].includes(blob.type) || !blob.size || blob.size > (blob.type==='video/mp4'?25:5)*1024*1024) throw new Error('Imagen privada inválida')
  return blob
}

export const convertirBorradorModular = revision => versionado('/modular/convertir','POST',{revision})
export const guardarBorradorModular = (revision,documento) => versionado('/modular','PUT',{revision,documento})

export const crearPerfilModular = codigo => versionado('/modular/crear','POST',{codigo})

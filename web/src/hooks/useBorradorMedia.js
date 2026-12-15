import { useEffect, useState } from 'react'
import { esRecursoPrivado, obtenerBlobPrivado } from '../services/perfilVersionadoWebService.js'
import { cargarMediaConReintentos } from '../services/borradorMediaCarga.js'

// Solo vistas institucionales. No persistir URLs blob ni enviarlas al servidor.
export function useBorradorMediaEstado(perfil) {
  const id = perfil?.id_perfil_publico || ''
  const revision = perfil?.revision_borrador || ''
  const rutas = [...new Set((perfil?.imagenes || []).map(i => i.url).filter(esRecursoPrivado))].join('|')
  const [intento, setIntento] = useState(0)
  const key = `${id}:${revision}:${rutas}:${intento}`
  const [estado, setEstado] = useState({ key: '', urls: {}, fallos: 0, cargando: true })
  useEffect(() => {
    const abort = new AbortController(), creadas = []
    let activo = true
    const lista = rutas.split('|').filter(Boolean)
    let resultado = { key, urls: {}, fallos: 0, cargando: lista.length > 0 }

    async function cargar() {
      for (const ruta of lista) {
        if (!activo) break
        try {
          const blob = await cargarMediaConReintentos(ruta, abort.signal, obtenerBlobPrivado)
          if (!activo) break
          const url = URL.createObjectURL(blob)
          creadas.push(url)
          resultado = { ...resultado, urls: { ...resultado.urls, [ruta]: url } }
          setEstado(resultado)
        } catch {
          if (!activo) break
          resultado = { ...resultado, fallos: resultado.fallos + 1 }
          setEstado(resultado)
        }
      }
      if (activo && lista.length) setEstado({ ...resultado, cargando: false })
    }
    cargar()
    return () => { activo = false; abort.abort(); creadas.forEach(url => URL.revokeObjectURL(url)) }
  }, [key, rutas])
  const actual = estado.key === key ? estado : { urls: {}, fallos: 0, cargando: Boolean(rutas) }
  return { ...actual, reintentar: () => setIntento(n => n + 1) }
}

// Mantener el contrato del editor existente.
export function useBorradorMedia(perfil) {
  return useBorradorMediaEstado(perfil).urls
}

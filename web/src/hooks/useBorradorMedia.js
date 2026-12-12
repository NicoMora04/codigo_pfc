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
    setEstado({ key, urls: {}, fallos: 0, cargando: lista.length > 0 })
    async function cargar() {
      for (const ruta of lista) {
        if (!activo) break
        try {
          const blob = await cargarMediaConReintentos(ruta, abort.signal, obtenerBlobPrivado)
          if (!activo) break
          const url = URL.createObjectURL(blob)
          creadas.push(url)
          setEstado(prev => prev.key === key ? { ...prev, urls: { ...prev.urls, [ruta]: url } } : prev)
        } catch {
          if (!activo) break
          setEstado(prev => prev.key === key ? { ...prev, fallos: prev.fallos + 1 } : prev)
        }
      }
      if (activo) setEstado(prev => prev.key === key ? { ...prev, cargando: false } : prev)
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

import { useEffect, useState } from 'react'
import { listarOportunidadesMiPerfil } from '../services/publicPortalService.js'

const vacio = { lista: [], disponibles: false, error: false }

// The private editor/preview must not depend on publication of the institutional page.
export function useOportunidadesPerfil(slug, habilitado = true) {
  const [estado, setEstado] = useState({ slug: null, ...vacio })
  const [consulta, setConsulta] = useState({ slug, habilitado })
  if (consulta.slug !== slug || consulta.habilitado !== habilitado) {
    setConsulta({ slug, habilitado })
    setEstado({ slug: null, ...vacio })
  }

  useEffect(() => {
    if (!habilitado) return
    const controller = new AbortController()
    let activo = true
    let ocupado = false

    async function cargar() {
      if (!activo || ocupado) return
      ocupado = true
      try {
        const lista = await listarOportunidadesMiPerfil({ signal: controller.signal })
        if (!Array.isArray(lista)) throw Error('Respuesta inválida')
        if (activo) setEstado({ slug, lista, disponibles: true, error: false })
      } catch {
        if (activo) setEstado({ slug, ...vacio, error: true })
      } finally {
        ocupado = false
      }
    }

    cargar()
    const timer = setInterval(() => {
      if (document.visibilityState !== 'hidden') cargar()
    }, 30000)
    window.addEventListener('focus', cargar)
    return () => {
      activo = false
      controller.abort()
      clearInterval(timer)
      window.removeEventListener('focus', cargar)
    }
  }, [slug, habilitado])

  return habilitado && estado.slug === slug ? estado : vacio
}

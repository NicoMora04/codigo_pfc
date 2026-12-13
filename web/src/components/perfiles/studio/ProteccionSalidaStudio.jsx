import { useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'
import { NavegacionProtegidaContext } from '../../../routes/NavegacionProtegidaContext.js'

// beforeunload cubre recarga, cierre y navegación fuera del portal. No se
// fuerza la navegación ni se guardan borradores privados en el navegador.
export function usarAvisoRecarga(activo) {
  useLayoutEffect(() => {
    if (!activo) return
    const avisar = evento => {
      evento.preventDefault()
      // Compatibilidad con navegadores que todavía consultan returnValue.
      evento.returnValue = true
    }
    window.addEventListener('beforeunload', avisar, true)
    return () => window.removeEventListener('beforeunload', avisar, true)
  }, [activo])
}

function DialogoSalida({ ocupado, permanecer, salir }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialogo = ref.current
    const anterior = document.activeElement
    // showModal bloquea interacción con el fondo y gestiona el foco.
    if (typeof dialogo.showModal === 'function') dialogo.showModal()
    if (!dialogo.open) dialogo.setAttribute('open', '') // entornos DOM sin API de diálogo
    dialogo.querySelector('button')?.focus()
    return () => {
      if (typeof dialogo.close === 'function' && dialogo.open) dialogo.close()
      if (dialogo.open) dialogo.removeAttribute('open')
      if (anterior?.isConnected) anterior.focus?.()
    }
  }, [])
  return <dialog ref={ref} className="gvs-modal gvs-salida-modal" aria-labelledby="gvs-salida-titulo" aria-describedby="gvs-salida-texto" aria-modal="true" onCancel={e=>{e.preventDefault();permanecer()}} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();permanecer()}}}>
    <h2 id="gvs-salida-titulo">{ocupado?'Operación en curso':'Hay cambios sin guardar'}</h2>
    <p id="gvs-salida-texto">{ocupado?'Esperá a que termine la operación antes de salir del constructor.':'Si salís ahora, perderás las modificaciones que todavía no se guardaron en el servidor.'}</p>
    <div className="gvs-inline">
      <button className="gvs-button" type="button" onClick={permanecer}>Seguir editando</button>
      {!ocupado&&<button className="gvs-button gvs-danger" type="button" onClick={salir}>Salir sin guardar</button>}
    </div>
  </dialog>
}

function BloqueoRouter({ activo, ocupado }) {
  const protegido = useRef(activo)
  useLayoutEffect(() => { protegido.current = activo }, [activo])
  const debeBloquear = useCallback(({currentLocation, nextLocation}) =>
    protegido.current && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search), [])
  const bloqueo = useBlocker(debeBloquear)
  // Si el guardado automático finaliza mientras se consulta la salida,
  // permanecer en el editor; nunca navegar automáticamente al quedar limpio.
  useEffect(() => {
    if (!activo && bloqueo.state === 'blocked') bloqueo.reset()
  }, [activo, bloqueo])
  if (bloqueo.state !== 'blocked' || !activo) return null
  return <DialogoSalida ocupado={ocupado} permanecer={()=>bloqueo.reset()} salir={()=>bloqueo.proceed()} />
}

export default function ProteccionSalidaStudio({ activo, ocupado=false }) {
  usarAvisoRecarga(activo)
  const dataRouter = useContext(NavegacionProtegidaContext)
  return dataRouter ? <BloqueoRouter activo={activo} ocupado={ocupado} /> : null
}

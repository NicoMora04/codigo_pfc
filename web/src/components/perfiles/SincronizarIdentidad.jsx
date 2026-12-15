import { useRef, useState } from 'react'
import { versionado } from '../../services/perfilVersionadoWebService.js'
import DialogoSincronizacion from './DialogoSincronizacion.jsx'
import './sincronizarIdentidad.css'

export const sincronizacionHabilitada = import.meta.env.VITE_MF048_SINCRONIZACION === 'true'

export default function SincronizarIdentidad({
  revision,
  codigo = 'comunidad',
  disabled = false,
  onAplicar,
  onActualizado,
  presentacionDashboard = false,
}) {
  const [previa, setPrevia] = useState(null)
  const [correo, setCorreo] = useState(false)
  const [telefono, setTelefono] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const lock = useRef(false)
  const boton = useRef(null)

  async function consultar() {
    if (lock.current || disabled) return

    lock.current = true
    setOcupado(true)
    setError('')
    setMensaje('')
    setCorreo(false)
    setTelefono(false)

    try {
      const r = await versionado('/modular/sincronizar')
      if (
        (r.revision !== null && String(r.revision) !== String(revision)) ||
        (r.revision === null && revision != null)
      ) {
        throw Error('El perfil cambió. Volvé a Mi perfil y recuperá el borrador antes de sincronizar.')
      }
      setPrevia(r)
    } catch (e) {
      setError(e.message)
    } finally {
      lock.current = false
      setOcupado(false)
    }
  }

  async function aplicar() {
    if (!previa || disabled || lock.current) return

    lock.current = true
    setOcupado(true)
    setError('')

    try {
      const solicitud = {
        revision: previa.revision,
        huella: previa.huella,
        codigo,
        correo,
        telefono,
      }
      const r = onAplicar
        ? await onAplicar(solicitud)
        : await versionado('/modular/sincronizar', 'POST', solicitud)

      if (!r || r === false) {
        throw Error('No se confirmó la sincronización. Revisá el estado del borrador.')
      }
      if (onActualizado) await onActualizado(r)
      setMensaje('Borrador sincronizado. La publicación vigente no cambió.')
    } catch (e) {
      setError((e.message || 'No se pudo sincronizar') + '. Consultá nuevamente antes de reintentar.')
    } finally {
      setPrevia(null)
      lock.current = false
      setOcupado(false)
    }
  }

  function cancelar() {
    if (!lock.current) setPrevia(null)
  }

  return (
    <section className="gv-sync-identidad" aria-label="Sincronización institucional">
      {presentacionDashboard && (
        <div className="gv-dashboard-sync-copy">
          <h2>Sincronización de datos institucionales</h2>
          <p>Actualizá el borrador con la información registrada en la aplicación móvil.</p>
        </div>
      )}
      <button
        ref={boton}
        className="secondary-button"
        type="button"
        disabled={disabled || ocupado || Boolean(previa)}
        onClick={consultar}
      >
        {presentacionDashboard ? 'Sincronizar datos' : 'Sincronizar datos desde la aplicación'}
      </button>
      {disabled && <p>Guardá los cambios y finalizá las operaciones pendientes antes de sincronizar.</p>}
      {previa && (
        <DialogoSincronizacion
          previa={previa}
          correo={correo}
          telefono={telefono}
          onCorreo={setCorreo}
          onTelefono={setTelefono}
          ocupado={ocupado}
          disabled={disabled}
          onConfirmar={aplicar}
          onCancelar={cancelar}
          botonOrigen={boton}
        />
      )}
      {ocupado && !previa && <p role="status">Consultando datos de la aplicación…</p>}
      {error && <p role="alert">{error}</p>}
      {mensaje && <p role="status">{mensaje}</p>}
    </section>
  )
}

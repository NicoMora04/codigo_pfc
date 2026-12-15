import { useId, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

function Dato({ nombre, disponible, detalle }) {
  return (
    <div className="gv-sync-data-row">
      <dt>{nombre}</dt>
      <dd>
        <span className={disponible ? 'gv-sync-available' : 'gv-sync-unavailable'}>
          {disponible ? 'Disponible' : 'No disponible'}
        </span>
        {detalle && <span className="gv-sync-data-detail">{detalle}</span>}
      </dd>
    </div>
  )
}

export default function DialogoSincronizacion({
  previa, correo, telefono, onCorreo, onTelefono, ocupado, disabled,
  onConfirmar, onCancelar, botonOrigen,
}) {
  const ref = useRef(null)
  const titulo = useId()
  const descripcion = useId()
  const datos = previa.datos

  useLayoutEffect(() => {
    const dialogo = ref.current
    const origen = botonOrigen.current

    if (typeof dialogo.showModal === 'function') dialogo.showModal()
    // Compatibilidad con entornos de pruebas sin la API nativa.
    if (!dialogo.open) dialogo.setAttribute('open', '')
    dialogo.querySelector('[data-sync-cancel]')?.focus()

    return () => {
      if (typeof dialogo.close === 'function' && dialogo.open) dialogo.close()
      if (dialogo.open) dialogo.removeAttribute('open')
      // El botón de origen se habilita al desmontar el diálogo.
      queueMicrotask(() => {
        if (origen?.isConnected && !origen.disabled) origen.focus()
      })
    }
  }, [botonOrigen])

  function cerrar(evento) {
    evento.preventDefault()
    if (!ocupado) onCancelar()
  }

  return createPortal(
    <dialog
      ref={ref}
      className="gv-sync-dialog"
      aria-modal="true"
      aria-labelledby={titulo}
      aria-describedby={descripcion}
      aria-busy={ocupado}
      onCancel={cerrar}
      onKeyDown={evento => {
        if (evento.key === 'Escape') {
          evento.stopPropagation()
          cerrar(evento)
        }
      }}
    >
      <header className="gv-sync-dialog-header">
        <span className="gv-sync-dialog-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.5 8a7 7 0 0 1 12-2L20 9M4 15l2.5 3a7 7 0 0 0 12-2" />
          </svg>
        </span>
        <button type="button" className="gv-sync-close" aria-label="Cerrar sincronización" disabled={ocupado} onClick={onCancelar}>×</button>
      </header>
      <h2 id={titulo}>Sincronizar datos de la organización</h2>
      <p id={descripcion}>Actualizá tu borrador con la información registrada en la aplicación móvil.</p>
      <h3>{datos.nombre}</h3>
      <p className="gv-sync-data-title">Datos disponibles para sincronizar</p>
      <dl className="gv-sync-data">
        <Dato nombre="Descripción" disponible={Boolean(datos.descripcion)} detalle={datos.descripcion} />
        <Dato nombre="Logo" disponible={Boolean(datos.logo)} />
        <Dato nombre="Imagen de portada" disponible={Boolean(datos.portada)} />
      </dl>
      <p>Se actualizarán únicamente los datos disponibles, conservando tu diseño y el resto del contenido.</p>
      {previa.revision === null && <p>Se creará un borrador privado.</p>}
      {previa.formato === 'LEGADO' && previa.revision !== null && (
        <p>Tu borrador anterior se actualizará al formato del constructor actual.</p>
      )}
      {(datos.correo || datos.telefono) && (
        <fieldset className="gv-sync-contact">
          <legend>Contacto público (opcional)</legend>
          {datos.correo && (
            <label>
              <input type="checkbox" checked={correo} disabled={ocupado} onChange={e => onCorreo(e.target.checked)} />
              Mostrar mi correo de acceso como contacto público
            </label>
          )}
          {datos.telefono && (
            <label>
              <input type="checkbox" checked={telefono} disabled={ocupado} onChange={e => onTelefono(e.target.checked)} />
              Mostrar mi teléfono como contacto público
            </label>
          )}
        </fieldset>
      )}
      <div className="gv-sync-notice">
        <p>Las oportunidades de voluntariado, las categorías y la ubicación autorizada se consultan automáticamente. No necesitás sincronizarlas.</p>
        <p><strong>Los cambios no serán públicos hasta que publiques tu perfil.</strong></p>
      </div>
      {ocupado && <p role="status">Procesando sincronización…</p>}
      <div className="gv-sync-dialog-actions">
        <button type="button" data-sync-cancel className="secondary-button" disabled={ocupado} onClick={onCancelar}>Cancelar</button>
        <button type="button" className="primary-button" disabled={disabled || ocupado} onClick={onConfirmar}>
          {ocupado ? 'Sincronizando…' : 'Confirmar sincronización'}
        </button>
      </div>
    </dialog>,
    document.body,
  )
}

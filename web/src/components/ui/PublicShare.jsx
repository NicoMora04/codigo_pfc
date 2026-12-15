import { useEffect, useId, useRef, useState } from 'react'
import { copyPublicUrl, publicShareUrl, sharePublicUrl } from '../../utils/publicShare.js'
import './public-share.css'

function ShareIcon({ name }) {
  const paths = {
    dots: 'M5 12h.01M12 12h.01M19 12h.01',
    share: 'M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7',
    copy: 'M8 8h12v13H8zM16 8V3H3v13h5',
  }

  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={name === 'dots' ? 3.5 : 1.7}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export default function PublicShare({
  kind, identifier, title, label, className = '', children, compact = false,
}) {
  const url = publicShareUrl(kind, identifier, window.location.origin)
  const panelId = useId()
  const trigger = useRef(null)
  const root = useRef(null)
  const firstAction = useRef(null)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!compact || !open) return

    firstAction.current?.focus()

    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false)
    }

    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }

    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)

    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [compact, open])

  useEffect(() => {
    if (!compact || open || message !== 'Enlace copiado') return

    const timer = setTimeout(() => setMessage(''), 2500)
    return () => clearTimeout(timer)
  }, [compact, open, message])

  if (!url) return null

  function close() {
    setOpen(false)
    setMessage('')
    trigger.current?.focus()
  }

  function toggle() {
    if (open) {
      close()
    } else {
      setMessage('')
      setOpen(true)
    }
  }

  async function share() {
    setMessage('')
    setBusy(true)

    try {
      const result = await sharePublicUrl(navigator, url, title)

      if (result === 'shared') {
        setMessage('Enlace enviado al menú de compartir.')
        if (compact) {
          setOpen(false)
          trigger.current?.focus()
        }
      } else if (result === 'cancelled') {
        if (compact) {
          setOpen(false)
          trigger.current?.focus()
        }
      } else {
        setMessage(compact
          ? 'No se pudo abrir el menú de compartir. Podés copiar el enlace.'
          : 'No se pudo abrir el menú de compartir. Podés copiar o abrir el enlace.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    setMessage('')
    setBusy(true)

    try {
      const copied = await copyPublicUrl(navigator, document, url)

      if (copied && compact) {
        setOpen(false)
        trigger.current?.focus()
      }

      setMessage(copied ? 'Enlace copiado' : compact
        ? 'No pudimos copiar automáticamente. Seleccioná y copiá la dirección que se muestra abajo.'
        : 'Podés abrir el enlace o mantenerlo presionado para copiarlo manualmente.')
    } finally {
      setBusy(false)
    }
  }

  // Menú compacto reutilizado por oportunidades y perfiles públicos.
  if (compact) {
    return (
      <div ref={root} className={`gv-public-share gv-public-share--compact ${className}`}>
        <button ref={trigger} type="button" className="gv-share-dots"
          aria-label={label} aria-expanded={open} aria-controls={panelId}
          aria-disabled={busy} onClick={() => !busy && toggle()}>
          <ShareIcon name="dots" />
        </button>

        {open && (
          <div id={panelId} className="gv-public-share-panel gv-share-compact-panel"
            role="group" aria-label="Opciones de compartir">
            <button ref={firstAction} type="button" disabled={busy} onClick={share}>
              <ShareIcon name="share" />
              <span>Compartir enlace</span>
            </button>
            <button type="button" disabled={busy} onClick={copy}>
              <ShareIcon name="copy" />
              <span>Copiar enlace</span>
            </button>
            {message && <p role="status">{message}</p>}
            {message.startsWith('No pudimos copiar') && (
              <input className="gv-share-manual-url" aria-label="Enlace para copiar manualmente"
                readOnly value={url} onFocus={event => event.target.select()} />
            )}
          </div>
        )}

        {!open && message && <p className="gv-share-feedback" role="status">{message}</p>}
      </div>
    )
  }

  return (
    <div className={`gv-public-share ${className}`}>
      <button ref={trigger} type="button" className="gv-button gv-button--secondary"
        aria-expanded={open} aria-controls={panelId} disabled={busy} onClick={toggle}>
        {children}{label}
      </button>
      {open && (
        <div id={panelId} className="gv-public-share-panel"
          onKeyDown={event => { if (event.key === 'Escape' && !busy) close() }}>
          <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
          <div className="gv-public-share-actions">
            <button type="button" className="gv-button gv-button--primary" disabled={busy} onClick={share}>
              Compartir enlace
            </button>
            <button type="button" className="gv-button gv-button--secondary" disabled={busy} onClick={copy}>
              Copiar enlace
            </button>
            <a className="gv-button gv-button--secondary" href={url} target="_blank" rel="noopener noreferrer">
              Abrir enlace
            </a>
            <button type="button" className="gv-button gv-button--secondary" disabled={busy} onClick={close}>
              Cerrar
            </button>
          </div>
          {message && <p role="status">{message}</p>}
        </div>
      )}
    </div>
  )
}

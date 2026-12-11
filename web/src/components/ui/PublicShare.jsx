import { useId, useRef, useState } from 'react'
import { copyPublicUrl, publicShareUrl, sharePublicUrl } from '../../utils/publicShare.js'
import './public-share.css'

export default function PublicShare({ kind, identifier, title, label, className = '', children }) {
  const url = publicShareUrl(kind, identifier, window.location.origin)
  const panelId = useId()
  const trigger = useRef(null)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!url) return null
  function close() { setOpen(false); setMessage(''); trigger.current?.focus() }
  async function share() {
    setMessage(''); setBusy(true)
    try {
      const result = await sharePublicUrl(navigator, url, title)
      if (result === 'shared') setMessage('Enlace enviado al menú de compartir.')
      else if (result !== 'cancelled') setMessage('No se pudo abrir el menú de compartir. Podés copiar o abrir el enlace.')
    } finally { setBusy(false) }
  }
  async function copy() {
    setMessage(''); setBusy(true)
    try {
      const copied = await copyPublicUrl(navigator, document, url)
      setMessage(copied ? 'Enlace copiado' : 'Podés abrir el enlace o mantenerlo presionado para copiarlo manualmente.')
    } finally { setBusy(false) }
  }
  return <div className={`gv-public-share ${className}`}>
    <button ref={trigger} type="button" className="gv-button gv-button--secondary" aria-expanded={open} aria-controls={panelId} disabled={busy} onClick={()=>open ? close() : (setMessage(''),setOpen(true))}>{children}{label}</button>
    {open && <div id={panelId} className="gv-public-share-panel" onKeyDown={e=>{if(e.key==='Escape'&&!busy) close()}}>
      <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
      <div className="gv-public-share-actions">
        <button type="button" className="gv-button gv-button--primary" disabled={busy} onClick={share}>Compartir enlace</button>
        <button type="button" className="gv-button gv-button--secondary" disabled={busy} onClick={copy}>Copiar enlace</button>
        <a className="gv-button gv-button--secondary" href={url} target="_blank" rel="noopener noreferrer">Abrir enlace</a>
        <button type="button" className="gv-button gv-button--secondary" disabled={busy} onClick={close}>Cerrar</button>
      </div>
      {message && <p role="status">{message}</p>}
    </div>}
  </div>
}

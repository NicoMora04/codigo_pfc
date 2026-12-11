// Iconos center y fit de mobile/src/components/map/mapControls.js.
export default function PublicMapFrameControl({ onFrame, multiple = false, disabled = false }) {
  const label = multiple ? 'Encuadrar resultados' : 'Centrar ubicación'
  return <button type="button" className="gv-public-map-frame" aria-label={label}
    title={label} onClick={onFrame} disabled={disabled}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {multiple ? <><path d="M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5"/><rect x="8" y="8" width="8" height="8" rx="1"/></>
        : <><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3 M12 19v3 M2 12h3 M19 12h3"/></>}
    </svg>
  </button>
}

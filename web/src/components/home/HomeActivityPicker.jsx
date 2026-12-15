import { useEffect, useRef, useState } from 'react'
import OpportunityCategoryCover from '../ui/OpportunityCategoryCover.jsx'

// Opciones nativas de tipo radio: navegación por teclado y selección única.
export default function HomeActivityPicker({ value, onChange, types, loading, error }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null), trigger = useRef(null)
  const disabled = loading || !!error
  const options = [{ id_tipo_actividad: '', nombre: 'Todas las actividades' }, ...types]
  const selected = options.find(option => String(option.id_tipo_actividad) === value) || options[0]
  useEffect(() => {
    if (!open) return
    function outside(event) { if (!root.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    root.current?.querySelector('input:checked')?.focus()
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  function choose(id) { if (value !== String(id)) onChange(String(id)); setOpen(false); trigger.current?.focus() }
  return <div className="gv-activity-picker" ref={root} onKeyDown={event => {
    if (event.key === 'Escape' && open) { event.preventDefault(); setOpen(false); trigger.current?.focus() }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <button ref={trigger} type="button" id="homeActivity" className="gv-activity-trigger" disabled={disabled} aria-expanded={open && !disabled} aria-controls="homeActivityOptions" aria-labelledby="homeActivityLabel homeActivityValue" onClick={() => setOpen(v => !v)}>
      <span className="gv-activity-icon"><OpportunityCategoryCover category={selected.nombre}/></span>
      <span id="homeActivityValue">{loading ? 'Cargando categorías…' : error ? 'Categorías no disponibles' : selected.nombre}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div id="homeActivityOptions" className="gv-activity-options" role="group" aria-labelledby="homeActivityLabel" hidden={!open || disabled}>
      {options.map(option => { const id = String(option.id_tipo_actividad); return <label key={id} className="gv-activity-option" onPointerDown={event => { if (event.button === 0 && event.target.tagName !== 'INPUT') event.preventDefault() }} onClick={event => { if (event.target.tagName !== 'INPUT') { event.preventDefault(); choose(id) } }}>
        <input type="radio" name="homeActivityChoice" value={id} checked={value === id} onChange={() => onChange(id)} onClick={() => choose(id)} onKeyDown={event => { if(event.key === 'Enter'){event.preventDefault();choose(id)} }}/>
        <span className="gv-activity-icon"><OpportunityCategoryCover category={option.nombre}/></span><span>{option.nombre}</span>
      </label> })}
    </div>
  </div>
}

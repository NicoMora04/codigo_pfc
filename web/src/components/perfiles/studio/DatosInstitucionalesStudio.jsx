import { useState } from 'react'
import { EtiquetaInstitucional } from '../../ui/EtiquetasInstitucionales.jsx'
import {
  buscarUbicaciones,
  actualizarTiposActividadMiPerfil,
  actualizarUbicacionMiPerfil,
} from '../../../services/publicPortalService.js'

// The same institutional service is used by the contextual location and category panels.
export default function DatosInstitucionalesStudio({
  tipos = [], seleccionInicial = [], ubicacion, onActualizado, seccion = 'todo',
}) {
  const claveSeleccion = seleccionInicial.map(Number).sort((a, b) => a - b).join(',')
  const [seleccionRecibida, setSeleccionRecibida] = useState(claveSeleccion)
  const [ids, setIds] = useState(seleccionInicial)
  if (seleccionRecibida !== claveSeleccion) {
    setSeleccionRecibida(claveSeleccion)
    setIds(seleccionInicial)
  }
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState([])
  const [loc, setLoc] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function run(fn) {
    if (busy) return
    setBusy(true)
    setMsg('')
    setErr('')
    try {
      await fn()
    } catch (e) {
      setErr(e.message || 'No se pudo realizar la operación')
    } finally {
      setBusy(false)
    }
  }

  const guardarCategorias = () => run(async () => {
    await actualizarTiposActividadMiPerfil(ids)
    await onActualizado?.()
    setMsg('Tipos de actividad actualizados')
  })
  const buscar = () => run(async () => {
    const r = await buscarUbicaciones(query)
    setResultados(r)
    if (!r.length) setMsg('No hay coincidencias')
  })
  const guardarUbicacion = () => {
    if (!loc || !window.confirm('Actualizar la ubicación institucional con los datos seleccionados. ¿Continuar?')) return
    run(async () => {
      const latitud = Number(loc.latitud)
      const longitud = Number(loc.longitud)
      if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) throw Error('Coordenadas inválidas')
      await actualizarUbicacionMiPerfil({
        latitud, longitud,
        direccion: loc.direccion || loc.nombre || null,
        localidad: loc.localidad || null,
        provincia: loc.provincia || null,
      })
      await onActualizado?.()
      setMsg('Ubicación actualizada')
    })
  }

  return <section className="gvb-institutional-fields">
    <p className="gvs-hint">Estos datos se guardan en la organización, independientemente del borrador de la página.</p>
    <fieldset disabled={busy} className="gvs-fieldset">
      {seccion !== 'ubicacion' && <>
        <h3>Tipos de actividad</h3>
        <div className="gv-institution-category-options">
        {tipos.map(t => <label className="gvs-check" key={t.id_tipo_actividad}>
          <input type="checkbox" checked={ids.includes(Number(t.id_tipo_actividad))}
            onChange={e => setIds(x => e.target.checked
              ? [...x, Number(t.id_tipo_actividad)] : x.filter(id => id !== Number(t.id_tipo_actividad)))} />
          <EtiquetaInstitucional nombre={t.nombre} />
        </label>)}
        </div>
        <button className="gvs-button" type="button" onClick={guardarCategorias}>Guardar categorías</button>
      </>}
      {seccion !== 'categorias' && <>
        <h3>Ubicación institucional</h3>
        <p className="gvs-hint">{[ubicacion?.direccion, ubicacion?.localidad, ubicacion?.provincia].filter(Boolean).join(', ') || 'Sin ubicación pública'}</p>
        <label className="gvs-field">Buscar ubicación
          <input value={query} onChange={e => { setQuery(e.target.value); setResultados([]); setLoc(null) }} />
        </label>
        <button type="button" className="gvs-button" disabled={query.trim().length < 3} onClick={buscar}>Buscar</button>
        {resultados.map((x, i) => <button className="gvs-button" key={x.placeId || i} type="button"
          aria-pressed={loc === x} onClick={() => setLoc(x)}>{x.nombre} {x.detalle}</button>)}
        <button className="gvs-button" disabled={!loc} type="button" onClick={guardarUbicacion}>Guardar ubicación</button>
      </>}
    </fieldset>
    {err && <p role="alert">{err}</p>}
    {msg && <p role="status">{msg}</p>}
  </section>
}

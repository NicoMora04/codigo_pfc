import { useRef, useState } from 'react'
import { fuentes, estiloTexto } from '../modular/textoFormato.jsx'

const pesos = [[400, 'Normal (400)'], [500, 'Medio (500)'], [600, 'Seminegrita (600)'], [700, 'Negrita (700)']]
const alineaciones = [
  ['izquierda', 'Alinear a la izquierda'], ['centro', 'Centrar texto'],
  ['derecha', 'Alinear a la derecha'], ['justificado', 'Justificar texto'],
]

function IconoAlineacion({ tipo }) {
  const largos = tipo === 'justificado' ? [16, 16, 16, 16] : [16, 10, 13, 8]
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    {largos.map((largo, i) => {
      const x = tipo === 'centro' ? (24 - largo) / 2 : tipo === 'derecha' ? 20 - largo : 4
      return <path key={i} d={`M${x} ${5 + i * 5}h${largo}`} />
    })}
  </svg>
}

function FuenteVisual({ value, cambiar }) {
  const [abierto, setAbierto] = useState(false)
  const disparador = useRef(null)
  const cerrar = () => { setAbierto(false); disparador.current?.focus() }
  return (
    <div className="gvs-font-control" onKeyDown={e => { if (abierto && e.key === 'Escape') { e.stopPropagation(); cerrar() } }}>
      <span className="gvs-format-label">Fuente</span>
      <button ref={disparador} type="button" className="gvs-font-trigger" aria-label={`Fuente: ${value === 'system' ? 'Sistema' : value || 'Heredada'}`} aria-expanded={abierto} onClick={() => setAbierto(v => !v)}>
        <span style={estiloTexto({ fuente: value })}>{value === 'system' ? 'Sistema' : value || 'Heredada'}</span><span aria-hidden="true">▾</span>
      </button>
      {abierto && <div className="gvs-font-menu" role="group" aria-label="Elegir fuente">
        <button type="button" aria-pressed={!value} onClick={() => { cambiar(undefined); cerrar() }}>Heredada</button>
        {fuentes.map(fuente => <button type="button" key={fuente} aria-pressed={value === fuente} style={estiloTexto({ fuente })} onClick={() => { cambiar(fuente); cerrar() }}>
          {fuente === 'system' ? 'Sistema' : fuente}<span aria-hidden="true">Aa</span>
        </button>)}
      </div>}
    </div>
  )
}

export default function BarraTipografiaStudio({ actual, aplicar, fragmento, deshabilitada }) {
  const [mas, setMas] = useState(false)
  const numerico = k => e => aplicar(k, e.target.value === '' ? undefined : Number(e.target.value))
  const boton = (k, label, texto, activo, cambio) => (
    <button key={k} type="button" className="gvs-format-button" title={label} aria-label={label} aria-pressed={activo} onClick={cambio}>{texto}</button>
  )
  return (
    <fieldset disabled={deshabilitada} className="gvs-format gvs-word-format" aria-label="Formato de texto">
      <div className="gvs-font-size-row">
        <FuenteVisual value={actual.fuente} cambiar={v => aplicar('fuente', v)} />
        <label className="gvs-format-label gvs-font-size">Tamaño (px)
          <select value={actual.tamano ?? ''} onChange={numerico('tamano')}>
            <option value="">Heredado</option>
            {Array.from({ length: 53 }, (_, i) => i + 12).map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="gvs-format-row" role="group" aria-label="Énfasis y color">
        {boton('peso', 'Negrita', <b>N</b>, actual.peso === 700, () => aplicar('peso', actual.peso === 700 ? 400 : 700))}
        {boton('cursiva', 'Cursiva', <i>C</i>, actual.cursiva === true, () => aplicar('cursiva', !actual.cursiva))}
        {boton('subrayado', 'Subrayado', <u>S</u>, actual.subrayado === true, () => aplicar('subrayado', !actual.subrayado))}
        <label className="gvs-format-color" title="Color del texto">
          <span aria-hidden="true">A</span>
          <input type="color" aria-label="Color del texto" value={actual.color || '#164c40'} onChange={e => aplicar('color', e.target.value)} />
        </label>
        {actual.color && <button type="button" className="gvs-format-button" title="Heredar color del texto" aria-label="Heredar color del texto" onClick={() => aplicar('color', undefined)}>↺</button>}
      </div>
      {!fragmento && <div className="gvs-format-row" role="group" aria-label="Alineación del texto">
        {alineaciones.map(([tipo, label]) => boton(tipo, label, <IconoAlineacion tipo={tipo} />, actual.alineacion === tipo, () => aplicar('alineacion', actual.alineacion === tipo ? undefined : tipo)))}
        <button type="button" className="gvs-format-button" title="Heredar alineación" aria-label="Heredar alineación" disabled={!actual.alineacion} onClick={() => aplicar('alineacion', undefined)}>↺</button>
      </div>}
      <button type="button" className="gvs-format-more" aria-expanded={mas} onClick={() => setMas(v => !v)}>Ajustes precisos <span aria-hidden="true">{mas ? '−' : '+'}</span></button>
      {mas && <div className="gvs-format-precise">
        <label className="gvs-field">Grosor<select value={actual.peso ?? ''} onChange={numerico('peso')}><option value="">Heredado</option>{pesos.map(([v, texto]) => <option key={v} value={v}>{texto}</option>)}</select></label>
        {!fragmento && <label className="gvs-field">Interlineado<select value={actual.interlineado ?? ''} onChange={numerico('interlineado')}><option value="">Heredado</option>{[1, 1.25, 1.5, 1.75, 2].map(v => <option key={v} value={v}>{v}</option>)}</select></label>}
        <label className="gvs-field">Espaciado entre letras<select value={actual.letras ?? ''} onChange={numerico('letras')}><option value="">Heredado</option>{[-1, 0, 1, 2, 3, 4].map(v => <option key={v} value={v}>{v} px</option>)}</select></label>
        <div className="gvs-format-inherit">
          {actual.cursiva !== undefined && <button type="button" className="gvs-button" onClick={() => aplicar('cursiva', undefined)}>Heredar cursiva</button>}
          {actual.subrayado !== undefined && <button type="button" className="gvs-button" onClick={() => aplicar('subrayado', undefined)}>Heredar subrayado</button>}
        </div>
      </div>}
    </fieldset>
  )
}

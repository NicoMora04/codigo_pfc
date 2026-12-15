import { useState } from 'react'
import { unificarPagina, gruposUnificacion } from './unificarEstilos.js'
import { catalogo } from '../modular/modelo.js'
import { admiteColumnas, disenoBloque } from '../modular/disenos.js'
import { estiloAplicable } from './estilosStudio.js'
import { tipografias } from '../modular/tipografias.js'
import { DisenosStudio } from './PropiedadesStudio.jsx'

const paletas = [
  { nombre: 'Solidaria', colores: ['#1F6F5C', '#E6F2EF', '#F4B942', '#FFFFFF', '#1F2937'] },
  { nombre: 'Océano', colores: ['#214D70', '#E3EFF7', '#D9A543', '#FFFFFF', '#223549'] },
  { nombre: 'Naturaleza', colores: ['#465D36', '#E7EDDA', '#D5A552', '#FDFCF7', '#293526'] },
  { nombre: 'Cálida', colores: ['#884637', '#F6E5D9', '#E0AD63', '#FFFDF9', '#43312D'] },
  { nombre: 'Institucional', colores: ['#30445F', '#E6EAF1', '#B7C9DB', '#FFFFFF', '#273344'] },
  { nombre: 'Minimalista', colores: ['#303A40', '#EDF0F1', '#D8BC85', '#FFFFFF', '#24282C'] },
]
const claves = ['color_primario', 'color_secundario', 'color_acento', 'color_fondo', 'color_texto']

function Opciones({ titulo, valor, opciones, cambiar }) {
  return <section className="gvb-option-group">
    <h3>{titulo}</h3>
    <div className="gvb-options">
      {opciones.map(([v, label]) => <button type="button" key={String(v)} aria-pressed={valor === v} className="gvb-option" onClick={() => cambiar(v)}>{label}</button>)}
    </div>
  </section>
}

export function AparienciaPagina({ documento, editar, confirmar }) {
  const t = documento.tema
  const [grupos, setGrupos] = useState(Object.keys(gruposUnificacion))
  const aplicar = paleta => {
    const accion = () => editar(d => claves.forEach((k, i) => { d.tema[k] = paleta.colores[i] }))
    const esPredefinida = paletas.some(p => claves.every((k, i) => t[k]?.toUpperCase() === p.colores[i]))
    const original = catalogo.plantillas[documento.plantilla.codigo]?.tema
    if (esPredefinida || claves.every(k => t[k] === original?.[k])) accion()
    else confirmar({ titulo: `Aplicar paleta ${paleta.nombre}`, texto: 'Cambiarán los colores generales personalizados. Los colores de cada sección se conservan. Podés deshacer el cambio.', accion })
  }
  return <>
    <p className="gvb-muted">Elegí combinaciones listas para usar. No se modifican tus textos ni fotografías.</p>
    <section className="gvb-option-group">
      <h3>Paletas de colores</h3>
      <div className="gvb-palettes">
        {paletas.map(p => <button key={p.nombre} type="button" className="gvb-palette" aria-pressed={claves.every((k, i) => t[k]?.toUpperCase() === p.colores[i])} onClick={() => aplicar(p)}>
          <span className="gvb-palette-colors" aria-hidden="true">{p.colores.slice(0, 4).map(c => <i key={c} style={{ background: c }} />)}</span>
          <span>{p.nombre}</span>
        </button>)}
      </div>
    </section>
    <section className="gvb-option-group">
      <h3>Estilo de texto</h3>
      <div className="gvb-font-grid">
        {Object.entries(tipografias).filter(([id]) => id !== 'system' || t.tipografia === id).map(([id, estilo]) => (
          <button type="button" className="gvb-font-choice" key={id} aria-label={estilo.nombre} aria-pressed={t.tipografia === id}
            onClick={() => editar(d => { d.tema.tipografia = id })}>
            <span className="gvb-font-sample" style={{ fontFamily: estilo.titulo }}>Aa</span>
            <span style={{ fontFamily: estilo.cuerpo }}>Nuestra misión</span>
            <strong>{estilo.nombre}</strong>
          </button>
        ))}
      </div>
    </section>
    <Opciones titulo="Bordes de las tarjetas" valor={t.radio} opciones={[[4, 'Rectos'], [18, 'Suaves'], [30, 'Redondeados']]} cambiar={v => editar(d => { d.tema.radio = v })} />
    <Opciones titulo="Tamaño de títulos" valor={t.tamano_titulo} opciones={[[ 'normal', 'Discreto' ], [ 'grande', 'Equilibrado' ], [ 'extra', 'Destacado' ]]} cambiar={v => editar(d => { d.tema.tamano_titulo = v })} />
    <label className="gvb-range">Separación general <span>{t.espaciado ?? 32}</span>
      <input type="range" min="0" max="96" value={t.espaciado ?? 32} onChange={e => editar(d => { d.tema.espaciado = Number(e.target.value) })} />
      <small>Compacta <span>Amplia</span></small>
    </label>
    <p className="gvb-muted">Los ajustes individuales tienen prioridad hasta que decidas unificarlos.</p>
    <section className="gvb-option-group">
      <h3>Unificar diseño de la página</h3>
      <p className="gvb-muted">Elegí qué ajustes locales querés reemplazar por los de la página.</p>
      {Object.entries({ tipografia: 'Tipografía y formato de texto', colores: 'Colores', apariencia: 'Bordes y apariencia', espaciado: 'Espaciados y ancho' }).map(([id, label]) => <label key={id} className="gvs-check"><input type="checkbox" checked={grupos.includes(id)} onChange={e => setGrupos(g => e.target.checked ? [...g,id] : g.filter(x => x !== id))} /> {label}</label>)}
      <button type="button" className="gvs-button gvs-primary" disabled={!grupos.length} onClick={() => confirmar({ titulo:'Unificar diseño de la página', texto:'Se quitarán los ajustes locales seleccionados, incluso los formatos individuales correspondientes. Se conservan textos, imágenes, encuadres y distribuciones. Podés deshacer el cambio.', accion:() => editar(d => unificarPagina(d,grupos)) })}>Aplicar a todas las secciones</button>
    </section>
  </>
}

export function AparienciaSeccion({ bloque, documento, editar, grupo = "todos", avanzado = false }) {
  const plantilla = documento.plantilla.codigo
  const t = documento.tema
  const e = bloque.estilo
  const ver = g => grupo === 'todos' || grupo === g
  const carrusel = disenoBloque(bloque, plantilla).startsWith('carrusel')
  const cambiarCarrusel = (k,v) => editar(b => { b.estilo.carrusel ??= {}; b.estilo.carrusel[k] = v })
  const aplicar = (k, v) => editar(b => { if (v === undefined) delete b.estilo[k]; else b.estilo[k] = v })
  return <>
    {ver('distribucion') && <DisenosStudio bloque={bloque} plantilla={plantilla} editar={editar} />}
    {ver('distribucion') && admiteColumnas(bloque, plantilla) && <Opciones titulo={carrusel ? "Tarjetas visibles" : "Tarjetas por fila"} valor={e.columnas} opciones={[[undefined, 'Automático'], [1, 'Una amplia'], [2, 'Dos'], [3, 'Tres'], [4, 'Cuatro']]} cambiar={v => aplicar('columnas', v)} />}
    {ver('distribucion') && carrusel && <section className="gvb-option-group">
      <h3>Navegación del carrusel</h3>
      <label className="gvs-check"><input type="checkbox" checked={e.carrusel?.flechas !== false} onChange={ev => cambiarCarrusel('flechas',ev.target.checked)} /> Mostrar flechas</label>
      <label className="gvs-check"><input type="checkbox" checked={e.carrusel?.indicador !== false} onChange={ev => cambiarCarrusel('indicador',ev.target.checked)} /> Mostrar posición</label>
      <p className="gvb-muted">También se puede desplazar con el dedo o el teclado.</p>
      {avanzado && <><label className="gvs-field">Separación entre tarjetas (px)<input type="number" min="4" max="40" value={e.carrusel?.separacion ?? 16} onChange={ev => { if (ev.target.value !== '') cambiarCarrusel('separacion',Math.max(4,Math.min(40,Math.round(Number(ev.target.value))))) }} /></label>
        {disenoBloque(bloque,plantilla) === 'carrusel_inmersivo' && <label className="gvs-check"><input type="checkbox" checked={e.carrusel?.saturacion !== false} onChange={ev => cambiarCarrusel('saturacion',ev.target.checked)} /> Atenuar fotos laterales</label>}
      </>}
    </section>}
    {ver('apariencia') && estiloAplicable(bloque, plantilla, 'color_primario') && <Opciones titulo="Color principal" valor={e.color_primario} opciones={[[undefined, 'De la página'], ...paletas.map(p => [p.colores[0], <span key={p.nombre}><i className="gvb-color-dot" style={{ background: p.colores[0] }} />{p.nombre}</span>])]} cambiar={v => aplicar('color_primario', v)} />}
    {ver('tipografia') && !['ESPACIO', 'SEPARADOR', 'COLUMNAS'].includes(bloque.tipo) && <Opciones titulo="Alineación" valor={e.alineacion} opciones={[[undefined, 'Automática'], ['izquierda', 'Izquierda'], ['centro', 'Centro'], ['derecha', 'Derecha']]} cambiar={v => aplicar('alineacion', v)} />}

    {ver('apariencia') && estiloAplicable(bloque, plantilla, 'color_fondo') && <Opciones titulo="Fondo" valor={e.color_fondo} opciones={[[undefined, 'De la página'], ['#FFFFFF', 'Blanco'], [t.color_secundario, 'Suave']].filter(([v], i, a) => a.findIndex(([x]) => x === v) === i)} cambiar={v => aplicar('color_fondo', v)} />}
    {ver('apariencia') && estiloAplicable(bloque, plantilla, 'radio') && <Opciones titulo="Bordes" valor={e.radio} opciones={[[undefined, 'De la página'], [4, 'Rectos'], [18, 'Suaves'], [30, 'Redondeados']]} cambiar={v => aplicar('radio', v)} />}
    {ver('espaciado') && estiloAplicable(bloque, plantilla, 'espaciado') && <div className="gvb-option-group">
      <label className="gvb-range">Separación de esta sección <span>{e.espaciado ?? t.espaciado ?? 32}</span>
        <input type="range" min="0" max="96" value={e.espaciado ?? t.espaciado ?? 32} onChange={ev => aplicar('espaciado', Number(ev.target.value))} />
        <small>Compacta <span>Amplia</span></small>
      </label>
      <button type="button" className="gvs-button" disabled={e.espaciado === undefined} onClick={() => aplicar('espaciado', undefined)}>Usar separación general</button>
    </div>}
    {ver('tipografia') && !['ESPACIO','SEPARADOR','COLUMNAS'].includes(bloque.tipo) && <>
      <p className="gvb-muted">Estilo heredado por los textos que no tienen formato individual.</p>
      <Opciones titulo="Estilo de texto de la sección" valor={e.tipografia} opciones={[[undefined,'De la página'],...Object.entries(tipografias).filter(([k]) => k !== 'system' || e.tipografia === k).map(([k,v]) => [k,v.nombre])]} cambiar={v => aplicar('tipografia',v)} />
      {!avanzado && estiloAplicable(bloque, plantilla, 'color_texto') && <Opciones titulo="Color de texto de la sección" valor={e.color_texto} opciones={[[undefined,'De la página'],[t.color_texto,'Texto de la paleta'],[t.color_primario,'Principal'],[t.color_acento,'Acento']].filter(([v],i,a)=>a.findIndex(([x])=>x===v)===i)} cambiar={v=>aplicar('color_texto',v)} />}
      <Opciones titulo="Tamaño general de títulos" valor={e.tamano_titulo} opciones={[[undefined,'De la página'],['normal','Discreto'],['grande','Equilibrado'],['extra','Destacado']]} cambiar={v => aplicar('tamano_titulo',v)} />
    </>}
  </>
}

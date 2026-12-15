import { useState } from 'react'
import { catalogo } from './modelo.js'

// Only enabled in editable Studio modes. The public renderer keeps its usual markup.
export default function TextoBasico({ bloque, ruta, valor, edicion, children }) {
  const [abierto, setAbierto] = useState(false)
  const partes = ruta.split('.')
  const campo = catalogo.bloques[bloque.tipo]?.campos[partes[1]]
  const regla = ruta === 'titulo' ? 'titulo' : partes.length === 4 ? campo?.lista?.[partes[3]] : campo
  if (typeof regla !== 'string' || !/^(titulo|texto|fecha)/.test(regla)) return children
  const largo = regla.startsWith('texto')
  const max = ruta === 'contenido.subtitulo' && bloque.id === edicion.portadaId ? 1000 : largo ? 5000 : regla === 'fecha' ? 40 : 150
  const label = ruta === 'titulo' ? 'Título de la sección' : ({ titulo: 'Título', subtitulo: 'Descripción breve', texto: 'Texto', nombre: 'Nombre', cargo: 'Cargo', pregunta: 'Pregunta', respuesta: 'Respuesta', fecha: 'Fecha', valor: 'Valor', etiqueta: 'Etiqueta', unidad: 'Unidad', pie: 'Pie de foto' })[partes.at(-1)] || 'Texto'
  const abrir = e => {
    e.stopPropagation()
    if (edicion.ocupado) return
    if (edicion.seleccionarTexto) edicion.seleccionarTexto(bloque.id, ruta)
    else edicion.seleccionar(bloque.id)
    setAbierto(true)
  }
  if (abierto) {
    const props = {
      className: 'mp-basic-text-input',
      'aria-label': `Editar ${label.toLowerCase()}`,
      value: valor ?? '',
      maxLength: max,
      disabled: edicion.ocupado,
      autoFocus: true,
      onClick: e => e.stopPropagation(),
      onBlur: () => setAbierto(false),
      onChange: e => edicion.cambiarTexto(bloque.id, ruta, e.target.value),
      onKeyDown: e => {
        e.stopPropagation()
        if (e.key === 'Escape' || (e.key === 'Enter' && (!largo || e.ctrlKey || e.metaKey))) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      },
    }
    return largo ? <textarea {...props} rows={3} /> : <input {...props} />
  }
  return (
    <span className={`mp-basic-text${valor ? '' : ' mp-basic-placeholder'}`} role="button" tabIndex={0}
      aria-label={`Editar ${label.toLowerCase()}${valor ? `: ${valor.slice(0, 100)}` : ''}`} aria-disabled={edicion.ocupado}
      title="Hacé clic para editar" onClick={abrir} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(e) }
      }}>
      {valor ? children : `+ ${label}`}
    </span>
  )
}

// Controls apply to a collection item, never the entire section.
export function AccionesElemento({ anterior, siguiente, duplicar, eliminar, editar, etiqueta, ocupado, seleccionado = false }) {
  const acciones = [
    ...(editar ? [['Editar', `Editar ${etiqueta}`, editar]] : []),
    ['↑', `Subir ${etiqueta}`, anterior],
    ['↓', `Bajar ${etiqueta}`, siguiente],
    ...(duplicar === undefined ? [] : [['＋', `Duplicar ${etiqueta}`, duplicar]]),
    ['×', `Quitar ${etiqueta}`, eliminar],
  ]
  return <div className="mp-element-actions" data-seleccionado={seleccionado} role="group" aria-label={`Acciones: ${etiqueta}`}>
    {acciones.map(([icono, nombre, accion]) => <button key={nombre} type="button" title={nombre}
      aria-label={nombre} className={icono === 'Editar' ? 'mp-gallery-edit-action' : undefined} disabled={ocupado || !accion} onClick={e => {
        e.stopPropagation()
        accion?.(e)
      }}>{icono}</button>)}
  </div>
}

export function EditarTarjetaBasica({ ctx, bloque, indice }) {
  const editor = ctx.edicionBasica
  if (!editor) return null
  const total = bloque.contenido.items.length
  const ejecutar = tipo => () => editor.operarItem?.(bloque.id, tipo, indice)
  return <>
    {editor.operarItem && <AccionesElemento etiqueta={`tarjeta ${indice + 1}`} ocupado={editor.ocupado} seleccionado={ctx.seleccion === bloque.id && editor.itemSeleccionado === indice}
      anterior={indice > 0 && ejecutar('subir')} siguiente={indice < total - 1 && ejecutar('bajar')}
      duplicar={total < 30 && ejecutar('duplicar')} eliminar={ejecutar('eliminar')} />}
    <button type="button" className="mp-basic-card-edit" disabled={editor.ocupado}
      aria-label={`Editar tarjeta ${indice + 1}`} onClick={e => {
        e.stopPropagation()
        editor.editarItem(bloque.id, indice)
      }}>Editar tarjeta</button>
  </>
}

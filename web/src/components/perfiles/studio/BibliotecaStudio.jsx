import { catalogo } from '../modular/modelo.js'

// Both modes use the same library and document tree; only available types differ.
export default function BibliotecaStudio({
  Icon, iconosBloque, categoriasIcono, utilidadBloque, grupos, estructura,
  tab, setTab, consulta, setConsulta, seleccion, tipoCatalogo, editable,
  ocupado, modo, destino, elegirTipo, elegirBloque, agregarSeccion, drag, soltar,
  basico = false,
}) {
  const puedeEditar = editable && !ocupado && modo === 'edicion'
  const cantidad = Object.keys(catalogo.bloques).length - (basico ? 1 : 0)

  return <>
    <div className="gvs-panel-title">
      <div><small>CONSTRUÍ TU PÁGINA</small><h2>Mi página</h2></div>
      <span className="gvs-count" title="Tipos de sección disponibles">{cantidad}</span>
    </div>
    <div className="gvs-tabs" aria-label="Contenido del panel izquierdo">
      <button type="button" aria-pressed={tab === 'biblioteca'} onClick={() => setTab('biblioteca')}>Biblioteca</button>
      <button type="button" aria-pressed={tab === 'estructura'} onClick={() => setTab('estructura')}>Estructura</button>
    </div>
    {tab === 'biblioteca' ? <>
      <label className="gvs-search">
        <Icon name="search" />
        <input type="search" aria-label="Buscar bloque" placeholder="Buscar sección…" value={consulta} onChange={e => setConsulta(e.target.value)} />
      </label>
      <p className="gvs-hint">{editable
        ? destino ? `Agregando en columna ${destino.columna + 1}.` : 'Seleccioná o arrastrá una sección al lienzo.'
        : 'Explorá las secciones disponibles.'}</p>
      {grupos.length ? grupos.map(g => <section key={g.categoria} className="gvs-category">
        <h3>{g.categoria}</h3>
        <div className="gvs-block-grid">
          {g.bloques.map(b => <button
            type="button" key={b.tipo} className="gvs-block-tile"
            title={utilidadBloque[b.tipo]} aria-pressed={tipoCatalogo === b.tipo}
            disabled={ocupado || (editable && modo !== 'edicion')}
            draggable={puedeEditar}
            onDragStart={e => drag(e, { tipo: 'agregar', bloque: b.tipo })}
            onClick={() => elegirTipo(b.tipo)}
          >
            <span className="gvs-tile-icon"><Icon name={iconosBloque[b.tipo] || categoriasIcono[g.categoria]} /></span>
            <span>{b.nombre}</span>
          </button>)}
        </div>
      </section>) : <p role="status" className="gvs-hint">No encontramos secciones con esa búsqueda.</p>}
    </> : <>
      <p className="gvs-hint">{estructura.length} secciones en tu página, incluidas las ocultas.</p>
      {estructura.length ? <ol className="gvs-tree">
        {estructura.map(({ bloque, nivel, columna }) => <li
          key={bloque.id} draggable={puedeEditar}
          onDragStart={e => drag(e, { tipo: 'mover', id: bloque.id })}
          onDragOver={e => { if (puedeEditar) e.preventDefault() }}
          onDrop={e => { if (puedeEditar) { e.preventDefault(); soltar(e, bloque.id) } }}
        >
          <button type="button" aria-pressed={seleccion === bloque.id}
            onClick={() => elegirBloque(bloque.id)} style={{ paddingInlineStart: 12 + nivel * 14 }}>
            <Icon name={iconosBloque[bloque.tipo] || 'layers'} />
            <span>{bloque.titulo || catalogo.bloques[bloque.tipo]?.nombre}
              {columna !== null && <small>Columna {columna}</small>}
              {!bloque.visible && <small>Oculto</small>}
            </span>
          </button>
        </li>)}
      </ol> : <p className="gvs-hint">Tu página todavía no tiene secciones.</p>}
      {editable && <button type="button" className="gvs-button gvs-add-section" disabled={!puedeEditar} onClick={agregarSeccion}>＋ Agregar sección</button>}
    </>}
  </>
}

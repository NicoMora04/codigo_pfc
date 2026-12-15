import { unificarSeccion, gruposUnificacion } from './unificarEstilos.js'
import { cloneElement, isValidElement, useRef, useState, useEffect, useEffectEvent } from 'react'
import RenderizadorModular from '../modular/RenderizadorModular.jsx'
import { catalogo, cambiarPlantilla } from '../modular/modelo.js'
import { contenidoPortada, portadaPrincipal } from '../modular/identidadPortada.js'
import { gruposBiblioteca, estructuraDocumento } from './estructuraStudio.js'
import { activarRecursos, cambiarTexto, camposTexto, editarPortadaPrincipal, localizar, reglasTexto, unificarIdentidadPortada } from './edicionStudio.js'
import { Campo, ContenidoStudio, ContactoStudio, IdentidadStudio, Estilos, Tipografia } from './PropiedadesStudio.jsx'
import { asignarLogo } from './logoInstitucional.js'
import SincronizarIdentidad, { sincronizacionHabilitada } from '../SincronizarIdentidad.jsx'
import { AparienciaPagina, AparienciaSeccion } from './AparienciaBasica.jsx'
import { operarTarjeta, operarFotoGaleria } from './coleccionesBasicas.js'
import BibliotecaMultimediaStudio from './BibliotecaMultimediaStudio.jsx'
import BibliotecaStudio from './BibliotecaStudio.jsx'
import { useVistaTactilStudio } from './useVistaTactilStudio.js'
import './constructorBasico.css'

const nombre = b => b?.titulo || catalogo.bloques[b?.tipo]?.nombre || 'Seleccioná una sección'
const dispositivos = [['ajustar', 'Ajustar', null], ['escritorio', 'Escritorio', 1200], ['tablet', 'Tablet', 768], ['movil', 'Móvil', 390]]

function Coleccion({ bloque, indice, seleccionar, operar, editar, editarRecursos, documento, onFoto }) {
  const campos = catalogo.bloques[bloque.tipo].campos
  const items = bloque.contenido.items
  const i = items.length ? Math.min(Math.max(indice ?? 0, 0), items.length - 1) : -1
  const item = items[i]
  const label = x => x.titulo || x.nombre || x.pregunta || x.etiqueta
  return <>
    <label className="gvs-field" data-error-campo="titulo">Título de la sección
      <input maxLength={150} value={bloque.titulo ?? ''} onChange={e => editar(b => cambiarTexto(b, 'titulo', e.target.value))} />
    </label>
    {campos.texto && <Campo ruta="contenido.texto" nombre="texto" regla={campos.texto} valor={bloque.contenido.texto} imagenes={documento.imagenes} onChange={v => editar(b => cambiarTexto(b, 'contenido.texto', v))} />}
    <div className="gvb-item-heading"><h3>Elementos ({items.length})</h3><button type="button" className="gvs-button" disabled={items.length >= 30} onClick={() => operar('agregar')}>+ Agregar</button></div>
    {item ? <>
      <label className="gvs-field">Elegí qué editar
        <select value={i} onChange={e => seleccionar(Number(e.target.value))}>{items.map((x, j) => <option value={j} key={j}>{j + 1}. {label(x) || 'Sin título'}</option>)}</select>
      </label>
      <div className="gvb-item-tools">
        <button type="button" className="gvs-button" disabled={i === 0} onClick={() => operar('subir', i)}>↑ Subir</button>
        <button type="button" className="gvs-button" disabled={i === items.length - 1} onClick={() => operar('bajar', i)}>↓ Bajar</button>
        <button type="button" className="gvs-button" disabled={items.length >= 30} onClick={() => operar('duplicar', i)}>Duplicar</button>
        <button type="button" className="gvs-button gvs-danger" onClick={() => operar('eliminar', i)}>Eliminar</button>
      </div>
      {Object.entries(campos.items.lista).map(([k, regla]) => <Campo key={`${i}-${k}`} ruta={`contenido.items.${i}.${k}`} nombre={k} regla={regla} valor={item[k]} imagenes={documento.imagenes}
        onSubir={regla === 'recursoOpcional' ? () => onFoto({ bloque: bloque.id, campo: 'item', indice: i }) : undefined}
        onChange={v => {
          const fn = b => { if (reglasTexto.includes(regla)) cambiarTexto(b, `contenido.items.${i}.${k}`, v); else b.contenido.items[i][k] = v }
          const contexto = { panel: 'contenido', campo: `contenido.items.${i}.${k}` }
          if (regla === 'recursoOpcional') editarRecursos(fn, v ? [v] : [], contexto)
          else editar(fn, contexto)
        }} />)}
    </> : <p className="gvb-muted">Agregá el primer elemento para empezar.</p>}
  </>
}

function Apartado({ titulo, abierto = false, simple = false, children }) {
  const [manual, setManual] = useState(null)
  const expandido = manual ?? abierto
  if (simple) return <>{children}</>
  return <section className="gvb-accordion">
    <button type="button" className="gvb-accordion-toggle" aria-expanded={expandido}
      onClick={() => setManual(!expandido)}>{titulo}<span aria-hidden="true">{expandido ? '−' : '+'}</span></button>
    {expandido && <div className="gvb-accordion-content">{children}</div>}
  </section>
}

export default function ConstructorBasico({ editor, errorDestino, visitaError = 0, avanzado = false, datos, demo, institucional, ocupado, seleccion, setSeleccion, modo, vista, setVista, onFoto, onVideo, onConfirmar, onMover, resolverImagen, soltar, drag, Icon, iconosBloque, categoriasIcono, utilidadBloque, bibliotecaTab, setBibliotecaTab, busqueda, setBusqueda, modalAbierto }) {
  const documento = editor.doc
  const [panel, setPanel] = useState(null)
  const [rutaTexto, setRutaTexto] = useState(null)
  const [revisionTexto, setRevisionTexto] = useState(0)
  const [propiedadesCerradas, setPropiedadesCerradas] = useState(false)
  const biblioteca = bibliotecaTab === 'biblioteca'
  const setBiblioteca = abierta => setBibliotecaTab(abierta ? 'biblioteca' : 'estructura')
  const [destino, setDestino] = useState(null)
  const [item, setItem] = useState(0)
  const [seccionesAbiertas, setSeccionesAbiertas] = useState(false)
  const [contraida, setContraida] = useState(false)
  const panelRef = useRef(null)
  const [aperturaError, setAperturaError] = useState(0)
  const estructura = estructuraDocumento(documento.bloques)
  const actual = estructura.find(x => x.bloque.id === seleccion)?.bloque
  const portadaId = portadaPrincipal(documento)?.id
  const grupos = gruposBiblioteca(catalogo, busqueda).map(g => ({ ...g, bloques: g.bloques.filter(b => (avanzado || b.tipo !== 'ESPACIO') && (!destino || b.tipo !== 'COLUMNAS')) })).filter(g => g.bloques.length)
  const editando = modo === 'edicion'
  const simulacionTactil = !editando && ['movil', 'tablet'].includes(vista)
  const vistaTactil = useVistaTactilStudio(simulacionTactil)
  const bloqueActual = actual?.tipo === 'PORTADA' ? { ...actual, contenido: contenidoPortada(documento, actual) } : actual
  const logo = documento.imagenes.find(i => i.tipo === 'LOGO' && i.visible)
  const width = dispositivos.find(d => d[0] === vista)?.[2]
  const editarId = (id, fn, recursos = [], contexto = {}) => {
    if (ocupado || !editando) return
    editor.edit(d => {
      activarRecursos(d, recursos)
      const b = localizar(d.bloques, id)?.b
      if (!b) throw Error('La sección ya no existe')
      if (b.tipo === 'PORTADA') editarPortadaPrincipal(d, id, fn)
      else fn(b)
    }, { bloque: id, panel: panelActivo === 'seccion' ? 'seccion' : 'contenido', ...contexto })
  }
  const editar = (fn, contexto) => actual && editarId(actual.id, fn, [], contexto)
  const editarRecursos = (fn, ids, contexto) => actual && editarId(actual.id, fn, ids, contexto)
  const elegir = (id, navegar = false) => {
    if (id !== seleccion || navegar) { setPanel(null); setItem(0); setRutaTexto(null) }
    if (avanzado && navegar) setPropiedadesCerradas(false)
    setSeleccion(id)
    if (navegar) {
      setSeccionesAbiertas(false)
      requestAnimationFrame(() => document.getElementById(`mp-${id}`)?.scrollIntoView?.({ block: 'nearest' }))
    }
  }
  const abrirPanel = tipo => {
    setPanel(tipo)
    setPropiedadesCerradas(false)
    requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
  }
  const editarItem = (id, indice) => {
    elegir(id)
    setItem(indice)
    setRutaTexto(null)
    abrirPanel('contenido')
  }
  const operar = op => {
    if (ocupado || !editando) return
    const id = editor.op(op)
    if (id !== undefined) {
      setSeleccion(id)
      if (id !== seleccion) { setItem(0); setRutaTexto(null) }
      if (!id) setPanel(null)
    }
  }
  const agregar = tipo => {
    if (ocupado || !editando || (!avanzado && tipo === 'ESPACIO')) return
    const id = editor.op({ tipo: 'agregar', bloque: tipo, padre: destino?.padre, columna: destino?.columna })
    if (id === undefined) return
    setSeleccion(id); setItem(0); setRutaTexto(null); setBiblioteca(false); setDestino(null); setBusqueda('')
    setSeccionesAbiertas(false); abrirPanel('contenido')
    requestAnimationFrame(() => document.getElementById(`mp-${id}`)?.scrollIntoView?.({ block: 'nearest' }))
  }
  const agregarEn = (padre, columna) => { setDestino({ padre, columna }); setBiblioteca(true); setContraida(false); setSeccionesAbiertas(true); requestAnimationFrame(() => document.querySelector('.gvb-sidebar .gvs-search')?.scrollIntoView?.({ block: 'nearest' })) }
  const operarItem = (id, tipo, indice) => {
    if (ocupado || !editando) return
    const b = localizar(documento.bloques, id)?.b
    if (!b) return
    // Validate against a copy before changing selection or opening the inspector.
    let proximo
    try { proximo = operarTarjeta(structuredClone(b), tipo, indice) } catch (err) { editor.setError(err.message, { bloque: id, panel: 'contenido', indice }); return }
    const accion = () => {
      editarId(id, x => operarTarjeta(x, tipo, indice), [], { panel: 'contenido', indice })
      editarItem(id, Math.max(0, proximo))
    }
    if (tipo === 'eliminar') onConfirmar({ titulo: 'Eliminar tarjeta', texto: 'Se quitará este elemento del borrador. Podés deshacerlo.', accion })
    else accion()
  }
  const operarGaleria = (id, tipo, recurso) => {
    if (ocupado || !editando) return
    const accion = () => editarId(id, b => operarFotoGaleria(b, tipo, recurso))
    if (tipo === 'eliminar') {
      onConfirmar({ titulo: 'Quitar fotografía', texto: 'Se quitará de esta galería, pero seguirá en tu biblioteca de imágenes. Podés deshacerlo.', accion })
    } else accion()
  }
  const elegirFoto = objetivo => { elegir(objetivo.bloque); onFoto(objetivo) }
  const interaccion = {
    ocupado, portadaId,
    seleccionar: id => elegir(id),
    seleccionarTexto: (id, ruta) => {
      elegir(id)
      const indice = /^contenido\.items\.(\d+)\./.exec(ruta)
      if (indice) setItem(Number(indice[1]))
      if (avanzado) {
        setRutaTexto(ruta)
        setRevisionTexto(n => n + 1)
        setPanel('seccion')
        setPropiedadesCerradas(false)
      }
    },
    cambiarTexto: (id, ruta, v) => editarId(id, b => cambiarTexto(b, ruta, v), [], { panel: 'contenido', campo: ruta }),
    editarVideo: id => { elegir(id); onVideo(id) },
    editarItem, operarItem, operarGaleria, itemSeleccionado: item, agregarItem: id => operarItem(id, 'agregar'),
  }
  const accionSeccion = (tipo, id, delta) => {
    if (tipo === 'eliminar') {
      onConfirmar({
        titulo: 'Eliminar sección',
        texto: 'Se eliminará la sección y su contenido del borrador. Podés deshacerlo.',
        accion: () => operar({ tipo, id }),
      })
    } else {
      operar({ tipo, id, delta })
    }
  }
  const abrirBiblioteca = () => {
    setBiblioteca(true)
    setDestino(null)
    setContraida(false)
    setSeccionesAbiertas(true)
  }
  // In Advanced the contextual inspector is open by default; it can still be closed.
  const panelActivo = panel || (avanzado && !propiedadesCerradas ? 'contenido' : null)
  const global = ['apariencia', 'identidad', 'media'].includes(panelActivo)
  const panelVisible = editando && panelActivo && (global || actual)
  const errorEnPanel = errorDestino && panelActivo === errorDestino.panel && (errorDestino.bloque ? actual?.id === errorDestino.bloque : global)
  const abrirError = useEffectEvent(() => {
    if (errorDestino.bloque) {
      setSeleccion(errorDestino.bloque)
      setBibliotecaTab('estructura')
      setItem(errorDestino.indice ?? 0)
      setSeccionesAbiertas(false)
    }
    setRutaTexto(null)
    setPanel(errorDestino.panel)
    setPropiedadesCerradas(false)
    setAperturaError(n => n + 1)
  })
  useEffect(() => {
    if (!errorDestino || !editando || modalAbierto || ocupado) return
    const frame = requestAnimationFrame(() => abrirError())
    return () => cancelAnimationFrame(frame)
  }, [errorDestino, visitaError, editando, modalAbierto, ocupado])
  // Wait for the selected card and its accordion to mount before scrolling.
  const enfocarError = useEffectEvent(() => {
    const panel = panelRef.current
    const bloque = errorDestino.bloque && document.getElementById(`mp-${errorDestino.bloque}`)
    bloque?.scrollIntoView?.({ block: 'nearest' })
    const campo = [...(panel?.querySelectorAll('[data-error-campo]') || [])].find(el => el.dataset.errorCampo === errorDestino.campo)
    const control = campo?.querySelector('input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled)')
    ;(control || panel)?.focus({ preventScroll: true })
    if (campo) {
      campo.setAttribute('data-error-resaltado', 'true')
      // Only scroll the inspector; the canvas should remain at the faulty block.
      const rect = (control || campo).getBoundingClientRect()
      const marco = panel.getBoundingClientRect()
      if (rect.top < marco.top || rect.bottom > marco.bottom) panel.scrollTop += rect.top - marco.top - 100
    } else if (panel) panel.scrollTop = 0
    return campo
  })
  useEffect(() => {
    if (!aperturaError || !errorEnPanel || modalAbierto || ocupado) return
    let campo
    const frame = requestAnimationFrame(() => { campo = enfocarError() })
    return () => { cancelAnimationFrame(frame); campo?.removeAttribute('data-error-resaltado') }
  }, [aperturaError, errorEnPanel, modalAbierto, ocupado])
  const grupoError = errorEnPanel && errorDestino.panel === 'seccion' ? (
    /^estilo\.(textos|tipografia|tamano_titulo|alineacion)/.test(errorDestino.campo || '') ? 'tipografia' :
    /^estilo\.(color_|radio|opacidad)/.test(errorDestino.campo || '') ? 'apariencia' :
    /^estilo\.(ancho|espaciado)/.test(errorDestino.campo || '') ? 'espaciado' : 'distribucion'
  ) : null
  const rutaInicialTarjeta = actual && Array.isArray(actual.contenido.items)
    ? camposTexto(actual).find(c => c.ruta.startsWith(`contenido.items.${item}.`))?.ruta : null
  const datosContextuales = seccion => isValidElement(institucional)
    ? cloneElement(institucional, { seccion }) : null
  const editarEstilo = (k, v) => editar(b => {
    if (v === undefined) delete b.estilo[k]
    else b.estilo[k] = v
  })
  return <div className="gvb-workspace" data-avanzado={avanzado} data-preview={!editando} data-inspector={!!panelVisible} data-left={contraida ? 'closed' : 'open'} inert={modalAbierto || undefined}>
    {editando && <aside className="gvb-sidebar gvs-sidebar gvs-library" aria-label="Biblioteca y estructura">
      <button className="gvs-collapse" type="button" onClick={() => setContraida(!contraida)} aria-label={contraida ? 'Abrir biblioteca' : 'Contraer biblioteca'}>{contraida ? '»' : '«'}</button>
      <button type="button" className="gvb-mobile-toggle gvs-button" onClick={() => setSeccionesAbiertas(!seccionesAbiertas)} aria-expanded={seccionesAbiertas}>{seccionesAbiertas ? 'Cerrar secciones' : 'Mi página · Secciones'}</button>
      <div className="gvb-side-body gvs-side-content" data-open={seccionesAbiertas}>
        <BibliotecaStudio
          Icon={Icon} iconosBloque={iconosBloque} categoriasIcono={categoriasIcono}
          utilidadBloque={utilidadBloque} grupos={grupos} estructura={estructura}
          tab={biblioteca ? 'biblioteca' : 'estructura'}
          setTab={tab => { setBiblioteca(tab === 'biblioteca'); setDestino(null); setBusqueda('') }}
          consulta={busqueda} setConsulta={setBusqueda} seleccion={seleccion}
          editable ocupado={ocupado} modo={modo} destino={destino} basico={!avanzado}
          elegirTipo={agregar} elegirBloque={id => elegir(id, true)}
          agregarSeccion={abrirBiblioteca} drag={drag} soltar={soltar}
        />
      </div>
    </aside>}
    <section className="gvb-center" aria-label="Lienzo del perfil">
      <div className="gvb-toolbar"><div className="gvb-tools">
        {editando ? <><button type="button" className="gvs-button" disabled={ocupado} aria-pressed={panel === 'apariencia'} onClick={() => abrirPanel('apariencia')}><Icon name="type"/> Apariencia</button><button type="button" className="gvs-button" disabled={ocupado} aria-pressed={panel === 'identidad'} onClick={() => abrirPanel('identidad')}><Icon name="users"/> Identidad</button><button type="button" className="gvs-button" disabled={ocupado} aria-pressed={panelActivo === 'media'} onClick={() => abrirPanel('media')}><Icon name="image"/> Imágenes</button></> : <strong>Vista previa del borrador</strong>}
      </div><div className="gvs-devices" aria-label="Tamaño del lienzo">{dispositivos.map(([id, label]) => <button type="button" key={id} aria-pressed={vista === id} onClick={() => setVista(id)}>{label}</button>)}</div></div>
      {editando && <div className="gvb-context">
        {actual ? <><strong>{nombre(actual)}</strong><div className="gvb-tools"><button type="button" className="gvs-button" disabled={ocupado} aria-pressed={panelActivo === 'contenido'} onClick={() => { setRutaTexto(null); abrirPanel('contenido') }}>Editar contenido</button><button type="button" className="gvs-button" disabled={ocupado} aria-pressed={panelActivo === 'seccion'} onClick={() => { setRutaTexto(null); abrirPanel('seccion') }}>Diseño de sección</button>{estructura.find(x => x.bloque.id === actual.id)?.nivel > 0 && <button type="button" className="gvs-button" disabled={ocupado} onClick={() => operar({ tipo: 'trasladar', id: actual.id })}>Mover al nivel principal</button>}</div>
        </> : <span>Seleccioná una sección para cambiar su diseño o contenido.</span>}
      </div>}
      <div className="gvb-scroll" onDragOver={e => { if (editando && !ocupado) e.preventDefault() }} onDrop={e => { if (editando && !ocupado) { e.preventDefault(); soltar(e, null) } }}>
        {editando && <p className="gvb-canvas-hint">Hacé clic en un texto o una imagen para editar. Los cambios se reflejan en tu página.</p>}
        {simulacionTactil && <p className="gvb-canvas-hint gvb-touch-hint">Simulación {vista === 'tablet' ? 'de tablet' : 'móvil'}: hacé clic o arrastrá con el mouse como si usaras el dedo.</p>}
        <div className="gvb-paper gvs-canvas" data-viewport={vista} data-touch-preview={simulacionTactil} style={{ width: width || '100%' }} {...vistaTactil}>
          <RenderizadorModular documento={documento} modo={modo} datos={datos} resolverImagen={resolverImagen} seleccion={seleccion} onSeleccionar={id => { elegir(id); if (avanzado) { setPanel('contenido'); setRutaTexto(null); setPropiedadesCerradas(false) } }} onFoto={editando && !ocupado ? elegirFoto : undefined} onSoltar={editando ? soltar : undefined} onArrastrar={editando && !ocupado ? (e, id) => drag(e, { tipo: 'mover', id }) : undefined} onAccion={editando && !ocupado ? accionSeccion : undefined} edicionBasica={editando ? interaccion : undefined} errorBloque={editando ? errorDestino?.bloque : null} />
        </div>
        {editando && <button type="button" className="gvs-button gvb-end-add" disabled={ocupado} onClick={() => { abrirBiblioteca(); requestAnimationFrame(() => document.querySelector('.gvb-sidebar .gvs-search')?.scrollIntoView?.({ block: 'nearest' })) }}>+ Agregar sección a mi página</button>}
      </div>
    </section>
    {panelVisible && <aside className="gvb-inspector" aria-label={avanzado ? "Propiedades del bloque" : "Edición contextual"} ref={panelRef} tabIndex={-1} data-error-campo-activo={errorEnPanel ? errorDestino.campo : undefined} aria-describedby={errorEnPanel ? "gvb-context-error" : undefined}>
      <div className="gvb-inspector-head">
        <div><span className="gvb-kicker">{global ? 'TU PÁGINA' : nombre(actual)}</span>
          <h2>{({ contenido: avanzado ? 'Personalización' : 'Editar contenido', seccion: avanzado ? 'Personalización' : 'Diseño de sección', apariencia: 'Apariencia', identidad: 'Identidad', media: 'Imágenes' })[panelActivo]}</h2>
        </div>
        <button type="button" className="gvs-button" aria-label="Cerrar edición contextual" onClick={() => { setPanel(null); setPropiedadesCerradas(avanzado) }}>×</button>
      </div>
      {errorEnPanel && <div className="gvb-error-context" id="gvb-context-error">
        <strong>Revisá este contenido</strong><p>{editor.error}</p>
        {errorDestino.foto && <button type="button" className="gvs-button" onClick={() => onFoto(errorDestino.foto)}>Abrir editor de imagen</button>}
        {actual?.tipo === 'VIDEO' && <button type="button" className="gvs-button" onClick={() => onVideo(actual.id)}>Abrir editor de video</button>}
      </div>}
      <fieldset className="gvb-inspector-fields" disabled={ocupado}>
        {panelActivo === 'apariencia' && <>
          <AparienciaPagina documento={documento} editar={fn => editor.edit(fn, { panel: 'apariencia' })} confirmar={onConfirmar} />
          {avanzado && <Apartado key={`precisos:${aperturaError}`} titulo="Ajustes precisos" abierto={errorEnPanel && errorDestino.panel === 'apariencia'}>
            <Estilos solo={['color_primario','color_secundario','color_acento','color_fondo','color_texto']} value={documento.tema} theme={documento.tema} onChange={(k, v) => editor.edit(d => { d.tema[k] = v })} />
            <button type="button" className="gvs-button" onClick={() => onConfirmar({ titulo: 'Restablecer apariencia', texto: 'Se recuperará el tema original de la plantilla. Los contenidos y estilos locales se conservan.', accion: () => editor.actualizar(cambiarPlantilla(documento, documento.plantilla.codigo, true)) })}>Restablecer tema de plantilla</button>
          </Apartado>}
        </>}
        {panelActivo === 'media' && <BibliotecaMultimediaStudio editor={editor} resolverImagen={resolverImagen} demo={demo} confirmar={onConfirmar} />}
        {panelActivo === 'identidad' && <>
          {sincronizacionHabilitada && !demo && <SincronizarIdentidad revision={editor.revision} codigo={documento.plantilla.codigo} disabled={editor.dirty || ocupado} onAplicar={editor.sincronizar} />}
          <IdentidadStudio d={documento} editar={fn => editor.edit(fn, { panel: 'identidad' })} incluirContacto={false} irPortada={id => { elegir(id, true); abrirPanel('contenido') }} />
          <h3>Logo de la organización</h3>
          {logo && resolverImagen(logo.id_recurso) && <img className="gvs-thumb" src={resolverImagen(logo.id_recurso)} alt="Logo institucional seleccionado" />}
          <label className="gvs-field">Logo institucional<select value={logo?.id_recurso || ''} onChange={e => editor.edit(d => asignarLogo(d, e.target.value || null))}><option value="">Sin logo público</option>{documento.imagenes.filter(im => im.tipo !== 'VIDEO').map((im, i) => <option key={im.id_recurso} value={im.id_recurso}>{im.texto_alternativo || `Imagen ${i + 1}`}</option>)}</select></label>
          <label className="gvs-field">Cargar logo institucional<input type="file" accept="image/jpeg,image/png" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) await editor.subir(f, 'Logo de la organización', asignarLogo, false, { panel: 'identidad' }) }} /></label>
          {institucional && <Apartado titulo="Categorías institucionales">{datosContextuales('categorias')}</Apartado>}
        </>}
        {!global && actual && <div className="gvb-section-properties" key={actual.id}>
          {(avanzado || panelActivo === 'contenido') && <Apartado key={`contenido:${panelActivo}:${aperturaError}`} titulo="Contenido" abierto={panelActivo === 'contenido'} simple={!avanzado}>
          {(actual.tipo === 'ESPACIO' ? <label className="gvb-range">Separación <span>{actual.contenido.altura}</span><input type="range" min="8" max="160" value={actual.contenido.altura} onChange={e => editar(b => { b.contenido.altura = Number(e.target.value) })} /><small>Compacta <span>Amplia</span></small></label> : Array.isArray(actual.contenido.items) ? <Coleccion bloque={actual} indice={item} seleccionar={i => { setItem(i); setRutaTexto(null) }} operar={(tipo, indice) => operarItem(actual.id, tipo, indice)} editar={editar} editarRecursos={editarRecursos} documento={documento} onFoto={elegirFoto} /> : <>
          <ContenidoStudio videoControles={actual.tipo === 'VIDEO' && <button type="button" className="gvs-button" onClick={() => interaccion.editarVideo(actual.id)}>{actual.contenido.archivo || actual.contenido.url ? 'Editar video' : 'Elegir video'}</button>} bloque={bloqueActual} editar={editar} editarRecursos={editarRecursos} cargarImagen={elegirFoto} documento={documento} unificarIdentidad={() => editor.edit(unificarIdentidadPortada)} operacion={operar} agregarColumna={agregarEn} trasladarColumna={(padre, columna) => onMover({ padre, columna })} />
          {['CONTACTO', 'REDES_SOCIALES'].includes(actual.tipo) && <ContactoStudio key={actual.id} d={documento} editar={fn => editor.edit(fn, { bloque: actual.id, panel: 'contenido' })} seccion={actual.tipo === 'CONTACTO' ? 'contacto' : 'redes'} />}
          {actual.tipo === 'UBICACION' && datosContextuales('ubicacion')}
        </>)}
          {actual.tipo === 'CONTACTO' && (estructura.some(x => x.bloque.tipo === 'UBICACION')
            ? <p className="gvb-muted">La dirección autorizada se gestiona desde la sección Ubicación.</p>
            : datosContextuales('ubicacion'))}
          </Apartado>}
          {(avanzado || panelActivo === 'seccion') && <>
            <Apartado key={`diseno:${panelActivo}:${rutaTexto || ''}:${aperturaError}`} titulo="Distribución" abierto={panelActivo === 'seccion' && !rutaTexto && (!grupoError || grupoError === 'distribucion')}>
              <AparienciaSeccion avanzado={avanzado} grupo="distribucion" bloque={actual} documento={documento} editar={editar} />
            </Apartado>
            {!['COLUMNAS','SEPARADOR','ESPACIO'].includes(actual.tipo) && <Apartado key={`tipo:${rutaTexto || ''}:${item}:${revisionTexto}:${aperturaError}`} titulo="Tipografía" abierto={!!rutaTexto || grupoError === 'tipografia'}>
              {avanzado ? (
                <Tipografia key={`${actual.id}:${rutaTexto || rutaInicialTarjeta || ''}`} bloque={bloqueActual} principal={portadaId === actual.id} editar={editar} rutaInicial={rutaTexto || rutaInicialTarjeta} compacto />
              ) : (
                <AparienciaSeccion grupo="tipografia" bloque={actual} documento={documento} editar={editar} />
              )}
            </Apartado>}
            <Apartado key={`apariencia:${aperturaError}`} titulo="Apariencia" abierto={grupoError === 'apariencia'}>
              {avanzado ? <Estilos solo={['color_primario','color_secundario','color_acento','color_fondo','radio','opacidad']} value={actual.estilo} theme={documento.tema} bloque={actual} plantilla={documento.plantilla.codigo} local onChange={editarEstilo} /> : <AparienciaSeccion grupo="apariencia" bloque={actual} documento={documento} editar={editar} />}
            </Apartado>
            <Apartado key={`espaciado:${aperturaError}`} titulo="Espaciado y dimensiones" abierto={grupoError === 'espaciado'}>
              {avanzado ? <Estilos solo={['ancho','espaciado']} value={actual.estilo} theme={documento.tema} bloque={actual} plantilla={documento.plantilla.codigo} local onChange={editarEstilo} /> : <AparienciaSeccion grupo="espaciado" bloque={actual} documento={documento} editar={editar} />}
            </Apartado>
            <button type="button" className="gvs-button" onClick={() => onConfirmar({ titulo:'Usar estilo de la página', texto:'Se quitarán los colores, formatos de texto, bordes y espaciados locales. Se conservan el contenido, el encuadre y la distribución. Podés deshacer el cambio.', accion:() => editar(b => unificarSeccion(b,Object.keys(gruposUnificacion))) })}>Usar estilo de la página</button>
          </>}
        </div>}
      </fieldset>
    </aside>}
  </div>
}

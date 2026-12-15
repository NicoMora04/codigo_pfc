import BrandLogo from '../../branding/BrandLogo.jsx'
import { useOportunidadesPerfil } from '../../../hooks/useOportunidadesPerfil.js'
import { useMemo, useState, useEffect, useRef, useContext } from 'react'
import { NavegacionProtegidaContext } from '../../../routes/NavegacionProtegidaContext.js'
import ProteccionSalidaStudio from './ProteccionSalidaStudio.jsx'
import { Link } from 'react-router-dom'
import RenderizadorModular from '../modular/RenderizadorModular.jsx'
import { catalogo, crearDocumento } from '../modular/modelo.js'
import { gruposBiblioteca, estructuraDocumento } from './estructuraStudio.js'
import { useStudio } from './useStudio.js'
import { contextoFoto, destinoError } from './erroresStudio.js'
import DialogoFotoStudio from './DialogoFotoStudio.jsx'
import VideoStudio from './VideoStudio.jsx'
import { claveEncuadre, leerEncuadre, recursoObjetivo } from '../modular/encuadres.js'
import { trasladarDiseno, seleccionarFoto, quitarFoto, copia, localizar } from './edicionStudio.js'
import { PlantillasStudio } from './MuestrasStudio.jsx'
import { documentoMuestra, useFotosMuestra } from './datosMuestrasStudio.js'
import './studio.css'
import ConstructorBasico from './ConstructorBasico.jsx'
import BibliotecaStudio from './BibliotecaStudio.jsx'

const vistas = [{ id: 'ajustar', label: 'Ajustar', width: null }, { id: 'escritorio', label: 'Escritorio', width: 1200 }, { id: 'tablet', label: 'Tablet', width: 768 }, { id: 'movil', label: 'Móvil', width: 390 }]
const categoriasIcono = { 'Presentación': 'layout', 'Participación': 'heart', 'Multimedia': 'image', 'Comunicación': 'message', 'Contacto': 'mail', 'Composición': 'columns', 'Organización': 'layers', 'Resultados': 'check' }
const iconosBloque={PORTADA:'layout',SOBRE_NOSOTROS:'users',HISTORIA:'clock',MISION:'target',VISION:'eye',VALORES:'heart',AREAS:'layers',PROYECTOS:'folder',EQUIPO:'users',OPORTUNIDADES:'calendar',DONACIONES:'gift',CTA:'pointer',IMAGEN:'image',IMAGEN_TEXTO:'layout',GALERIA:'gallery',VIDEO:'video',ACTUALIDAD:'news',TESTIMONIOS:'quote',FAQ:'help',ENLACES:'link',IMPACTO:'chart',CONTACTO:'mail',UBICACION:'pin',REDES_SOCIALES:'share',TEXTO:'type',SEPARADOR:'minus',ESPACIO:'space',COLUMNAS:'columns'}
const utilidadBloque={PORTADA:'Presenta la organización y una acción principal.',SOBRE_NOSOTROS:'Descripción de la organización con fotografía opcional.',HISTORIA:'Trayectoria y antecedentes.',MISION:'Propósito de la organización.',VISION:'Objetivos a futuro.',VALORES:'Principios en una colección de tarjetas.',AREAS:'Áreas temáticas con imágenes y enlaces.',PROYECTOS:'Iniciativas con imagen, descripción y enlace.',EQUIPO:'Personas, roles y fotografías.',OPORTUNIDADES:'Oportunidades vigentes del sistema, actualizadas automáticamente.',DONACIONES:'Explica qué se recibe y permite indicar donación desde la app, enlace externo, contacto o solo información.',CTA:'Botón hacia una sección visible de la página.',IMAGEN:'Fotografía con pie y proporción.',IMAGEN_TEXTO:'Composición libre de una foto y un texto.',GALERIA:'Colección de fotos con ampliación.',VIDEO:'Video propio o enlace de YouTube o Vimeo.',ACTUALIDAD:'Noticias con fecha, imagen y enlace.',TESTIMONIOS:'Citas atribuidas a personas.',FAQ:'Preguntas y respuestas, desplegables o visibles.',ENLACES:'Accesos a recursos HTTPS.',IMPACTO:'Indicadores numéricos definidos por la organización.',CONTACTO:'Correo, teléfono, horarios, web y dirección pública.',UBICACION:'Mapa con pin y dirección institucional pública.',REDES_SOCIALES:'Accesos a Instagram, Facebook y LinkedIn.',TEXTO:'Texto libre con formato.',SEPARADOR:'Línea visual entre secciones.',ESPACIO:'Separación vertical ajustable.',COLUMNAS:'Agrupa otros bloques uno al lado del otro.'}
const trazos = {users:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M18 4a4 4 0 0 1 0 7m2 10v-2a4 4 0 0 0-3-4',clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-15v6l4 2',target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10',folder:'M3 6h7l2 3h9v11H3z',calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C2 8 6 0 12 8c6-8 10 0 0 0',pointer:'M5 3l14 9-7 1-3 7z',gallery:'M3 6h14v15H3zM7 3h14v15M3 17l5-5 4 4 5-6',video:'M3 4h18v16H3zM9 8l7 4-7 4z',news:'M3 4h18v16H3zM7 8h4v5H7zM14 8h4m-4 4h4M7 16h11',quote:'M4 6h7v7l-4 5M14 6h7v7l-4 5',help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9 9a3 3 0 1 1 4 3l-1 2m0 3h.01',link:'M10 13l4-4M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0',chart:'M3 3v18h18M7 17v-5m5 5V8m5 9V4',pin:'M12 22S4 15 4 9a8 8 0 1 1 16 0c0 6-8 13-8 13zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6',share:'M5 12l14-8M5 12l14 8M5 9v6m14-14v6m0 10v6',minus:'M3 12h18',space:'M5 3h14M5 21h14M12 6v12m-3-9 3-3 3 3m-6 6 3 3 3-3',
  save:'M4 3h14l3 3v15H3V3zM7 3v6h10V3M7 21v-8h10v8', globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2c-5 5-5 15 0 20M12 2c5 5 5 15 0 20', undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6', redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6', layout:'M3 4h18v16H3zM3 9h18M9 9v11', heart:'M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z', image:'M3 4h18v16H3zM3 16l6-6 4 4 3-3 5 5M16 8h.01', message:'M4 4h16v12H9l-5 4zM8 8h8M8 12h5', mail:'M3 5h18v14H3zM3 6l9 7 9-7', columns:'M3 4h18v16H3zM12 4v16', search:'M16 16l5 5M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', back:'M19 12H5m7-7-7 7 7 7', eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', layers:'m3 8 9-5 9 5-9 5-9-5zm0 4 9 5 9-5M3 16l9 5 9-5', screen:'M3 4h18v13H3zM8 21h8m-4-4v4', check:'m5 12 4 4L19 6', type:'M4 5h16M12 5v14M8 19h8', lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4'
}
function Icon({ name }) { return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={trazos[name] || trazos.layout}/></svg> }


export default function ConstructorStudio({ documento: inicial, datos = {}, resolverImagen, demo = false, herramientasDemo = null, muestrasDemo = false, iniciarConDisenos = false, slugPublico = null, persistencia = null, institucional = null, cerrarSesion = null, onVolver = null }) {
  const editor=useStudio(inicial,{demo,persistencia})
  const {doc:documento,editable,ocupado:procesando,dirty}=editor
  const [volviendo,setVolviendo]=useState(false)
  const ocupado=procesando||volviendo
  const navegacionProtegida=useContext(NavegacionProtegidaContext)
  const consultaOportunidades = useOportunidadesPerfil(slugPublico, !demo && Boolean(persistencia))
  const datosLienzo = {
    ...datos,
    ...(consultaOportunidades.disponibles ? { oportunidades: consultaOportunidades.lista, oportunidadesDisponibles: true } : {}),
    oportunidadesError: consultaOportunidades.error,
  }
  const [destinoCol,setDestinoCol]=useState(null),[izq,setIzq]=useState(false),[der,setDer]=useState(false),[mover,setMover]=useState(null),[confirmar,setConfirmar]=useState(null)
  const [plantillasAbiertas,setPlantillasAbiertas]=useState(iniciarConDisenos)
  const primeraMuestra=useRef(Boolean(demo&&iniciarConDisenos&&muestrasDemo))
  const cerrarDisenos=()=>{primeraMuestra.current=false;setPlantillasAbiertas(false)}
  const archivoDirecto=useRef(null), objetivoFoto=useRef(null)
  const [elegirFoto,setElegirFoto]=useState(null)
  const [elegirVideo, setElegirVideo] = useState(null)
  const [ux, setUx] = useState(() => editable ? 'basico' : 'avanzado')
  const urlsMuestra=useFotosMuestra(demo||plantillasAbiertas)
  const modalRef=useRef(null)
  const modalAbierto=!!(mover||confirmar||plantillasAbiertas||elegirFoto||elegirVideo)
  const confirmarAbierto = Boolean(confirmar)
  const moverAbierto = Boolean(mover)
  const fotoAbierta = Boolean(elegirFoto)
  const videoAbierto = Boolean(elegirVideo)
  const bloqueVideo = elegirVideo && localizar(documento.bloques, elegirVideo)?.b
  const bloqueFoto = elegirFoto && localizar(documento.bloques, elegirFoto.bloque)?.b
  const idFoto = recursoObjetivo(bloqueFoto, elegirFoto)


  useEffect(()=>{if(!modalAbierto)return;const foco=document.activeElement;const modal=modalRef.current;modal?.querySelector('button')?.focus();const f=e=>{if(e.key==='Escape'){e.preventDefault();setConfirmar(null);setMover(null);setElegirFoto(null);setElegirVideo(null);cerrarDisenos()}else if(e.key==='Tab'){const xs=[...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],summary')].filter(x=>!x.closest('[inert], [hidden]') && (!x.closest('details:not([open])') || x.tagName === 'SUMMARY'));if(!xs.length)return;const first=xs[0],last=xs.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};window.addEventListener('keydown',f);return()=>{window.removeEventListener('keydown',f);foco?.focus?.()}},[modalAbierto, plantillasAbiertas, confirmarAbierto, moverAbierto, fotoAbierta, videoAbierto])
  const [consulta, setConsulta] = useState('')
  const [bibliotecaTab, setBibliotecaTab] = useState(() => editable && inicial.bloques.length ? 'estructura' : 'biblioteca')
  const [seleccion, setSeleccion] = useState(() => editable ? inicial.bloques[0]?.id || null : null)
  const [tipoCatalogo, setTipoCatalogo] = useState(null)
  const [modo, setModo] = useState('edicion')
  const [vista, setVista] = useState('ajustar')
  const [visitaError, setVisitaError] = useState(0)
  const errorDestino = useMemo(() => destinoError(documento, editor.fallo?.contexto), [documento, editor.fallo])
  useEffect(() => {
    if (!editable || !errorDestino || modalAbierto) return
    const frame = requestAnimationFrame(() => setModo('edicion'))
    return () => cancelAnimationFrame(frame)
  }, [editable, errorDestino, modalAbierto])
  const [panelMovil, setPanelMovil] = useState('lienzo')
  const estructura = useMemo(() => estructuraDocumento(documento.bloques), [documento.bloques])
  const grupos = useMemo(() => gruposBiblioteca(catalogo, consulta), [consulta])
  const actual = estructura.find(x => x.bloque.id === seleccion)?.bloque
  const def = tipoCatalogo ? catalogo.bloques[tipoCatalogo] : actual ? catalogo.bloques[actual.tipo] : null
  const dispositivo = vistas.find(x => x.id === vista)
  const elegirBloque = id => { setSeleccion(id); setTipoCatalogo(null); setDer(false); setPanelMovil('propiedades') }
  const ejecutar=op=>{const id=editor.op(op);if(id!==undefined){setSeleccion(id);setTipoCatalogo(null);setModo('edicion');setDer(false)}}
  const agregar=(tipo,padre=destinoCol?.padre,columna=destinoCol?.columna,indice)=>{ejecutar({tipo:'agregar',bloque:tipo,padre,columna,indice});setDestinoCol(null);setPanelMovil('lienzo')}
  const soltar=(e,id)=>{if(!editable||ocupado||modo!=='edicion')return;try{const drag=JSON.parse(e.dataTransfer.getData('application/x-geovoluntario'));let padre=null,columna=null,indice;const target=id&&estructura.find(x=>x.bloque.id===id);if(target){indice=target.bloque.orden; if(target.nivel){const p=documento.bloques.find(b=>b.tipo==='COLUMNAS'&&b.contenido.columnas.some(c=>c.some(x=>x.id===id)));padre=p?.id;columna=target.columna-1}}if(drag.tipo==='agregar'&&Object.hasOwn(catalogo.bloques,drag.bloque)&&(ux!=='basico'||drag.bloque!=='ESPACIO'))agregar(drag.bloque,padre,columna,indice);else if(drag.tipo==='mover'&&drag.id!==id)ejecutar({tipo:'trasladar',id:drag.id,padre,columna,indice})}catch{editor.setError('No se pudo mover el bloque')}}
  const drag=(e,data)=>{e.dataTransfer.setData('application/x-geovoluntario',JSON.stringify(data));e.dataTransfer.effectAllowed=data.tipo==='agregar'?'copy':'move'}
  const volver=async()=>{if(ocupado||(dirty&&!window.confirm('Hay cambios sin guardar. ¿Volver a Mi perfil sin guardarlos?')))return;editor.setAuto(false);setVolviendo(true);try{await onVolver?.()}catch(e){setVolviendo(false);editor.setError(e.message||'No se pudo volver a Mi perfil')}}
  const resolucion=id=>editor.urls[id]||(demo?urlsMuestra[id]:undefined)||resolverImagen?.(id)
  const elegirTipo = tipo => { if(editable){agregar(tipo);return}setTipoCatalogo(tipo); setSeleccion(null); setPanelMovil('propiedades') }
  const cambiarUx = valor => {
    if (valor === ux || ocupado) return
    setUx(valor)
    setDestinoCol(null)
    setPanelMovil('lienzo')
  }
  const cambiarDiseno=(id,trasladar=true)=>{
    if(!editable||ocupado)return;
    try{
      const base=crearDocumento(id,documento.identidad);
      let n;
      if(trasladar)n=trasladarDiseno(documento,base);
      else if(demo&&muestrasDemo)n=documentoMuestra(id);
      else {n={...base,contacto:copia(documento.contacto),imagenes:copia(documento.imagenes)};}
      editor.actualizar(n,{marcarGuardado:!!(demo&&muestrasDemo&&!trasladar)});setSeleccion(n.bloques[0]?.id||null);setTipoCatalogo(null);setDestinoCol(null);setBibliotecaTab(n.bloques.length ? 'estructura' : 'biblioteca');setModo('edicion');cerrarDisenos();
    }catch(e){editor.setError(e.message)}
  }
  const elegirDiseno=(id,trasladar)=>{
    if(!trasladar&&documento.bloques.length&&!primeraMuestra.current&&(!demo||dirty)){
      cerrarDisenos();setConfirmar({titulo:'Empezar con otro diseño',texto:'Se reemplazarán las secciones actuales. Podés recuperar el borrador anterior con Deshacer. Para mantener los contenidos, elegí trasladarlos.',accion:()=>cambiarDiseno(id,false)});
    }else cambiarDiseno(id,trasladar);
  }
  const pedirFoto=objetivo=>{if(!editable||ocupado||modo!=='edicion')return;objetivoFoto.current=objetivo;elegirBloque(objetivo.bloque);setElegirFoto(objetivo)}
  const pedirArchivo=objetivo=>{objetivoFoto.current=objetivo;archivoDirecto.current?.click()}
  const cargarFoto=async e=>{const f=e.target.files?.[0],objetivo=objetivoFoto.current;e.target.value='';objetivoFoto.current=null;if(f&&objetivo){setElegirFoto(null);await editor.subir(f,'',(n,id)=>seleccionarFoto(n,objetivo,id),false,contextoFoto(objetivo))}}

  return <main className="gv-studio" data-ux={ux} aria-label="Constructor de perfiles institucionales">
    <ProteccionSalidaStudio activo={editable && (dirty || procesando)} ocupado={procesando} />
    <input ref={archivoDirecto} type="file" accept="image/jpeg,image/png" hidden aria-label="Cargar fotografía del lienzo" onChange={cargarFoto}/>
    <header className="gvs-topbar">
      <div className="gvs-brand">{onVolver?<button type="button" className="gvs-back gvs-back-profile" disabled={ocupado} onClick={volver} aria-label="Volver a Mi perfil"><Icon name="back"/><span>Mi perfil</span></button>:<Link to={demo ? "/mi-perfil" : "/"} className="gvs-back" onClick={e=>{if(ocupado||(!navegacionProtegida&&dirty&&!window.confirm('Hay cambios sin guardar. ¿Salir del constructor?')))e.preventDefault()}} aria-label={demo ? "Volver a Mi perfil" : "Volver al portal"}><Icon name="back"/></Link>}<span className="gvs-brand-mark"><BrandLogo size={38} decorative/></span><div className="gvs-brand-copy"><strong>GeoVoluntario <span>Studio</span></strong><small>{documento.identidad.nombre_visible || 'Perfil institucional'}</small></div></div>
      <div className="gvs-status" data-state={ocupado?'busy':dirty?'dirty':demo?'demo':editor.pendientes?'pending':'saved'} role="status"><span className="gvs-status-dot"/> {demo ? 'Demostración local' : !editable?'Borrador · solo lectura':ocupado?'Procesando…':dirty?'Cambios sin guardar':editor.estado==='PUBLICADO'?(editor.pendientes?'Borrador guardado · cambios sin publicar':'Perfil publicado · sin cambios pendientes'):'Borrador guardado · no publicado'}</div>
      <div className="gvs-actions"><div className="gvs-action-group gvs-action-view">{!demo && slugPublico && editor.estado==='PUBLICADO' && <Link className="gvs-button" target="_blank" rel="noopener noreferrer" to={`/organizaciones/${encodeURIComponent(slugPublico)}`}><Icon name="globe"/>Ver perfil público</Link>}<button type="button" className="gvs-button" aria-pressed={modo === 'preview'} onClick={() => { setModo(m => m === 'edicion' ? 'preview' : 'edicion'); setPanelMovil('lienzo') }}><Icon name="eye"/>{modo === 'edicion' ? 'Vista previa' : 'Volver a edición'}</button></div>{editable&&<><div className="gvs-action-group gvs-action-history"><button className="gvs-button" type="button" disabled={ocupado||!editor.canUndo} onClick={editor.undo} aria-label="Deshacer" title="Deshacer"><Icon name="undo"/></button><button className="gvs-button" type="button" disabled={ocupado||!editor.canRedo} onClick={editor.redo} aria-label="Rehacer" title="Rehacer"><Icon name="redo"/></button></div></>}<div className="gvs-action-group gvs-action-write">{editable&&<button className="gvs-button" type="button" disabled={ocupado||!dirty} onClick={editor.guardar}><Icon name="save"/>{demo?'Marcar borrador':onVolver?'Guardar borrador':'Guardar'}</button>}<button type="button" className="gvs-button gvs-primary" disabled={demo||!editable||ocupado||editor.estado==='OCULTO'} onClick={()=>setConfirmar({titulo:'Publicar perfil',texto:'Se guardará el borrador y se publicará la versión visible para los visitantes del portal.',accion:editor.publicar})}><Icon name="check"/> {onVolver?'Publicar perfil':'Publicar'}</button></div>{!onVolver&&!demo&&editable&&editor.estado==='PUBLICADO'&&<button className="gvs-button gvs-danger" type="button" disabled={ocupado} onClick={()=>setConfirmar({titulo:'Retirar publicación',texto:'El perfil dejará de estar visible. El borrador no se eliminará.',accion:editor.retirar})}>Retirar</button>}{!onVolver&&cerrarSesion&&<button className="gvs-button" type="button" disabled={ocupado} onClick={()=>{if(!dirty||window.confirm('Hay cambios sin guardar. ¿Cerrar sesión?'))cerrarSesion()}}>Cerrar sesión</button>}</div>
    </header>
    <div className="gvs-notice"><Icon name="lock"/><span><strong>Constructor visual.</strong> {demo ? 'Demostración local. No modifica la base ni publica.' : editable?'Borrador privado hasta publicar.':'Exploración segura de solo lectura.'} {editable&&!demo&&<label className="gvs-check"><input type="checkbox" checked={editor.auto} onChange={e=>editor.setAuto(e.target.checked)}/> Guardado automático</label>}</span></div>
    {editable && <div className="gvs-uxbar">
      <div className="gvs-ux-design">
        <strong>{catalogo.plantillas[documento.plantilla.codigo]?.nombre}</strong>
        <button type="button" className="gvs-button" disabled={ocupado} onClick={() => setPlantillasAbiertas(true)}>
          <Icon name="layout" /> Cambiar diseño
        </button>
      </div>
      <div className="gvs-tabs gvs-ux-tabs" aria-label="Modo de edición">
        <button type="button" aria-pressed={ux === 'basico'} disabled={ocupado} onClick={() => cambiarUx('basico')}>Básica</button>
        <button type="button" aria-pressed={ux === 'avanzado'} disabled={ocupado} onClick={() => cambiarUx('avanzado')}>Avanzada</button>
      </div>
      <span className="gvs-ux-hint">{ux === 'basico' ? 'Editá directamente sobre tu página.' : 'Control completo del diseño y contenido.'}</span>
    </div>}
    {!editable&&<nav className="gvs-mobile-nav" aria-label="Paneles del constructor">{[['biblioteca','Bloques'],['lienzo','Lienzo'],['propiedades','Propiedades']].map(([id,label])=><button key={id} type="button" aria-pressed={panelMovil===id} onClick={()=>setPanelMovil(id)}>{label}</button>)}</nav>}
    {editor.error&&<div className="gvs-error" role="alert">{editor.error}<div className="gvs-error-actions">{errorDestino && <button type="button" onClick={() => { setModo('edicion'); setVisitaError(n => n + 1) }}>Ir al problema</button>}<button type="button" onClick={()=>editor.setError('')}>Cerrar</button></div></div>}
    {editable ? (
      <ConstructorBasico
        editor={editor}
        errorDestino={errorDestino}
        visitaError={visitaError}
        avanzado={ux === 'avanzado'}
        datos={datosLienzo}
        demo={demo}
        institucional={institucional}
        ocupado={ocupado}
        seleccion={seleccion}
        setSeleccion={id => { setSeleccion(id); setTipoCatalogo(null) }}
        modo={modo}
        vista={vista}
        setVista={setVista}
        onFoto={pedirFoto}
        onVideo={id => { if (editable && !ocupado && modo === 'edicion') { setSeleccion(id); setElegirVideo(id) } }}
        onConfirmar={setConfirmar}
        onMover={setMover}
        resolverImagen={resolucion}
        soltar={soltar}
        drag={drag}
        Icon={Icon}
        bibliotecaTab={bibliotecaTab}
        setBibliotecaTab={setBibliotecaTab}
        busqueda={consulta}
        setBusqueda={setConsulta}
        iconosBloque={iconosBloque}
        categoriasIcono={categoriasIcono}
        utilidadBloque={utilidadBloque}
        modalAbierto={modalAbierto}
      />
    ) : <div className="gvs-workspace" data-panel={panelMovil} data-left={izq?'closed':'open'} data-right={der?'closed':'open'}>
      <aside className="gvs-sidebar gvs-library" aria-label="Biblioteca y estructura">
        <button className="gvs-collapse" type="button" onClick={()=>setIzq(!izq)} aria-label={izq?'Abrir biblioteca':'Contraer biblioteca'}>{izq?'»':'«'}</button><div className="gvs-side-content">
        <BibliotecaStudio
          Icon={Icon} iconosBloque={iconosBloque} categoriasIcono={categoriasIcono}
          utilidadBloque={utilidadBloque} grupos={grupos} estructura={estructura}
          tab={bibliotecaTab} setTab={setBibliotecaTab} consulta={consulta} setConsulta={setConsulta}
          seleccion={seleccion} tipoCatalogo={tipoCatalogo} editable={editable} ocupado={ocupado}
          modo={modo} destino={destinoCol} elegirTipo={elegirTipo} drag={drag} soltar={soltar}
          elegirBloque={id => {
            elegirBloque(id)
            setModo('edicion')
            requestAnimationFrame(() => document.getElementById(`mp-${id}`)?.scrollIntoView?.({ block: 'nearest' }))
          }}
          agregarSeccion={() => { setBibliotecaTab('biblioteca'); setDestinoCol(null) }}
        />
      </div></aside>
      <section className="gvs-center" aria-label="Lienzo del perfil">
        <div className="gvs-canvas-toolbar"><div><Icon name="screen"/><strong>{modo==='edicion'?'Lienzo de edición':'Vista previa del borrador'}</strong></div><div className="gvs-devices" aria-label="Tamaño del lienzo">{vistas.map(v=><button type="button" key={v.id} aria-pressed={vista===v.id} onClick={()=>setVista(v.id)}>{v.label}</button>)}</div>{!editable&&typeof herramientasDemo==='function'?herramientasDemo(dirty):!editable?herramientasDemo:null}</div>
        <div className="gvs-canvas-scroll" onDragOver={e=>editable&&modo==='edicion'&&e.preventDefault()} onDrop={e=>{e.preventDefault();soltar(e,null)}}><div className="gvs-canvas-meta"><span>{catalogo.plantillas[documento.plantilla.codigo]?.nombre}</span><span>{dispositivo.width ? `${dispositivo.width} px · desplazamiento horizontal si es necesario` : 'Ancho disponible'}</span></div><div className="gvs-canvas" data-viewport={vista} style={dispositivo.width ? {width:dispositivo.width} : {width:'100%'}}><RenderizadorModular documento={documento} modo={modo} datos={datosLienzo} resolverImagen={resolucion} seleccion={seleccion} onSeleccionar={elegirBloque} onFoto={editable&&!ocupado?pedirFoto:undefined} onSoltar={editable?soltar:undefined} onArrastrar={editable?(e,id)=>drag(e,{tipo:'mover',id}):undefined} onAccion={editable&&!ocupado?(tipo,id,delta)=>tipo==='eliminar'?setConfirmar({titulo:'Eliminar bloque',texto:'Podés deshacer esta acción.',accion:()=>ejecutar({tipo,id})}):ejecutar({tipo,id,delta}):undefined}/></div></div>
      </section>
      <aside className="gvs-sidebar gvs-properties" aria-label="Propiedades del bloque">
        <button className="gvs-collapse" type="button" onClick={()=>setDer(!der)} aria-label={der?'Abrir propiedades':'Contraer propiedades'}>{der?'«':'»'}</button><div className="gvs-side-content">
        <div className="gvs-panel-title"><div><small>PERSONALIZACIÓN</small><h2>Propiedades</h2></div><span className="gvs-panel-icon"><Icon name="type"/></span></div>
        <>        {def ? <><div className="gvs-selection"><small>{actual ? 'BLOQUE SELECCIONADO' : 'BLOQUE DE BIBLIOTECA'}</small><strong>{actual?.titulo || def.nombre}</strong><span>{def.categoria}{actual ? (actual.visible?' · Visible':' · Oculto') : ''}</span></div><section className="gvs-inspector"><h3>Contenido</h3>{actual ? <><p className="gvs-hint">Tipo: {def.nombre}</p><p className="gvs-hint">Los campos específicos se habilitarán en D.3.</p></> : <p className="gvs-hint">Seleccioná un bloque existente desde el lienzo o la estructura para inspeccionarlo.</p>}</section></> : <div className="gvs-inspector gvs-empty-inspector"><span className="gvs-panel-icon"><Icon name="layers"/></span><h3>Seleccioná un bloque</h3><p>Explorá la biblioteca o elegí un elemento del lienzo para conocer sus propiedades.</p></div>}
        <section className="gvs-inspector"><h3>Estilo y tipografía</h3><p className="gvs-hint">Seleccioná un elemento de texto para personalizarlo o modificá los estilos de la sección.</p></section><section className="gvs-inspector"><h3>Identidad actual</h3><div className="gvs-swatches">{[['Principal','color_primario'],['Secundario','color_secundario'],['Acento','color_acento']].map(([label,k])=><div key={k}><span style={{background:documento.tema[k]}} aria-hidden="true"/><small>{label}</small></div>)}</div><p className="gvs-hint">Plantilla: {catalogo.plantillas[documento.plantilla.codigo]?.nombre}</p></section>
</>
      </div>      </aside>
    </div>}
    {plantillasAbiertas && (
      <div className="gvs-modal-backdrop">
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Elegir diseño"
          className="gvs-modal gvs-design-modal"
          ref={modalRef}
        >
          <div className="gvs-design-heading">
            <div>
              <h2>Elegí un diseño para tu página</h2>
              <p>Elegí una plantilla para empezar. Podés personalizarla después.</p>
            </div>
            <button
              type="button"
              className="gvs-button gvs-design-close"
              aria-label="Cerrar"
              onClick={cerrarDisenos}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <PlantillasStudio
            actual={documento.plantilla.codigo}
            urls={urlsMuestra}
            onElegir={elegirDiseno}
            trasladarInicial={!muestrasDemo}
            hayContenido={documento.bloques.length > 0}
            demo={!!(demo && muestrasDemo)}
          />
        </section>
      </div>
    )}
    {elegirFoto && <DialogoFotoStudio
      modalRef={modalRef}
      url={idFoto && resolucion(idFoto)}
      idActual={idFoto}
      inicial={leerEncuadre(bloqueFoto, elegirFoto, idFoto)}
      proporcion={elegirFoto.proporcion}
      avanzado={ux === 'avanzado'}
      imagenes={documento.imagenes.filter(i => i.tipo !== 'VIDEO')}
      resolverImagen={resolucion}
      elegir={id => {
        editor.edit(n => seleccionarFoto(n, elegirFoto, id), contextoFoto(elegirFoto))
        setElegirFoto(null)
      }}
      cargar={() => pedirArchivo(elegirFoto)}
      quitar={idFoto ? () => {
        const objetivo = elegirFoto
        const id = idFoto
        setElegirFoto(null)
        setConfirmar({
          titulo: 'Quitar imagen',
          texto: 'Se quitará de este lugar, pero seguirá en Mis imágenes. Podés deshacerlo.',
          accion: () => editor.edit(d => quitarFoto(d, objetivo, id), contextoFoto(objetivo)),
        })
      } : undefined}
      cerrar={() => setElegirFoto(null)}
      aplicar={valor => {
        editor.edit(d => {
          const b = localizar(d.bloques, elegirFoto.bloque)?.b
          if (!b || recursoObjetivo(b, elegirFoto) !== idFoto) throw Error('La fotografía cambió')
          b.estilo.encuadres ??= {}
          b.estilo.encuadres[claveEncuadre(elegirFoto, idFoto)] = {
            recurso: idFoto, x: valor.x, y: valor.y, zoom: valor.zoom, ajuste: valor.ajuste,
          }
        }, contextoFoto(elegirFoto))
        setElegirFoto(null)
      }}
    />}
    {bloqueVideo?.tipo === 'VIDEO' && <VideoStudio
      key={bloqueVideo.id}
      modalRef={modalRef}
      bloque={bloqueVideo}
      documento={documento}
      resolverImagen={resolucion}
      cerrar={() => setElegirVideo(null)}
      elegir={(archivo, url = '') => {
        const id = bloqueVideo.id
        editor.edit(d => {
          const b = localizar(d.bloques, id)?.b
          if (b?.tipo !== 'VIDEO') throw Error('La sección ya no existe')
          if (archivo) {
            const recurso = d.imagenes.find(i => i.id_recurso === archivo && i.tipo === 'VIDEO')
            if (!recurso) throw Error('El video no está disponible')
            recurso.visible = true
          }
          b.contenido.archivo = archivo || null
          b.contenido.url = url
        }, { bloque: id, panel: 'contenido', campo: 'contenido.url' })
        setElegirVideo(null)
      }}
      subir={async file => {
        const id = bloqueVideo.id
        setElegirVideo(null)
        await editor.subirVideo(file, (d, recurso) => {
          const b = localizar(d.bloques, id)?.b
          if (b?.tipo !== 'VIDEO') throw Error('La sección ya no existe')
          b.contenido.archivo = recurso
          b.contenido.url = ''
        }, { bloque: id, panel: 'contenido', campo: 'contenido.archivo' })
      }}
      quitar={() => {
        const id = bloqueVideo.id
        setElegirVideo(null)
        setConfirmar({ titulo: 'Quitar video', texto: 'Se quitará el video de esta sección. Si es un archivo, seguirá en la biblioteca. Podés deshacerlo.', accion: () => editor.edit(d => {
          const b = localizar(d.bloques, id)?.b
          if (b?.tipo !== 'VIDEO') throw Error('La sección ya no existe')
          b.contenido.archivo = null
          b.contenido.url = ''
        }, { bloque: id, panel: 'contenido', campo: 'contenido.archivo' }) })
      }}
    />}
    {mover&&<div className="gvs-modal-backdrop"><section role="dialog" aria-modal="true" aria-label="Mover bloque" className="gvs-modal" ref={modalRef}><h2>Mover a columna {mover.columna+1}</h2>{estructura.filter(x=>x.bloque.tipo!=='COLUMNAS').map(x=><button className="gvs-button" type="button" key={x.bloque.id} onClick={()=>{ejecutar({tipo:'trasladar',id:x.bloque.id,...mover});setMover(null)}}>{x.bloque.titulo||catalogo.bloques[x.bloque.tipo].nombre}</button>)}<button className="gvs-button" type="button" onClick={()=>setMover(null)}>Cancelar</button></section></div>}
    {confirmar&&<div className="gvs-modal-backdrop"><section role="dialog" aria-modal="true" aria-label={confirmar.titulo} className="gvs-modal" ref={modalRef}><h2>{confirmar.titulo}</h2><p>{confirmar.texto}</p><div className="gvs-inline"><button className="gvs-button" type="button" autoFocus onClick={()=>setConfirmar(null)}>Cancelar</button><button className="gvs-button gvs-primary" type="button" onClick={()=>{confirmar.accion();setConfirmar(null)}}>Confirmar</button></div></section></div>}
  </main>
}

// Development-only demo: no sample content is persisted or published.
export function ConstructorStudioDemo(){
 const documento=useMemo(()=>documentoMuestra('comunidad'),[]);
 return <ConstructorStudio documento={documento} demo datos={{demo:true,ubicacionInstitucional:{direccion:"Referencia de demostración",localidad:"Santa Fe",provincia:"Santa Fe",es_aproximada:false,latitud:-31.633,longitud:-60.7,mapa_disponible:true}}} iniciarConDisenos muestrasDemo/>;
}

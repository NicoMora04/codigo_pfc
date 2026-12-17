import BrandLogo from '../../branding/BrandLogo.jsx'
import EtiquetasInstitucionales from '../../ui/EtiquetasInstitucionales.jsx'
import PistaColeccion from './PistaColeccion.jsx'
import { leerEncuadre, estiloEncuadre } from './encuadres.js'
import { usePublicClock } from '../../../hooks/usePublicClock.js'
import { portadas, contenidoPortada } from './identidadPortada.js'
import { accionDonacion, donacionVisible, DESTINO_APP_DONACION } from './donaciones.js'
import { enlaceHttps as https, clickBloqueEdicion } from './enlaces.js'
import { normalizarRed, normalizarWhatsApp } from './redesSociales.js'
import { normalizarUbicacionInstitucional } from './ubicacionInstitucional.js'
import { admiteColumnas, disenoBloque } from './disenos.js'
import { textoFormato } from './textoFormato.jsx'
import { EditarTarjetaBasica } from './TextoBasico.jsx'
import { Contacto, RedesSociales, Ubicacion, TextoLibre, Separador, Espacio, Columnas } from './BloquesComposicion.jsx'
import { Galeria, Video, Noticias, Testimonios, Preguntas, Enlaces, Imagen, ImagenTexto } from './BloquesComunicacion.jsx'
import { OpportunityCard } from '../../ui/PortalUI.jsx'
import { initials, publicLocation } from '../../ui/portalPresentation.js'
import { opportunityImage } from '../../home/opportunityImages.js'
import { useState } from 'react'
import { oportunidadesPerfil } from './oportunidadesPerfil.js'
import { catalogo } from './modelo.js'
import { tipografiaTema } from './tipografias.js'
import './modular.css'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const color = (x, fallback) => /^#[0-9a-f]{6}$/i.test(x || '') ? x : fallback
const num = (x,min,max,fallback) => Number.isInteger(x) && x >= min && x <= max ? x : fallback
function variables(t) {
  return { '--mp-primary': color(t.color_primario,'#1F6F5C'), '--mp-secondary': color(t.color_secundario,'#E6F2EF'), '--mp-accent': color(t.color_acento,'#F4B942'), '--mp-bg': color(t.color_fondo,'#FFFFFF'), '--mp-text': color(t.color_texto,'#1F2937'), '--mp-font': tipografiaTema(t.tipografia).cuerpo, '--mp-heading-font': tipografiaTema(t.tipografia).titulo, '--mp-radius': `${num(t.radio,0,40,18)}px`, '--mp-space': `${num(t.espaciado,0,96,32)}px`, '--mp-width': ({ estrecho:'760px',normal:'1000px',amplio:'1280px',completo:'1280px' })[t.ancho] || '1280px', '--mp-title': ({normal:'1.5rem',grande:'2rem',extra:'2.5rem'})[t.tamano_titulo] || '2rem', '--mp-hero-title-factor': ({normal:.82,grande:1,extra:1.17})[t.tamano_titulo]||1, '--mp-cols': num(t.columnas,1,4,3), '--mp-overlay': num(t.opacidad,0,90,50)/100, textAlign: ({ izquierda:'left', centro:'center', derecha:'right' })[t.alineacion] || 'left' }
}
const placeholderFoto='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e7efeb"/><g fill="none" stroke="#53796a" stroke-width="4"><rect x="288" y="133" width="64" height="49" rx="5"/><path d="m292 174 20-20 12 12 13-13 12 13"/><path d="M320 190v22m-11-11h22"/></g><text x="320" y="245" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" fill="#164c40">Añadir imagen</text></svg>');
function Foto({id,ctx,objetivo,bloqueEncuadre,...props}) {
  const i=ctx.documento.imagenes.find(x=>x.id_recurso===id && x.visible && x.tipo!=='VIDEO')
  const url=i&&uuid.test(id)?ctx.modo==='publico'?`/api/public/perfiles/recursos/${id}`:ctx.resolverImagen?.(id):null;
  const valida=url&&(ctx.modo==='publico'||/^blob:/.test(url)||url===`/api/public/perfiles/recursos/${id}`);
  const editable=ctx.modo==='edicion'&&ctx.onFoto&&objetivo;
  if(!valida&&!editable)return null;
  const b = bloqueEncuadre || ctx.bloquesPorId.get(objetivo?.bloque)
  const encuadre = leerEncuadre(b, objetivo, id)
  const abrir=e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();ctx.onFoto({...objetivo, proporcion:r.height?r.width/r.height:undefined})};
  return <img key={valida?url:placeholderFoto} {...props} className={[props.className,editable?'mp-edit-photo':'',!valida?'mp-photo-placeholder':''].filter(Boolean).join(' ')} style={{...props.style,...(valida?estiloEncuadre(encuadre):undefined)}} src={valida?url:placeholderFoto} alt={valida?i.texto_alternativo||'':'Añadir imagen'} {...(editable?{role:'button',tabIndex:0,'aria-label':valida?'Cambiar imagen':'Añadir imagen',title:valida?'Cambiar imagen':'Añadir imagen',onClick:abrir,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();abrir(e)}}}:{})} onError={e=>{if(editable&&e.currentTarget.src!==placeholderFoto)e.currentTarget.src=placeholderFoto;else e.currentTarget.hidden=true}} />
}

function Enlace({url,children}) { const href=https(url);return href?<a href={href} target="_blank" rel="noopener noreferrer">{children}</a>:null }
const destinos={oportunidades:'OPORTUNIDADES',contacto:'CONTACTO',donaciones:'DONACIONES',proyectos:'PROYECTOS'}
function Boton({c,ctx,b}){const destino=ctx.anclas[destinos[c.destino]];return c.boton&&destino?<a className="mp-button" href={`#mp-${destino}`}>{textoFormato(b,'contenido.boton',c.boton)}</a>:null}
function OportunidadesBloque({b,ctx,titulo}) {
  const [expandido,setExpandido]=useState(false)
  const {vigentes,inicial,hayMas}=oportunidadesPerfil(ctx.datos.oportunidades,b.contenido,ctx.ahora)
  const abierto=expandido&&hayMas
  const lista=abierto?vigentes:inicial
  const id=`mp-opportunities-${b.id}`
  return <>{titulo}{lista.length > 0 && <PistaColeccion id={id} diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-opportunities mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{lista.map(x=><OpportunityCard key={x.id_oportunidad} opportunity={x} to={ctx.modo==='edicion'?undefined:`/oportunidades/${x.id_oportunidad}`} linkTarget={ctx.modo==='preview'?'_blank':undefined} category={x.tipo_actividad} location={publicLocation(x)} image={opportunityImage(x)} now={ctx.ahora}/>)}</PistaColeccion>}
    {!lista.length&&<p className="mp-opportunity-empty">{hayMas?'No hay oportunidades con cupos en la selección inicial. Podés consultar todas las vigentes.':ctx.datos.oportunidadesError?'No se pudieron consultar las oportunidades. Volvé a intentarlo en unos instantes.':'Cuando la organización publique oportunidades de voluntariado, aparecerán aquí.'}</p>}
    {hayMas&&<div className="mp-opportunity-more"><button type="button" className="mp-button" aria-expanded={abierto} aria-controls={lista.length ? id : undefined} onClick={e=>{e.stopPropagation();setExpandido(v=>!v)}}>{abierto?'Mostrar selección inicial':`Ver todas las oportunidades (${vigentes.length})`}</button><small>{abierto?`Mostrando ${vigentes.length} oportunidades vigentes, incluidas las que no tienen cupos.`:`Mostrando ${inicial.length} de ${vigentes.length} oportunidades vigentes.`}</small></div>}
  </>
}

function Contenido({b,ctx}) {
  const c=b.contenido, items=c.items||[], titulo=ctx.edicionBasica?(b.titulo??''):(b.titulo||catalogo.bloques[b.tipo]?.nombre), h=<h2>{textoFormato(b,'titulo',titulo,ctx.edicionBasica)}</h2>, foto=(id,indice)=><Foto id={id} ctx={ctx} objetivo={{bloque:b.id,campo:indice==null?'imagen':'item',indice}}/>
  switch(b.tipo){
    case 'PORTADA': {
      const variante=disenoBloque(b,ctx.documento.plantilla.codigo)
      const portada=contenidoPortada(ctx.documento,b)
      const logo=ctx.logo&&ctx.logo.id_recurso!==c.imagen&&ctx.portadaId===b.id?ctx.logo:null
      const tieneFoto=(ctx.modo==='edicion'&&!!ctx.onFoto)||ctx.documento.imagenes.some(i=>i.id_recurso===c.imagen&&i.visible)
      return (
        <div className={`mp-hero mp-hero-${variante}${tieneFoto?' mp-with-photo':''}`}>
          <Foto id={c.imagen} ctx={ctx} className="mp-hero-photo" objetivo={{bloque:b.id,campo:'imagen'}}/>
          <div className="mp-hero-content" style={{textAlign:b.estilo.alineacion?({izquierda:'left',centro:'center',derecha:'right'})[b.estilo.alineacion]:['vertical','editorial','centrada'].includes(variante)?'center':undefined}}>
            {logo && <Foto id={logo.id_recurso} ctx={ctx} className="mp-hero-logo"/>}
            {(portada.titulo || ctx.edicionBasica) ? <h1>{textoFormato(b,'contenido.titulo',portada.titulo,ctx.edicionBasica)}</h1>:ctx.modo==='edicion'?<p className="mp-identity-hint">Ingresá el título de la portada.</p>:null}
            {(portada.subtitulo || ctx.edicionBasica) && <p>{textoFormato(b,'contenido.subtitulo',portada.subtitulo,ctx.edicionBasica)}</p>}
            {ctx.portadaId === b.id && <EtiquetasInstitucionales tipos={ctx.datos.tiposActividad} />}
            <Boton c={c} ctx={ctx} b={b}/>
          </div>
          {ctx.modo==='edicion'&&ctx.onFoto&&variante==='fondo'&&<button type="button" className="mp-hero-photo-action" onClick={e=>{e.stopPropagation();ctx.onFoto({bloque:b.id,campo:'imagen',proporcion:(()=>{const r=e.currentTarget.parentElement.querySelector('.mp-hero-photo')?.getBoundingClientRect();return r?.height?r.width/r.height:undefined})()})}}>Cambiar imagen de fondo</button>}
        </div>
      )
    }
    case 'SOBRE_NOSOTROS':case 'HISTORIA':case 'MISION':case 'VISION': {
      const tieneFoto=(ctx.modo==='edicion'&&!!ctx.onFoto)||ctx.documento.imagenes.some(i=>i.id_recurso===c.imagen&&i.visible)
      return <div className={`mp-editorial mp-editorial-${b.tipo.toLowerCase()}${tieneFoto?' mp-editorial-photo':''} mp-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><div className="mp-editorial-copy"><span className="mp-editorial-rule" aria-hidden="true"/>{h}<p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p></div>{tieneFoto&&foto(c.imagen)}</div>
    }
    case 'VALORES':return <>{h}<PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-values mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{items.map((x,i)=><article className="mp-value" key={i}>{foto(x.imagen,i)}<div><span className="mp-value-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><h3>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo,ctx.edicionBasica)}</h3><p>{textoFormato(b,`contenido.items.${i}.texto`,x.texto,ctx.edicionBasica)}</p><Enlace url={x.enlace}>Más información</Enlace></div><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></article>)}</PistaColeccion></>
    case 'IMPACTO':return <div className={`mp-impact-panel mp-impact-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{h}{(c.texto||ctx.edicionBasica)&&<p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p>}<PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className="mp-grid mp-stats">{items.map((x,i)=><div key={i}><strong>{textoFormato(b,`contenido.items.${i}.valor`,x.valor,ctx.edicionBasica)}{x.unidad&&<small> {textoFormato(b,`contenido.items.${i}.unidad`,x.unidad,ctx.edicionBasica)}</small>}</strong><span>{textoFormato(b,`contenido.items.${i}.etiqueta`,x.etiqueta,ctx.edicionBasica)}</span><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></div>)}</PistaColeccion></div>
    case 'EQUIPO':return <>{h}<PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-team mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{items.map((x,i)=><article className="mp-person" key={i}><div className="mp-person-photo"><span aria-hidden="true">{initials(x.nombre)}</span>{foto(x.imagen,i)}</div><div className="mp-person-copy"><h3>{textoFormato(b,`contenido.items.${i}.nombre`,x.nombre,ctx.edicionBasica)}</h3>{(x.cargo||ctx.edicionBasica)&&<p className="mp-person-role">{textoFormato(b,`contenido.items.${i}.cargo`,x.cargo,ctx.edicionBasica)}</p>}{(x.texto||ctx.edicionBasica)&&<p>{textoFormato(b,`contenido.items.${i}.texto`,x.texto,ctx.edicionBasica)}</p>}</div><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></article>)}</PistaColeccion></>
    case 'PROYECTOS':case 'AREAS':return <>{h}<PistaColeccion diseno={disenoBloque(b,ctx.documento.plantilla.codigo)} estilo={b.estilo} className={`mp-grid mp-initiatives mp-layout-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}>{items.map((x,i)=><article className="mp-initiative" key={i}>{foto(x.imagen,i)}<div className="mp-initiative-copy"><span className="mp-initiative-rule" aria-hidden="true"/><h3>{textoFormato(b,`contenido.items.${i}.titulo`,x.titulo,ctx.edicionBasica)}</h3>{(x.texto||ctx.edicionBasica)&&<p>{textoFormato(b,`contenido.items.${i}.texto`,x.texto,ctx.edicionBasica)}</p>}<Enlace url={x.enlace}>{b.tipo==='PROYECTOS'?'Conocer proyecto':'Más información'}</Enlace></div><EditarTarjetaBasica ctx={ctx} bloque={b} indice={i}/></article>)}</PistaColeccion></>
    case 'ACTUALIDAD':return <Noticias b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Foto={Foto} Enlace={Enlace}/>
    case 'TESTIMONIOS':return <Testimonios b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Foto={Foto}/>
    case 'GALERIA':return <Galeria b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Foto={Foto}/>
    case 'IMAGEN':return <Imagen b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Foto={Foto}/>
    case 'IMAGEN_TEXTO':return <ImagenTexto b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Foto={Foto}/>
    case 'OPORTUNIDADES':return <OportunidadesBloque b={b} ctx={ctx} titulo={h}/>
    case 'FAQ':return <Preguntas b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)}/>
    case 'ENLACES':return <Enlaces b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)} Enlace={Enlace}/>
    case 'VIDEO':return <Video key={c.url} b={b} ctx={ctx} titulo={titulo} Enlace={Enlace}/>
    case 'CONTACTO':return <Contacto b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)}/>
    case 'REDES_SOCIALES':return <RedesSociales b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)}/>
    case 'UBICACION':return <Ubicacion b={b} ctx={ctx} titulo={textoFormato(b,'titulo',titulo,ctx.edicionBasica)}/>
    case 'TEXTO':return <TextoLibre b={b} ctx={ctx}/>
    case 'DONACIONES': {
      const accion=accionDonacion(c,ctx.documento.contacto,ctx.anclas.CONTACTO), href=accion?.href;
      const visible=donacionVisible(c,ctx.documento.contacto,ctx.anclas.CONTACTO);
      if(!visible&&ctx.modo!=='edicion')return null;
      return <div className={`mp-donation mp-donation-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><span className="mp-solidarity-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 21 3.8 12.7C-1 7.8 6.6 1.5 12 7c5.4-5.5 13 0.8 8.2 5.7Z"/></svg></span><div>{h}{(c.texto||ctx.edicionBasica)&&<p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p>}{c.modo_donacion==='app'&&<p>Para donar bienes, ingresá como voluntario en la aplicación Android y buscá esta organización en la sección Donar.</p>}{href&&(visible||ctx.modo==='edicion')&&<a className="mp-button" href={href} {...(href.startsWith('https:')||(href===DESTINO_APP_DONACION&&ctx.modo!=='publico')?{target:'_blank',rel:'noopener noreferrer'}:{})}>{textoFormato(b,'contenido.boton',c.boton||accion.label)}</a>}{ctx.modo==='edicion'&&!href&&c.modo_donacion!=='informativo'&&<p className="mp-composition-empty">Configurá un destino disponible: enlace externo, contacto público o donación de bienes desde la app.</p>}</div></div>
    }
    case 'CTA':return <div className={`mp-cta mp-cta-editorial mp-cta-${disenoBloque(b,ctx.documento.plantilla.codigo)}`}><div>{h}{(c.texto||ctx.edicionBasica)&&<p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p>}<Boton c={c} ctx={ctx} b={b}/>{ctx.modo==='edicion'&&(!c.boton||!ctx.anclas[destinos[c.destino]])&&<p>Configurá el texto del botón y agregá una sección visible de destino.</p>}</div></div>
    case 'SEPARADOR':return <Separador b={b}/>
    case 'ESPACIO':return <Espacio b={b}/>
    case 'COLUMNAS':return <Columnas b={b} ctx={ctx} Bloques={Bloques}/>
    default:return <>{h}<p>{textoFormato(b,'contenido.texto',c.texto,ctx.edicionBasica)}</p></>
  }
}
function tieneContenidoPublico(b,documento,datos){
 const c=documento.contacto;
 if(b.tipo==='DONACIONES')return donacionVisible(b.contenido,c,null);
 if(b.tipo==='REDES_SOCIALES')return ['instagram','facebook','linkedin'].some(id=>normalizarRed(id,c.redes_sociales?.[id]));
 if(b.tipo==='UBICACION')return Boolean(normalizarUbicacionInstitucional(datos.ubicacionInstitucional));
 if(b.tipo==='CONTACTO')return Boolean(normalizarWhatsApp(c.redes_sociales?.whatsapp)||c.email_contacto_publico?.trim()||c.telefono_contacto_publico?.trim()||c.horario_atencion?.texto?.trim()||https(c.sitio_web_url)||normalizarUbicacionInstitucional(datos.ubicacionInstitucional));
 return true;
}
function Bloques({bloques,ctx}){return bloques.filter(b=>ctx.modo==='edicion'||(b.visible&&tieneContenidoPublico(b,ctx.documento,ctx.datos))).map(b=><section id={`mp-${b.id}`} key={b.id} className={`mp-block mp-type-${b.tipo.toLowerCase()}${ctx.modo==='edicion'&&ctx.seleccion===b.id?' mp-selected':''}${!b.visible?' mp-hidden':''}`} data-error-bloque={ctx.modo==='edicion' && ctx.errorBloque===b.id ? true : undefined} data-espaciado-local={b.estilo.espaciado!==undefined?true:undefined} data-columnas={admiteColumnas(b,ctx.documento.plantilla.codigo)?(b.estilo.columnas??(b.tipo==='CONTACTO'?2:3)):undefined} style={variables({...ctx.documento.tema,...b.estilo})} onDragOver={ctx.modo==='edicion'&&ctx.onSoltar?e=>{e.preventDefault();e.stopPropagation()}:undefined} onDrop={ctx.modo==='edicion'&&ctx.onSoltar?e=>{e.preventDefault();e.stopPropagation();ctx.onSoltar(e,b.id)}:undefined} onClick={ctx.modo==='edicion'?e=>clickBloqueEdicion(e,b.id,ctx.onSeleccionar):undefined}>{ctx.modo==='edicion'&&<button type="button" className="mp-edit-label" draggable={!!ctx.onArrastrar} onDragStart={ctx.onArrastrar?e=>{e.stopPropagation();ctx.onArrastrar(e,b.id)}:undefined} onClick={e=>{e.stopPropagation();ctx.onSeleccionar?.(b.id)}}>{catalogo.bloques[b.tipo]?.nombre}{!b.visible?' · Oculto':''}</button>}{ctx.modo==='edicion'&&ctx.onAccion&&ctx.seleccion===b.id&&<div className="mp-edit-actions">{[['mover','↑','Subir bloque',-1],['mover','↓','Bajar bloque',1],['duplicar','＋','Duplicar bloque'],['visible','◉',b.visible?'Ocultar bloque':'Mostrar bloque'],['eliminar','×','Eliminar bloque']].map(([tipo,label,nombre,delta])=><button key={nombre} type="button" aria-label={nombre} title={nombre} onClick={e=>{e.stopPropagation();ctx.onAccion(tipo,b.id,delta)}}>{label}</button>)}</div>}<Contenido b={b} ctx={ctx}/>{ctx.edicionBasica&&Array.isArray(b.contenido.items)&&<button type="button" className="mp-basic-add-item" disabled={ctx.edicionBasica.ocupado||b.contenido.items.length>=30} onClick={e=>{e.stopPropagation();ctx.edicionBasica.agregarItem(b.id)}}>+ Agregar {({PROYECTOS:'proyecto',AREAS:'área',EQUIPO:'persona',ACTUALIDAD:'noticia',TESTIMONIOS:'testimonio',FAQ:'pregunta',IMPACTO:'indicador',ENLACES:'enlace',VALORES:'valor'})[b.tipo]||'elemento'}</button>}{ctx.modo==='edicion'&& !ctx.edicionBasica&&Array.isArray(b.contenido.items)&&!b.contenido.items.length&&<p className="mp-composition-empty">Agregá elementos desde las propiedades de esta sección.</p>}</section>)}
export default function RenderizadorModular({documento,modo='publico',datos={},resolverImagen,seleccion,onSeleccionar,onSoltar,onArrastrar,onAccion,onFoto,edicionBasica,errorBloque,ahora: instante}) {
  const ahora = usePublicClock(instante)
  if(documento?.formato!=='MODULAR'||documento.version_esquema!==2||!Object.hasOwn(catalogo.plantillas,documento.plantilla?.codigo))return null
  const anclas={};function recorrer(bs){for(const b of bs){if(!b.visible||!tieneContenidoPublico(b,documento,datos))continue;if(!anclas[b.tipo])anclas[b.tipo]=b.id;if(b.tipo==='COLUMNAS')b.contenido.columnas.forEach(recorrer)}}recorrer(documento.bloques)
  const logo=documento.imagenes.find(x=>x.tipo==='LOGO'&&x.visible)
  const portadaId=portadas(documento.bloques,true)[0]?.id
  const bloquesPorId = new Map()
  function indexar(bs) { for (const b of bs) { bloquesPorId.set(b.id, b); if (b.tipo === 'COLUMNAS') b.contenido.columnas.forEach(indexar) } }
  indexar(documento.bloques)
  const ctx={bloquesPorId,documento,modo,datos,resolverImagen,seleccion,onSeleccionar,onSoltar,onArrastrar,onAccion,onFoto,errorBloque,edicionBasica:modo==='edicion'?edicionBasica:undefined,anclas,ahora,logo,portadaId}
  return <div className="mp-root" data-modo={modo} data-plantilla={documento.plantilla.codigo} style={variables(documento.tema)}>{!portadaId&&(logo||documento.identidad.nombre_visible||datos.tiposActividad?.length)&&<header className="mp-header"><Foto id={logo?.id_recurso} ctx={ctx}/>{documento.identidad.nombre_visible&&<h1>{documento.identidad.nombre_visible}</h1>}{documento.identidad.descripcion_publica&&<p>{documento.identidad.descripcion_publica}</p>}<EtiquetasInstitucionales tipos={datos.tiposActividad}/></header>}{!documento.bloques.length&&modo==='edicion'?<div className="mp-empty">Agregá tu primer bloque para empezar.</div>:<Bloques bloques={documento.bloques} ctx={ctx}/>}<footer className="mp-footer"><div className="mp-footer-signature"><span className="mp-footer-mark"><BrandLogo size={30} decorative/></span><span className="mp-footer-wordmark"><span>Página creada con </span><strong>GeoVoluntario</strong></span></div></footer></div>
}

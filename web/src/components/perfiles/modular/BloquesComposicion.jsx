import { enlaceHttps as https, enlaceCorreo as mail, enlaceTelefono as phone, enlaceGmail } from './enlaces.js'
import { normalizarRed, normalizarWhatsApp } from './redesSociales.js'
import { disenoBloque } from './disenos.js'
import { textoFormato } from './textoFormato.jsx'
import { Component, lazy, Suspense, useState } from 'react'
import { normalizarUbicacionInstitucional } from './ubicacionInstitucional.js'

const Mapa = lazy(() => import('../../map/PublicLocationMap.jsx'))
const icons = {
  mail:'M3 5h18v14H3zM3 6l9 7 9-7', phone:'M7 3h4l2 5-3 2a13 13 0 0 0 4 4l2-3 5 2v4c0 3-4 4-8 2C7 16 3 11 3 7c0-3 1-4 4-4Z',
  clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-16v6l4 2', globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20',
  pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1h.01',
  facebook:'M14 21v-8h3l.5-4H14V7c0-1 1-2 3-2V2h-3c-4 0-5 2-5 5v2H6v4h3v8',
  linkedin:'M4 9h4v12H4zM6 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM12 21V9h4v2c1-2 5-3 5 2v8h-4v-7c0-2-1-2-2-1v8',
  whatsapp:'M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.8-5.1A8.5 8.5 0 1 1 20.5 11.5ZM8 7l2 3-1 1c.8 1.5 1.7 2.4 3 3l1-1 3 2c-.5 2-2 2-4 1-3-1.5-5-4-6-6-.5-1.5 0-2.5 2-3Z',
  external:'M13 4h7v7M20 4l-9 9M9 4H4v16h16v-5'
}
function Icon({name}) {return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>}
const texto = v => typeof v==='string' ? v.trim() : ''
function LinkValue({href,external,children}) {return href?<a href={href} {...(external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{children}</a>:<span>{children}</span>}
function Empty({ctx,children}) {return ctx.modo==='edicion'?<p className="mp-composition-empty">{children}</p>:null}
export function Contacto({b,ctx,titulo}) {
  const c=ctx.documento.contacto, whatsapp=normalizarWhatsApp(c.redes_sociales?.whatsapp)
  const loc=normalizarUbicacionInstitucional(ctx.datos.ubicacionInstitucional)
  const address=loc?[loc.direccion,loc.localidad,loc.provincia].filter(Boolean).join(', '):''
  const rows=[['mail','Correo electrónico',texto(c.email_contacto_publico),mail(c.email_contacto_publico)],['phone','Teléfono',texto(c.telefono_contacto_publico),phone(c.telefono_contacto_publico)],['whatsapp','WhatsApp',whatsapp?'Iniciar chat por WhatsApp':'',whatsapp,true],['clock','Horarios de atención',texto(c.horario_atencion?.texto),null],['globe','Sitio web',https(c.sitio_web_url),https(c.sitio_web_url),true],['pin','Ubicación',address,null]].filter(r=>r[2])
  if(!rows.length)return <Empty ctx={ctx}>Completá los medios de contacto públicos de la organización.</Empty>
  const layout=disenoBloque(b,ctx.documento.plantilla.codigo)
  return <div className={`mp-contact mp-contact-${layout}`}><div className="mp-contact-intro"><h2>{titulo}</h2>{layout==='panel'&&<p>Canales de comunicación institucional</p>}</div><div className="mp-contact-grid">{rows.map(([icon,label,value,href,external])=><div className="mp-contact-item" key={icon}><span className="mp-contact-icon"><Icon name={icon}/></span><div><h3>{label}</h3><LinkValue href={href} external={external}>{value}</LinkValue>{icon==='mail'&&href&&<a className="mp-mail-web" href={enlaceGmail(value)} target="_blank" rel="noopener noreferrer">Redactar en Gmail <span aria-hidden="true">↗</span></a>}</div></div>)}</div></div>
}
export function RedesSociales({b,ctx,titulo}) {
  const rows=[['instagram','Instagram'],['facebook','Facebook'],['linkedin','LinkedIn']].map(([id,label])=>[id,label,normalizarRed(id,ctx.documento.contacto.redes_sociales?.[id])]).filter(r=>r[2])
  const layout=disenoBloque(b,ctx.documento.plantilla.codigo)
  if(!rows.length)return <Empty ctx={ctx}>Agregá el enlace de Instagram, Facebook o LinkedIn en las propiedades de esta sección.</Empty>
  return <><h2>{titulo}</h2><div className={`mp-social-grid mp-social-${layout}`}>{rows.map(([id,label,url])=><a key={id} className="mp-social-link" href={url} target="_blank" rel="noopener noreferrer"><Icon name={id}/><span className="mp-social-name">{label}</span>{layout==='directorio'&&<small aria-hidden="true">{url}</small>}<span className="mp-social-external"><Icon name="external"/></span></a>)}</div></>
}
class MapBoundary extends Component {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<p role="status">No pudimos cargar el mapa. Recargá la página para reintentar.</p>:this.props.children}
}
export function Ubicacion({b,ctx,titulo}) {
  const [verMapa,setVerMapa]=useState(false)
  const loc=normalizarUbicacionInstitucional(ctx.datos.ubicacionInstitucional)
  if(!loc)return ctx.modo==='edicion'?<><h2>{titulo}</h2><p className="mp-composition-empty">Ubicación no disponible. Configurá la ubicación institucional pública en las propiedades.</p></>:null
  const label=[loc.direccion,loc.localidad,loc.provincia].filter(Boolean).join(', ')
  const point=loc.mapa_disponible?{tipo:'EXACTA',radio_km:null,latitud:loc.latitud,longitud:loc.longitud}:null
  const layout=disenoBloque(b,ctx.documento.plantilla.codigo)
  return <><h2>{titulo}</h2><div className={`mp-location-panel mp-location-layout-${layout}`}>{point&&(ctx.modo==='edicion'&&!verMapa?<div className="mp-map-placeholder"><Icon name="pin"/><span>Mapa institucional · vista de edición</span><button type="button" className="mp-button" onClick={e=>{e.stopPropagation();setVerMapa(true)}}>Ver mapa con pin</button></div>:<MapBoundary key={`${point.latitud}:${point.longitud}`}><Suspense fallback={<p role="status">Cargando mapa…</p>}><Mapa location={point} contexto="organizacion"/></Suspense></MapBoundary>)}<div className="mp-location-caption"><span className="mp-contact-icon"><Icon name="pin"/></span><div><strong>{loc.es_aproximada===false?'Ubicación institucional':'Ubicación de referencia'}</strong><p>{label}</p>{ctx.datos.demo&&<small>Ubicación ficticia de demostración</small>}</div></div></div></>
}
export function TextoLibre({b,ctx}) {return <div className="mp-free-text">{(texto(b.titulo)||ctx?.edicionBasica)&&<><span className="mp-editorial-rule" aria-hidden="true"/><h2>{textoFormato(b,'titulo',b.titulo,ctx?.edicionBasica)}</h2></>}{(b.contenido.texto||ctx?.edicionBasica)&&<p>{textoFormato(b,'contenido.texto',b.contenido.texto,ctx?.edicionBasica)}</p>}</div>}
export function Separador({b}) {const v=['continua','discontinua','decorativa'].includes(b.contenido.variante)?b.contenido.variante:'continua';return v==='decorativa'?<div className="mp-divider-decorative" role="separator"><span aria-hidden="true"/></div>:<hr className={`mp-divider mp-divider-${v}`}/>}
export function Espacio({b}) {const n=b.contenido.altura;return <div className="mp-spacer" aria-hidden="true" style={{height:Number.isInteger(n)&&n>=8&&n<=160?n:32}}/>}
export function Columnas({b,ctx,Bloques}) {const cols=b.contenido.columnas;return <div className="mp-columns-shell"><div className="mp-columns" style={{'--mp-n':cols.length}}>{cols.map((col,i)=><div className="mp-column" key={i}><Bloques bloques={col} ctx={ctx}/>{ctx.modo==='edicion'&&!col.length&&<p className="mp-composition-empty">Columna {i+1} vacía</p>}</div>)}</div></div>}

import { Fragment } from 'react'
import TextoBasico from './TextoBasico.jsx'
export const fuentes = ['DM Sans','Inter','Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','Lato','Montserrat','Poppins','Merriweather','Playfair Display','Roboto','system']
export function estiloTexto(f={}){const s={};if(fuentes.includes(f.fuente))s.fontFamily=f.fuente==='system'?'system-ui, sans-serif':`${f.fuente}, ${['Georgia','Times New Roman','Merriweather','Playfair Display'].includes(f.fuente)?'serif':'sans-serif'}`;if(Number.isInteger(f.tamano)&&f.tamano>=12&&f.tamano<=64)s.fontSize=f.tamano;if([400,500,600,700].includes(f.peso))s.fontWeight=f.peso;if(typeof f.cursiva==='boolean')s.fontStyle=f.cursiva?'italic':'normal';if(typeof f.subrayado==='boolean')s.textDecoration=f.subrayado?'underline':'none';if(/^#[0-9a-f]{6}$/i.test(f.color||''))s.color=f.color;if(['izquierda','centro','derecha','justificado'].includes(f.alineacion)){s.textAlign={izquierda:'left',centro:'center',derecha:'right',justificado:'justify'}[f.alineacion];s.display='block'}if([1,1.25,1.5,1.75,2].includes(f.interlineado)){s.lineHeight=f.interlineado;s.display='block'};if(Number.isInteger(f.letras)&&f.letras>=-1&&f.letras<=4)s.letterSpacing=f.letras;return s}
function formatoOriginal(b,ruta,valor){const f=b.estilo?.textos?.[ruta];if(!f||typeof valor!=='string')return valor;let pos=0;const partes=[];for(const r of f.fragmentos||[]){if(!Number.isInteger(r.inicio)||!Number.isInteger(r.fin)||r.inicio<pos||r.fin<=r.inicio||r.fin>valor.length)continue;partes.push(<Fragment key={`a${pos}`}>{valor.slice(pos,r.inicio)}</Fragment>,<span key={`b${r.inicio}`} style={estiloTexto(r.estilo)}>{valor.slice(r.inicio,r.fin)}</span>);pos=r.fin}partes.push(<Fragment key="fin">{valor.slice(pos)}</Fragment>);return <span style={estiloTexto(f.base)}>{partes}</span>}

// Optional interaction layer. Without it, return exactly the original content.
export function textoFormato(b, ruta, valor, edicion) {
  const contenido = formatoOriginal(b, ruta, valor)
  if (!edicion) return contenido
  return <TextoBasico bloque={b} ruta={ruta} valor={valor} edicion={edicion}>{contenido}</TextoBasico>
}

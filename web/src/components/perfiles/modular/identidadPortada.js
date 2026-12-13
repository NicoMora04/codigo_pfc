// The first visible cover is the main cover; hidden covers do not suppress identity.
export function portadas(bloques, soloVisibles=false) {
  return (bloques||[]).flatMap(b=>{
    if(soloVisibles&&!b.visible)return []
    if(b.tipo==='PORTADA')return [b]
    return b.tipo==='COLUMNAS'?b.contenido.columnas.flatMap(c=>portadas(c,soloVisibles)):[]
  })
}
export function portadaPrincipal(d){return portadas(d.bloques,true)[0]||portadas(d.bloques)[0]}
export function contenidoPortada(d,b){
  const principal=portadaPrincipal(d)?.id===b.id
  return {...b.contenido,titulo:b.contenido.titulo||(principal?d.identidad.nombre_visible:'')||'',subtitulo:b.contenido.subtitulo||(principal?d.identidad.descripcion_publica:'')||''}
}

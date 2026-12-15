// El logo es un rol explícito del inventario del borrador, no una foto inferida.
// Reemplazarlo no elimina el recurso anterior ni rompe referencias desde otros bloques.
export function asignarLogo(documento,id) {
  const recurso=id==null?null:documento.imagenes.find(i=>i.id_recurso===id)
  if(id!=null&&(!recurso||recurso.tipo==='VIDEO'))throw Error('La imagen no pertenece al borrador')
  for(const i of documento.imagenes)if(i.tipo==='LOGO'&&i!==recurso)i.tipo='GALERIA'
  if(recurso){recurso.tipo='LOGO';recurso.visible=true}
  return documento
}

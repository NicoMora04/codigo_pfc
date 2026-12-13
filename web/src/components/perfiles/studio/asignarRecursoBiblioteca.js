import { asignarLogo } from './logoInstitucional.js'

// Los roles del inventario no sustituyen las referencias de los bloques.
// Solo una acción explícita incorpora un recurso a una sección visible.
export function bloquesVisibles(bloques) {
  return bloques.flatMap(b => !b.visible ? [] : b.tipo === 'COLUMNAS'
    ? b.contenido.columnas.flatMap(bloquesVisibles) : [b])
}
export function usosBiblioteca(d, id) {
  const recurso = d.imagenes.find(i => i.id_recurso === id)
  const bs = bloquesVisibles(d.bloques)
  return {
    logo: recurso?.tipo === 'LOGO' && recurso.visible === true,
    portada: bs.find(b => b.tipo === 'PORTADA')?.contenido.imagen === id && recurso?.visible === true,
    galerias: bs.filter(b => b.tipo === 'GALERIA' && b.contenido.imagenes.includes(id)).length
  }
}
function cantidad(bs) {
  return bs.reduce((n,b) => n + 1 + (b.tipo === 'COLUMNAS' ? b.contenido.columnas.reduce((s,c) => s+cantidad(c),0) : 0),0)
}
export function asignarRecursoBiblioteca(d, id, destino, nuevoBloque, galeriaPreferida) {
  const recurso = d.imagenes.find(i => i.id_recurso === id)
  if (!recurso) throw Error('La imagen no pertenece al borrador')
  if (destino === 'LOGO') return asignarLogo(d,id)
  if (!['PORTADA','GALERIA'].includes(destino)) throw Error('Destino de imagen inválido')
  const bs = bloquesVisibles(d.bloques)
  const candidatos = bs.filter(b => b.tipo === destino)
  let b = destino === 'GALERIA' ? candidatos.find(b => b.id === galeriaPreferida) || candidatos[0] : candidatos[0]
  if (destino === 'GALERIA' && b && !b.contenido.imagenes.includes(id) && b.contenido.imagenes.length >= 32)
    throw Error('La galería alcanzó 32 imágenes. Elegí otra galería o quitá una foto.')
  if (!b) {
    if (cantidad(d.bloques) >= 100) throw Error('Máximo de 100 bloques')
    b = nuevoBloque(destino, d.bloques.length)
    if (destino === 'PORTADA') {
      d.bloques.unshift(b)
      d.bloques.forEach((x,i) => x.orden=i)
    } else d.bloques.push(b)
  }
  if (destino === 'PORTADA') {
    // Una imagen puede ser logo y portada a la vez; no romper el logo al reutilizarla.
    for (const i of d.imagenes) if (i.tipo === 'PORTADA' && i !== recurso) i.tipo = 'GALERIA'
    if (recurso.tipo !== 'LOGO') recurso.tipo = 'PORTADA'
    b.contenido.imagen = id
  } else if (!b.contenido.imagenes.includes(id)) b.contenido.imagenes.push(id)
  recurso.visible = true
  return d
}

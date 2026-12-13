// D.1: read-only navigation model. Does not mutate the versioned document.
export function gruposBiblioteca(catalogo, consulta = '') {
  const normalizar = v => v.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es').trim()
  const q = normalizar(consulta)
  const grupos = new Map()
  for (const [tipo, def] of Object.entries(catalogo.bloques)) {
    if (q && !normalizar(`${def.nombre} ${def.categoria} ${tipo}`).includes(q)) continue
    if (!grupos.has(def.categoria)) grupos.set(def.categoria, [])
    grupos.get(def.categoria).push({ tipo, nombre: def.nombre })
  }
  return [...grupos].map(([categoria, bloques]) => ({ categoria, bloques }))
}

export function estructuraDocumento(bloques, nivel = 0, columna = null) {
  return bloques.flatMap(b => [
    { bloque: b, nivel, columna },
    ...(b.tipo === 'COLUMNAS' ? b.contenido.columnas.flatMap((hijos, i) => estructuraDocumento(hijos, nivel + 1, i + 1)) : []),
  ])
}

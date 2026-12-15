export const gruposUnificacion = {
  tipografia: ['tipografia', 'tamano_titulo', 'alineacion'],
  colores: ['color_primario', 'color_secundario', 'color_acento', 'color_fondo', 'color_texto'],
  apariencia: ['radio', 'opacidad'],
  espaciado: ['espaciado', 'ancho'],
}

export function unificarSeccion(bloque, grupos) {
  for (const grupo of grupos) {
    for (const clave of gruposUnificacion[grupo] || []) delete bloque.estilo[clave]
    // Text colors and typographic properties have independent scopes.
    if (['tipografia', 'colores'].includes(grupo) && bloque.estilo.textos) {
      const limpiar = estilo => {
        if (!estilo) return
        for (const k of Object.keys(estilo)) {
          if (grupo === 'colores' ? k === 'color' : k !== 'color') delete estilo[k]
        }
      }
      for (const [ruta, f] of Object.entries(bloque.estilo.textos)) {
        limpiar(f.base)
        if (f.base && !Object.keys(f.base).length) delete f.base
        if (f.fragmentos) {
          f.fragmentos.forEach(r => limpiar(r.estilo))
          f.fragmentos = f.fragmentos.filter(r => Object.keys(r.estilo).length)
          if (!f.fragmentos.length) delete f.fragmentos
        }
        if (!Object.keys(f).length) delete bloque.estilo.textos[ruta]
      }
      if (!Object.keys(bloque.estilo.textos).length) delete bloque.estilo.textos
    }
  }
}

export function unificarPagina(documento, grupos) {
  function recorrer(bs) {
    for (const b of bs) {
      unificarSeccion(b, grupos)
      if (b.tipo === 'COLUMNAS') b.contenido.columnas.forEach(recorrer)
    }
  }
  recorrer(documento.bloques)
}

// M01: compensar únicamente el margen del carrusel, no el de la pantalla.
export function horizontalEdgeStyles(inset = 0) {
  if (!Number.isFinite(inset) || inset <= 0) {
    return { viewport: null, content: null };
  }

  return {
    viewport: {
      alignSelf: 'stretch',
      marginHorizontal: -inset,
    },
    content: {
      paddingLeft: inset,
      paddingRight: inset,
    },
  };
}

// Las coordenadas de los hijos incluyen el nuevo padding inicial.
export function horizontalRevealOffset(x, inset, breathingRoom = 0) {
  return Math.max(0, x - inset - breathingRoom);
}

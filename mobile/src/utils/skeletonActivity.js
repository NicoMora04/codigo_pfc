/** Determina si un skeleton puede ejecutar su animación de pulso. */
export function shouldAnimateSkeleton(active, visible, reduceMotion) {
  return Boolean(active && visible && !reduceMotion);
}

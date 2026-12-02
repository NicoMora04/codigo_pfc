/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Exportaciones centralizadas.
 */

import {
  colors,
  gradients,
  semanticColors,
} from './colors';

import {
  fontFamily,
  fontSize,
  typography,
} from './typography';

import {
  spacing,
  dimensions,
} from './spacing';

import {
  radius,
  componentRadius,
} from './radius';

import {
  shadows,
} from './shadows';

import {
  animationDuration,
  animationEasing,
  animationSpring,
  animationScale,
  animationOffset,
  animationStagger,
  resolveDuration,
} from './animations';

// =======================================================
// EXPORTACIONES INDIVIDUALES
// =======================================================

export {

  colors,
  gradients,
  semanticColors,

  fontFamily,
  fontSize,
  typography,

  spacing,
  dimensions,

  radius,
  componentRadius,

  shadows,

  animationDuration,
  animationEasing,
  animationSpring,
  animationScale,
  animationOffset,
  animationStagger,
  resolveDuration,

};

// =======================================================
// OBJETO GLOBAL DEL SISTEMA DE DISEÑO
// =======================================================

export const theme = {

  colors,

  gradients,

  semanticColors,

  fontFamily,

  fontSize,

  typography,

  spacing,

  dimensions,

  radius,

  componentRadius,

  shadows,

  motion: {

    duration: animationDuration,

    easing: animationEasing,

    spring: animationSpring,

    scale: animationScale,

    offset: animationOffset,

    stagger: animationStagger,

    resolveDuration,

  },

};
export {

  categoryVisuals,

  defaultCategoryVisual,

  normalizeCategoryName,

  getCategoryVisual,

} from './categoryVisuals';

export default theme;
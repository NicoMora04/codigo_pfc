/**
 * Sistema de diseño — Voluntariado Geolocalizado
 *
 * Representación visual de los tipos de actividad.
 *
 * Esta configuración no reemplaza el catálogo del backend.
 * Únicamente determina iconos, colores y recursos gráficos.
 */

// Paleta y nombres tomados de mobile/src/theme/categoryVisuals.js.
const colors = { primarySoft: '#E6F2EF', primary: '#1F6F5C' };

// =======================================================
// REPRESENTACIÓN GENÉRICA
// =======================================================

export const defaultCategoryVisual = {

  icon: 'grid-outline',

  backgroundColor: colors.primarySoft,

  iconColor: colors.primary,

  imageKey: 'general',

};

// =======================================================
// CONFIGURACIÓN DE CATEGORÍAS
// =======================================================

export const categoryVisuals = {

  'asistencia social': {

    icon: 'people-outline',

    backgroundColor: '#EDE9FE',

    iconColor: '#6D28D9',

    imageKey: 'asistencia_social',

  },

  'educacion': {

    icon: 'book-outline',

    backgroundColor: '#DBEAFE',

    iconColor: '#2563A6',

    imageKey: 'educacion',

  },

  'salud': {

    icon: 'medkit-outline',

    backgroundColor: '#FEE2E2',

    iconColor: '#C62828',

    imageKey: 'salud',

  },

  'medio ambiente': {

    icon: 'leaf-outline',

    backgroundColor: '#DCFCE7',

    iconColor: '#15803D',

    imageKey: 'ambiente',

  },

  'animales': {

    icon: 'paw-outline',

    backgroundColor: '#FFF6E5',

    iconColor: '#B45309',

    imageKey: 'animales',

  },

  'eventos solidarios': {

    icon: 'calendar-outline',

    backgroundColor: '#FCE7F3',

    iconColor: '#BE185D',

    imageKey: 'eventos_solidarios',

  },

  'alimentos y donaciones': {

  icon: 'basket-outline',

  backgroundColor: '#FFEDD5',

  iconColor: '#C2410C',

  imageKey: 'alimento_donaciones',

},

};

// =======================================================
// NORMALIZACIÓN DE NOMBRES
// =======================================================

export function normalizeCategoryName(value) {

  return String(value ?? '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .trim()

    .toLowerCase()

    .replace(/\s+/g, ' ');

}

// =======================================================
// RESOLUCIÓN DE LA CONFIGURACIÓN VISUAL
// =======================================================

export function getCategoryVisual(categoryName) {

  const normalizedName =
    normalizeCategoryName(categoryName);

  return Object.prototype.hasOwnProperty.call(
    categoryVisuals,
    normalizedName
  )

    ? categoryVisuals[normalizedName]

    : defaultCategoryVisual;

}
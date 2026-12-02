/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Configuración tipográfica.
 */

// =======================================================
// FAMILIAS TIPOGRÁFICAS
// =======================================================

export const fontFamily = {

  regular: 'Inter_400Regular',

  medium: 'Inter_500Medium',

  semibold: 'Inter_600SemiBold',

  bold: 'Inter_700Bold',

};

// =======================================================
// TAMAÑOS
// =======================================================

export const fontSize = {

  xxs: 10,
  xs: 12,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 32,

};

// =======================================================
// VARIANTES TIPOGRÁFICAS
// =======================================================

export const typography = {

  display: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    lineHeight: 40,
    letterSpacing: -0.8,
  },

  screenTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    lineHeight: 35,
    letterSpacing: -0.5,
  },

  sectionTitle: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.xl,
    lineHeight: 28,
    letterSpacing: -0.3,
  },

  subtitle: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.lg,
    lineHeight: 24,
  },

  cardTitle: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.md,
    lineHeight: 22,
  },

  body: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.base,
    lineHeight: 22,
  },

  bodyMedium: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.base,
    lineHeight: 22,
  },

  secondary: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.sm,
    lineHeight: 19,
  },

  caption: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },

  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },

  button: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.base,
    lineHeight: 21,
  },

  buttonSmall: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },

  navigation: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xs,
    lineHeight: 16,
  },

  navigationActive: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.xs,
    lineHeight: 16,
  },

  badge: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.xs,
    lineHeight: 16,
  },

  metric: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    lineHeight: 35,
  },

};

/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Radios de borde.
 */

export const radius = {

  none: 0,

  xs: 4,

  sm: 8,

  md: 12,

  button: 14,

  lg: 16,

  xl: 20,

  '2xl': 24,

  sheet: 28,

  '3xl': 32,

  full: 999,

};

// =======================================================
// RADIOS POR TIPO DE COMPONENTE
// =======================================================

export const componentRadius = {

  button: radius.button,

  input: radius.md,

  card: radius.lg,

  compactCard: radius.md,

  featuredCard: radius.xl,

  banner: radius['2xl'],

  bottomSheet: radius.sheet,

  badge: radius.full,

  chip: radius.full,

  avatar: radius.full,

  searchBar: radius.lg,

};
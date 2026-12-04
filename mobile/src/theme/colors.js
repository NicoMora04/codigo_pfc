/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Paleta cromática centralizada.
 */

export const colors = {

  // =====================================================
  // IDENTIDAD VISUAL
  // =====================================================

  primary: '#1F6F5C',
  primaryDark: '#164C40',
  primaryLight: '#369B7C',
  primarySoft: '#E6F2EF',

  accent: '#F4B942',
  accentSoft: '#FFF6E5',

  // =====================================================
  // SUPERFICIES
  // =====================================================

  white: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSecondary: '#EEF2F0',

  border: '#DDE5E1',
  divider: '#E5EAE7',

  // =====================================================
  // TEXTOS
  // =====================================================

  text: '#1F2937',
  textStrong: '#111827',
  textSecondary: '#64748B',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  // =====================================================
  // ESTADOS SEMÁNTICOS
  // =====================================================

  success: '#15803D',
  successSoft: '#DCFCE7',

  warning: '#B45309',
  warningSoft: '#FEF3C7',

  error: '#C62828',
  errorSoft: '#FEE2E2',

  info: '#2563A6',
  infoSoft: '#DBEAFE',

  neutral: '#475569',
  neutralSoft: '#F1F5F9',

  // =====================================================
  // ESTADOS INTERACTIVOS
  // =====================================================

  disabled: '#D1D5DB',
  disabledText: '#64748B',
  pressed: '#164C40',

  // =====================================================
  // ELEMENTOS SUPERPUESTOS
  // =====================================================

  overlay: 'rgba(17, 24, 39, 0.48)',
  overlayLight: 'rgba(17, 24, 39, 0.20)',

  shadow: '#164C40',

  transparent: 'transparent',

  // =====================================================
  // SKELETON LOADERS
  // =====================================================

  skeleton: '#E2E8E5',
  skeletonHighlight: '#F1F5F3',

  // =====================================================
  // MAPAS
  // =====================================================

  mapOpportunity: '#1F6F5C',
  mapApproximate: '#D97706',
  mapUser: '#2563EB',
  mapRoute: '#3388FF',

};

// =======================================================
// DEGRADADOS
// =======================================================

export const gradients = {

  primary: [
    '#164C40',
    '#1F6F5C',
  ],
  profileHeader: [
  colors.primaryDark,
  colors.primary,
],

profileCover: [
  colors.primary,
  colors.primaryLight,
],

  community: [
    '#164C40',
    '#258568',
  ],

  soft: [
    '#E6F2EF',
    '#F6F8F7',
  ],

  warm: [
    '#FFF6E5',
    '#FFFFFF',
  ],

};

// =======================================================
// VARIANTES SEMÁNTICAS
// =======================================================

export const semanticColors = {

  success: {
    foreground: colors.success,
    background: colors.successSoft,
  },

  warning: {
    foreground: colors.warning,
    background: colors.warningSoft,
  },

  error: {
    foreground: colors.error,
    background: colors.errorSoft,
  },

  info: {
    foreground: colors.info,
    background: colors.infoSoft,
  },

  neutral: {
    foreground: colors.neutral,
    background: colors.neutralSoft,
  },

  primary: {
    foreground: colors.primary,
    background: colors.primarySoft,
  },

};
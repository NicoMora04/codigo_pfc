/**
 * Sistema de diseño — Voluntariado Geolocalizado
 * Niveles de elevación.
 */

import { colors } from './colors';

export const shadows = {

  none: {
    elevation: 0,
    shadowOpacity: 0,
  },

  subtle: {
    elevation: 1,

    shadowColor: colors.shadow,

    shadowOffset: {
      width: 0,
      height: 1,
    },

    shadowOpacity: 0.06,
    shadowRadius: 3,
  },

  card: {
    elevation: 2,

    shadowColor: colors.shadow,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  medium: {
    elevation: 4,

    shadowColor: colors.shadow,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.12,
    shadowRadius: 8,
  },

  floating: {
    elevation: 8,

    shadowColor: colors.shadow,

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.18,
    shadowRadius: 12,
  },

  modal: {
    elevation: 16,

    shadowColor: '#000000',

    shadowOffset: {
      width: 0,
      height: 8,
    },

    shadowOpacity: 0.20,
    shadowRadius: 20,
  },

  bottomNavigation: {
    elevation: 12,

    shadowColor: '#000000',

    shadowOffset: {
      width: 0,
      height: -3,
    },

    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

};
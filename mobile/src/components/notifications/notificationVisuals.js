import { colors } from '../../theme';


// ======================================================
// CONFIGURACIÓN VISUAL DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const NOTIFICATION_VISUALS = Object.freeze({

  NUEVA_OPORTUNIDAD: {

    icon: 'heart-outline',

    color: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  INSCRIPCION_ACEPTADA: {

    icon: 'checkmark-circle-outline',

    color: colors.primaryDark,

    backgroundColor: colors.primarySoft,

  },


  DONACION_COORDINADA: {

    icon: 'checkmark-circle-outline',

    color: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  DONACION_COORDINACION_ACTUALIZADA: {
    icon: 'calendar-outline',
    color: colors.info,
    backgroundColor: colors.infoSoft,
  },

  DONACION_RECHAZADA: {
    icon: 'close-circle-outline',
    color: colors.error,
    backgroundColor: colors.surfaceSecondary,
  },

  DONACION_RECIBIDA: {
    icon: 'checkmark-done-outline',
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
  },

  NUEVA_DONACION_ORGANIZACION: {

    icon: 'gift-outline',

    color: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  INSCRIPCION_CANCELADA_ORGANIZACION: {

    icon: 'close-circle-outline',

    color: colors.error,

    backgroundColor: colors.surfaceSecondary,

  },
  OPORTUNIDAD_CERRADA_AUTOMATICAMENTE: {

  icon: 'lock-closed-outline',

  color: colors.primaryDark,

  backgroundColor: colors.primarySoft,

},

  OPORTUNIDAD_FINALIZADA_AUTOMATICAMENTE: {

    icon: 'checkmark-done-outline',

    color: colors.primaryDark,

    backgroundColor: colors.primarySoft,

  },

INSCRIPCION_RECHAZADA: {

  icon: 'close-circle-outline',

  color: colors.error,

  backgroundColor: colors.surfaceSecondary,

},


  OPORTUNIDAD_CANCELADA: {

    icon: 'alert-circle-outline',

    color: colors.error,

    backgroundColor: colors.surfaceSecondary,

  },

});


// ======================================================
// CONFIGURACIÓN PREDETERMINADA
// ======================================================

const DEFAULT_NOTIFICATION_VISUAL = Object.freeze({

  icon: 'notifications-outline',

  color: colors.textSecondary,

  backgroundColor: colors.surfaceSecondary,

});


// ======================================================
// OBTENER CONFIGURACIÓN VISUAL
// ======================================================

export const getNotificationVisual = tipo => {

  const tipoNormalizado =

    typeof tipo === 'string'

      ? tipo.trim().toUpperCase()

      : '';


  return (

    NOTIFICATION_VISUALS[tipoNormalizado] ||

    DEFAULT_NOTIFICATION_VISUAL

  );

};
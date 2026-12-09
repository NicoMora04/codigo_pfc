import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN VISUAL DE ESTADOS
// ======================================================

const estadosInscripcion = {

  PENDIENTE: {
    label: 'Solicitud pendiente',
    icon: 'time-outline',
    color: colors.warning,
    backgroundColor: colors.warningSoft,
  },

  ACEPTADA: {
    label: 'Inscripción aceptada',
    icon: 'checkmark-circle-outline',
    color: colors.success,
    backgroundColor: colors.successSoft,
  },

  RECHAZADA: {
    label: 'Inscripción rechazada',
    icon: 'close-circle-outline',
    color: colors.error,
    backgroundColor: colors.errorSoft,
  },

  CANCELADA: {
    label: 'Inscripción cancelada',
    icon: 'ban-outline',
    color: colors.textSecondary,
    backgroundColor: colors.surfaceSecondary,
  },

  COMPLETADA: {
    label: 'Actividad completada',
    icon: 'ribbon-outline',
    color: colors.success,
    backgroundColor: colors.successSoft,
  },

  AUSENTE: {
    label: 'Ausente',
    icon: 'alert-circle-outline',
    color: colors.error,
    backgroundColor: colors.errorSoft,
  },

ACTIVIDAD_CANCELADA: {
  label: 'Actividad cancelada',
  icon: 'alert-circle-outline',
  color: colors.error,
  backgroundColor: colors.errorSoft,
},
ACTIVIDAD_FINALIZADA: {

  label: 'Actividad finalizada',

  icon: 'calendar-outline',

  color: colors.textSecondary,

  backgroundColor: colors.surfaceSecondary,

},

};

// ======================================================
// ETIQUETAS PARA TARJETAS COMPACTAS
// ======================================================

const etiquetasCompactas = Object.freeze({

  PENDIENTE: 'Pendiente',

  ACEPTADA: 'Aceptada',

  RECHAZADA: 'Rechazada',

  CANCELADA: 'Inscripción Cancelada',

  COMPLETADA: 'Completada',

  AUSENTE: 'Ausente',

  ACTIVIDAD_CANCELADA: 'Actividad cancelada',

  ACTIVIDAD_FINALIZADA: 'Actividad finalizada',

});


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function EnrollmentStatusBadge({

  estado,

  compacto = false,

  style,

}) {

  if (!estado) {
    return null;
  }

  const estadoNormalizado =

  typeof estado === 'string'

    ? estado.trim().toUpperCase()

    : '';


if (!estadoNormalizado) {

  return null;

}


const visual =

  estadosInscripcion[estadoNormalizado] || {

    label: 'Inscripto',

    icon: 'information-circle-outline',

    color: colors.textSecondary,

    backgroundColor: colors.surfaceSecondary,

  };


const etiqueta =

  compacto

    ? etiquetasCompactas[estadoNormalizado] ||
      visual.label

    : visual.label;

  return (

    <View

      accessible

      accessibilityLabel={visual.label}

      style={[

        styles.container,
        compacto && styles.containerCompacto,

        {

          backgroundColor:
            visual.backgroundColor,

        },

        style,

      ]}

    >

      <AppIcon

        name={visual.icon}

        size={compacto ? 16 : 18}

        color={visual.color}

      />

      <AppText

        variant="label"

        color={visual.color}

        align="center"

        style={styles.label}

      >

        {etiqueta}

      </AppText>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    borderRadius: radius.sm,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xs,

  },
  containerCompacto: {

  minHeight: 34,

  paddingHorizontal: spacing.xs,

  paddingVertical: spacing.xxs,

},

  label: {

    flexShrink: 1,

    fontSize: 12,

    lineHeight: 17,

  },

});
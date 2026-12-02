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

};


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function EnrollmentStatusBadge({

  estado,

  style,

}) {

  if (!estado) {
    return null;
  }

  const visual =

    estadosInscripcion[
      String(estado).toUpperCase()
    ] || {

      label: 'Inscripto',

      icon: 'information-circle-outline',

      color: colors.textSecondary,

      backgroundColor: colors.surfaceSecondary,

    };


  return (

    <View

      accessible

      accessibilityLabel={visual.label}

      style={[

        styles.container,

        {

          backgroundColor:
            visual.backgroundColor,

        },

        style,

      ]}

    >

      <AppIcon

        name={visual.icon}

        size={18}

        color={visual.color}

      />

      <AppText

        variant="label"

        color={visual.color}

        align="center"

        style={styles.label}

      >

        {visual.label}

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

  label: {

    flexShrink: 1,

    fontSize: 12,

    lineHeight: 17,

  },

});
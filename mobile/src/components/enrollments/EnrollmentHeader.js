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
// ENCABEZADO DE MIS INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDADES 1.12 Y 1.14
// ======================================================

export default function EnrollmentHeader({
  style,
}) {

  return (

    <View style={[styles.container, style]}>

      {/* IDENTIFICADOR DE SECCIÓN */}

      <View style={styles.eyebrow}>

        <View style={styles.iconContainer}>

         <View style={styles.iconContainer}>

  <AppIcon
    name="heart-outline"
    size={18}
    color={colors.primary}
  />

</View>
        </View>

        <AppText
          variant="label"
          color={colors.primary}
          style={styles.eyebrowText}
        >

          TU PARTICIPACIÓN

        </AppText>

      </View>


      {/* TÍTULO PRINCIPAL */}

      <AppText
        variant="screenTitle"
        color={colors.primaryDark}
        accessibilityRole="header"
        style={styles.title}
      >

        Mis inscripciones

      </AppText>


      {/* DESCRIPCIÓN */}

      <AppText
        variant="body"
        color={colors.textSecondary}
        style={styles.description}
      >

        Consultá y gestioná tus actividades.

      </AppText>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    paddingTop: spacing.xs,

  },

  eyebrow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    marginBottom: spacing.xs,

  },

  iconContainer: {

    width: 30,

    height: 30,

    borderRadius: radius.sm,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

 eyebrowText: {
  letterSpacing: 0.8,
  flexShrink: 1,
},
iconContainer: {
  width: 30,
  height: 30,
  borderRadius: radius.sm,
  backgroundColor: colors.primarySoft,
  alignItems: 'center',
  justifyContent: 'center',
},

  title: {

    marginBottom: spacing.xxs,

  },

  description: {

    lineHeight: 22,

  },

});
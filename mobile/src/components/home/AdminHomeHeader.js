import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// BARRA SUPERIOR FIJA - ADMINISTRACIÓN
// MEJORAS UI/UX - ACTIVIDAD 4.1
// ======================================================

export default function AdminHomeHeader({

  onLogout,

}) {

  return (

    <View style={styles.container}>

      {/* IDENTIDAD ADMINISTRATIVA */}

      <View style={styles.identity}>

        <AppIcon

          name="shield-checkmark-outline"

          size={21}

          color={colors.primary}

        />

        <AppText

          variant="label"

          color={colors.primary}

          style={styles.eyebrow}

        >

          ADMINISTRACIÓN

        </AppText>

      </View>


      {/* CERRAR SESIÓN */}

      <AnimatedPressable

        onPress={onLogout}

        accessibilityRole="button"

        accessibilityLabel="Cerrar sesión"

        scaleTo={0.94}

        style={styles.logoutButton}

      >

        <AppIcon

          name="log-out-outline"

          size={24}

          color={colors.primaryDark}

        />

      </AnimatedPressable>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    backgroundColor: colors.background,

    minHeight: 44,

  },

  identity: {

    flex: 1,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  eyebrow: {

    fontSize: 12,

    fontWeight: '600',

    letterSpacing: 1.1,

  },

  logoutButton: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

});
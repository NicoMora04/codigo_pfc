import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import {
  colors,
  spacing,
  radius,
  shadows,
  animationScale,
} from '../../theme';


// ======================================================
// ACCESO DIRECTO A MIS DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

export default function MyDonationsShortcut({
  onPress,
  style,
}) {

  const disponible =
    typeof onPress === 'function';

  return (

    <AnimatedEntrance
      index={1}
      duration={300}
      offset={10}
      style={[
        styles.wrapper,
        style,
      ]}
    >

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Mis donaciones"
        accessibilityHint="Consultá el estado de tus ofrecimientos"
        accessibilityState={{
          disabled: !disponible,
        }}
        disabled={!disponible}
        onPress={onPress}
        scaleTo={animationScale.cardPressed}
        style={[
          styles.container,

          !disponible &&
            styles.disabled,
        ]}
      >

        {/* ICONO PRINCIPAL */}

        <View style={styles.iconContainer}>

          <AppIcon
            name="cube-outline"
            size={28}
            color={colors.primary}
          />

          <View style={styles.iconBadge}>

            <AppIcon
              name="checkmark"
              size={11}
              color={colors.primaryDark}
            />

          </View>

        </View>


        {/* INFORMACIÓN */}

        <View style={styles.content}>

          <AppText
            variant="cardTitle"
            color={colors.primaryDark}
          >
            Mis donaciones
          </AppText>

          <AppText
            variant="secondary"
            color={colors.textSecondary}
          >
            Consultá el estado de tus ofrecimientos.
          </AppText>

        </View>


        {/* INDICADOR DE NAVEGACIÓN */}

        <View style={styles.arrowContainer}>

          <AppIcon
            name="chevron-forward"
            size={20}
            color={colors.primary}
          />

        </View>

      </AnimatedPressable>

    </AnimatedEntrance>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  wrapper: {
    width: '100%',
    alignSelf: 'stretch',
  },

  container: {
    alignSelf: 'stretch',
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: colors.surface,

    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,

    padding: spacing.md,
    gap: spacing.sm,

    ...shadows.card,
  },


  // ====================================================
  // ICONO PRINCIPAL
  // ====================================================

  iconContainer: {
    width: 54,
    height: 54,

    flexShrink: 0,

    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,

    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },

  iconBadge: {
    position: 'absolute',

    bottom: -3,
    right: -3,

    width: 20,
    height: 20,

    borderRadius: radius.full,
    backgroundColor: colors.accent,

    borderWidth: 2,
    borderColor: colors.white,

    justifyContent: 'center',
    alignItems: 'center',
  },


  // ====================================================
  // CONTENIDO
  // ====================================================

  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },


  // ====================================================
  // INDICADOR DE NAVEGACIÓN
  // ====================================================

  arrowContainer: {
    width: 30,
    height: 30,

    flexShrink: 0,

    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,

    justifyContent: 'center',
    alignItems: 'center',
  },

  disabled: {
    opacity: 0.5,
  },

});
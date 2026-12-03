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

import {
  colors,
  spacing,
  radius,
  dimensions,
  animationScale,
} from '../../theme';


// ======================================================
// ENCABEZADO REUTILIZABLE DE PANTALLAS DE DETALLE
// ======================================================

export default function DetailHeader({

  title = 'Detalle',

  subtitle,

  onBack,

  backLabel = 'Volver',

  style,
    subtitleNumberOfLines,

}) {

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* BOTÓN DE REGRESO */}

      {typeof onBack === 'function' && (

        <AnimatedPressable

          style={styles.backButton}

          scaleTo={animationScale.iconPressed}

          onPress={onBack}

          accessibilityRole="button"

          accessibilityLabel={backLabel}

        >

          <AppIcon

            name="arrow-back-outline"

            size={24}

            color={colors.primaryDark}

          />

        </AnimatedPressable>

      )}


      {/* INFORMACIÓN DEL ENCABEZADO */}

      <View style={styles.content}>

        <AppText

          variant="subtitle"

          color={colors.textStrong}

          accessibilityRole="header"

        >

          {title}

        </AppText>


        {!!subtitle && (

          <AppText

  variant="secondary"

  color={colors.textSecondary}

  numberOfLines={subtitleNumberOfLines}

  ellipsizeMode="tail"

>

  {subtitle}

</AppText>

        )}

      </View>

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

    gap: spacing.sm,

    paddingVertical: spacing.sm,

    marginBottom: spacing.md,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  backButton: {

    width: dimensions.minTouchTarget,

    height: dimensions.minTouchTarget,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  content: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

});
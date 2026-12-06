import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText
  from '../ui/AppText';

import AppIcon
  from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// TARJETA REUTILIZABLE DE SELECCIÓN DE ROL
// MEJORAS UI/UX - ACTIVIDAD 5.2
// ======================================================

export default function RoleOptionCard({

  title,

  description,

  icon,

  onPress,

  disabled = false,

  style,

}) {

  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={disabled}

      accessibilityRole="button"

      accessibilityLabel={title}

      accessibilityHint={description}

      accessibilityState={{
        disabled,
      }}

      style={({ pressed }) => [

        styles.card,

        pressed && styles.pressed,

        disabled && styles.disabled,

        style,

      ]}

    >

      {/* ICONO */}

      <View style={styles.iconContainer}>

        <AppIcon

          name={icon}

          size={29}

          color={colors.primaryDark}

        />

      </View>


      {/* INFORMACIÓN */}

      <View style={styles.content}>

        <AppText

          variant="cardTitle"

          color={colors.primaryDark}

        >

          {title}

        </AppText>


        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.description}

        >

          {description}

        </AppText>

      </View>


      {/* INDICADOR DE NAVEGACIÓN */}

      <AppIcon

        name="chevron-forward-outline"

        size={21}

        color={colors.primary}

      />

    </AnimatedPressable>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  card: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    padding: spacing.md,

    gap: spacing.sm,

    minHeight: 108,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

  },


  iconContainer: {

    width: 56,

    height: 56,

    borderRadius: radius.lg,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },


  content: {

    flex: 1,

    minWidth: 0,

  },


  description: {

    marginTop: 5,

    lineHeight: 20,

  },


  pressed: {

    borderColor: colors.primary,

    backgroundColor: colors.primarySoft,

  },


  disabled: {

    opacity: 0.5,

  },

});
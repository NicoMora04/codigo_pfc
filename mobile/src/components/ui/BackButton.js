import React from 'react';

import {
  StyleSheet,
} from 'react-native';

import AppIcon from './AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  animationScale,
} from '../../theme';

import AppText from './AppText';


// ======================================================
// BOTÓN ESTANDARIZADO DE REGRESO
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function BackButton({

  onPress,

  accessibilityLabel = 'Volver',

  variant = 'light',

  disabled = false,

  style,
  label = null,

}) {

  if (typeof onPress !== 'function') {

    return null;

  }

  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={disabled}

      accessibilityRole="button"

      accessibilityLabel={accessibilityLabel}

      accessibilityState={{
        disabled,
      }}

      scaleTo={animationScale.iconPressed}

    style={[
  styles.button,
  !!label && styles.buttonWithLabel,
  disabled && styles.disabled,
  style,
]}

    >

      <AppIcon

        name="arrow-back-outline"

        size={24}

        color={

          variant === 'green'

            ? colors.white

            : colors.primary

        }

      />
      {!!label && (
  <AppText
   variant="label"
    color={
      variant === 'green'
        ? colors.white
        : colors.primary
    }
    style={styles.label}
  >
    {label}
  </AppText>
)}

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  button: {

    width: 44,

    height: 44,

    flexShrink: 0,

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: 'transparent',

  },

  disabled: {

    opacity: 0.45,

  },
 buttonWithLabel: {
  width: 'auto',
  minWidth: 44,
  flexDirection: 'row',
  justifyContent: 'flex-start',
  paddingHorizontal: 10,
  gap: 10,
},

label: {
  fontSize: 15,
  fontWeight: '500',
  letterSpacing: 0,
},
});
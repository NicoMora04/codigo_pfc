import React from 'react';

import {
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
  animationScale,
} from '../../theme';


export default function FilterChip({
  label,
  icon,
  selected = false,
  onPress,
  disabled = false,
  activeColor = colors.primary,
  activeBackground = colors.primarySoft,
  style,
}) {

  const foreground = selected
    ? activeColor
    : colors.textSecondary;

  return (

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel={label}

      accessibilityState={{
        selected,
        disabled,
      }}

      disabled={disabled}

      onPress={onPress}

      scaleTo={animationScale.chipPressed}

      style={[

        styles.container,

        selected && {
          backgroundColor: activeBackground,
          borderColor: activeColor,
        },

        disabled && styles.disabled,

        style,

      ]}

    >

      {!!icon && (

        <AppIcon
          name={icon}
          size={18}
          color={foreground}
        />

      )}


      <AppText
        variant="bodyMedium"
        color={foreground}
        style={styles.label}
      >
        {label}
      </AppText>


      {selected && (

        <AppIcon
          name="checkmark"
          size={17}
          color={foreground}
        />

      )}

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },

  label: {
    flexShrink: 1,
  },

  disabled: {
    opacity: 0.5,
  },

});
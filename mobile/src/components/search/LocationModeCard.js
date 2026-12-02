import React from 'react';

import {
  View,
  StyleSheet,
  ActivityIndicator,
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


export default function LocationModeCard({

  title,
  description,
  icon,

  selected = false,
  loading = false,
  disabled = false,

  onPress,

}) {

  const foreground = selected
    ? colors.primary
    : colors.textSecondary;

  return (

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel={title}

      accessibilityState={{
        selected,
        disabled: disabled || loading,
        busy: loading,
      }}

      disabled={disabled || loading}

      onPress={onPress}

      scaleTo={animationScale.cardPressed}

      style={[

        styles.container,

        selected && styles.selected,

        disabled && styles.disabled,

      ]}

    >

      {selected && (

        <View style={styles.check}>

          <AppIcon
            name="checkmark-circle"
            size={19}
            color={colors.primary}
          />

        </View>

      )}


      <View style={[

        styles.iconContainer,

        selected && styles.iconSelected,

      ]}>

        {loading ? (

          <ActivityIndicator
            size="small"
            color={colors.primary}
          />

        ) : (

          <AppIcon
            name={icon}
            size={27}
            color={foreground}
          />

        )}

      </View>


      <AppText

        variant="bodyMedium"

        color={
          selected
            ? colors.primaryDark
            : colors.textStrong
        }

        align="center"

      >

        {title}

      </AppText>


      <AppText

        variant="caption"

        color={colors.textSecondary}

        align="center"

      >

        {loading
          ? 'Obteniendo ubicación...'
          : description}

      </AppText>

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    minHeight: 132,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },

  selected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },

  disabled: {
    opacity: 0.5,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconSelected: {
    backgroundColor: colors.white,
  },

  check: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },

});
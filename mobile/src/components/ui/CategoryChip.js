import React from 'react';

import {

  View,

  StyleSheet,

} from 'react-native';

import AppText from './AppText';

import AppIcon from './AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {

  colors,

  spacing,

  radius,

  dimensions,

  animationScale,

} from '../../theme';

export default function CategoryChip({

  label,

  icon = 'grid-outline',

  selected = false,

  variant = 'tile',

  backgroundColor = colors.primarySoft,

  iconColor = colors.primary,

  onPress,

  disabled = false,

  style,

}) {

  const isTile = variant === 'tile';

  const currentIconColor = selected

    ? colors.white

    : iconColor;

  const currentBackground = selected

    ? colors.primary

    : backgroundColor;

  if (isTile) {

    return (

      <AnimatedPressable

        onPress={onPress}

        disabled={
          disabled ||
          typeof onPress !== 'function'
        }

        accessibilityRole="button"

        accessibilityLabel={label}

        accessibilityState={{

          selected,

          disabled:
            disabled ||
            typeof onPress !== 'function',

        }}

        scaleTo={animationScale.chipPressed}

        style={[

          styles.tile,

          disabled && styles.disabled,

          style,

        ]}

      >

        <View

          style={[

            styles.iconContainer,

            {

              backgroundColor:
                currentBackground,

            },

          ]}

        >

          <AppIcon

            name={icon}

            size={27}

            color={currentIconColor}

          />

        </View>

        <AppText

          variant="label"

          align="center"

          color={

            selected

              ? colors.primary

              : colors.text

          }

          numberOfLines={2}

          style={styles.tileLabel}

        >

          {label}

        </AppText>

      </AnimatedPressable>

    );

  }

  return (

    <AnimatedPressable

      onPress={onPress}

      disabled={
        disabled ||
        typeof onPress !== 'function'
      }

      accessibilityRole="button"

      accessibilityLabel={label}

      accessibilityState={{

        selected,

        disabled:
          disabled ||
          typeof onPress !== 'function',

      }}

      scaleTo={animationScale.chipPressed}

      style={[

        styles.chip,

        {

          backgroundColor:
            currentBackground,

          borderColor:

            selected

              ? colors.primary

              : colors.border,

        },

        disabled && styles.disabled,

        style,

      ]}

    >

      <AppIcon

        name={icon}

        size={19}

        color={currentIconColor}

      />

      <AppText

        variant="label"

        color={

          selected

            ? colors.white

            : colors.text

        }

        style={styles.chipLabel}

      >

        {label}

      </AppText>

      {selected && (

        <AppIcon

          name="checkmark"

          size={15}

          color={colors.white}

        />

      )}

    </AnimatedPressable>

  );

}

const styles = StyleSheet.create({

  tile: {

    width: 84,

    alignItems: 'center',

    justifyContent: 'flex-start',

    gap: spacing.xs,

    paddingVertical: spacing.xxs,

    minHeight: dimensions.minTouchTarget,

  },

  iconContainer: {

    width: 62,

    height: 62,

    borderRadius: radius.xl,

    alignItems: 'center',

    justifyContent: 'center',

  },

  tileLabel: {

    width: '100%',

  },

  chip: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    borderRadius: radius.full,

    borderWidth: 1,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.xs,

    gap: spacing.xs,

    minHeight: dimensions.minTouchTarget,

    alignSelf: 'flex-start',

  },

  chipLabel: {

    flexShrink: 1,

  },

  disabled: {

    opacity: 0.5,

  },

});
import React from 'react';

import {

  ActivityIndicator,

  StyleSheet,

  View,

} from 'react-native';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import AppText from './AppText';

import AppIcon from './AppIcon';

import {

  colors,

  spacing,

  componentRadius,

  dimensions,

  animationScale,

} from '../../theme';

// =====================================================
// VARIANTES VISUALES
// =====================================================

const variants = {

  primary: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

    textColor: colors.white,

  },

  secondary: {

    backgroundColor: colors.primarySoft,

    borderColor: colors.primarySoft,

    textColor: colors.primaryDark,

  },

  outline: {

    backgroundColor: colors.transparent,

    borderColor: colors.primary,

    textColor: colors.primary,

  },
  destructiveOutline: {

  backgroundColor: colors.transparent,

  borderColor: colors.error,

  textColor: colors.error,

},

neutralOutline: {

  backgroundColor: colors.transparent,

  borderColor: colors.border,

  textColor: colors.textSecondary,

},

  ghost: {

    backgroundColor: colors.transparent,

    borderColor: colors.transparent,

    textColor: colors.primary,

  },

  destructive: {

    backgroundColor: colors.error,

    borderColor: colors.error,

    textColor: colors.white,

  },

  floating: {

    backgroundColor: colors.primaryDark,

    borderColor: colors.primaryDark,

    textColor: colors.white,

  },

};

// =====================================================
// COMPONENTE
// =====================================================

export default function AppButton({

  title,

  onPress,

  variant = 'primary',

  size = 'medium',

  iconLeft,

  iconRight,

  loading = false,

  loadingTitle = 'Procesando...',

  disabled = false,

  fullWidth = false,

  style,

  textStyle,

  accessibilityLabel,

  ...rest

}) {

  const selectedVariant =

    variants[variant] ||

    variants.primary;

  const isDisabled =

    disabled || loading;

  const currentTextColor =

    disabled

      ? colors.disabledText

      : selectedVariant.textColor;

  const currentBackground =

    disabled

      ? colors.disabled

      : selectedVariant.backgroundColor;

  const currentBorder =

    disabled

      ? colors.disabled

      : selectedVariant.borderColor;

  const isSmall = size === 'small';

  const isLarge = size === 'large';

  return (

    <AnimatedPressable

      {...rest}

      accessibilityRole="button"

      accessibilityLabel={
        accessibilityLabel || title
      }

      accessibilityState={{

        disabled: isDisabled,

        busy: loading,

      }}

      disabled={isDisabled}

      onPress={onPress}

      scaleTo={
        animationScale.buttonPressed
      }

      style={[

        styles.button,

        isSmall && styles.small,

        isLarge && styles.large,

        fullWidth && styles.fullWidth,

        {

          backgroundColor:
            currentBackground,

          borderColor:
            currentBorder,

          opacity: loading ? 0.85 : 1,

        },

        style,

      ]}

    >

      <View style={styles.content}>

        {loading ? (

          <ActivityIndicator

            size="small"

            color={currentTextColor}

          />

        ) : iconLeft ? (

          <AppIcon

            name={iconLeft}

            size={isSmall ? 18 : 20}

            color={currentTextColor}

          />

        ) : null}

        <AppText

          variant={
            isSmall
              ? 'buttonSmall'
              : 'button'
          }

          color={currentTextColor}

          align="center"

          style={[
            styles.text,
            textStyle,
          ]}

        >

          {loading ? loadingTitle : title}

        </AppText>

        {!loading && iconRight && (

          <AppIcon

            name={iconRight}

            size={isSmall ? 18 : 20}

            color={currentTextColor}

          />

        )}

      </View>

    </AnimatedPressable>

  );

}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({

  button: {

    minHeight:
      dimensions.buttonHeight,

    borderRadius:
      componentRadius.button,

    borderWidth: 1,

    paddingHorizontal:
      spacing.lg,

    paddingVertical:
      spacing.sm,

    alignItems: 'center',

    justifyContent: 'center',

    alignSelf: 'flex-start',

  },

  small: {

    minHeight:
      dimensions.minTouchTarget,

    paddingHorizontal:
      spacing.sm,

    paddingVertical:
      spacing.xs,

  },

  large: {

    minHeight:
      dimensions.buttonHeightLarge,

    paddingHorizontal:
      spacing.xl,

  },

  fullWidth: {

    alignSelf: 'stretch',

  },

  content: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

  },

  text: {

    flexShrink: 1,

  },

});
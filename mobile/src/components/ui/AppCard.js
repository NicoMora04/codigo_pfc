import React from 'react';

import {

  View,

  StyleSheet,

} from 'react-native';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {

  colors,

  spacing,

  componentRadius,

  shadows,

  animationScale,

} from '../../theme';

const variants = {

  default: {

    backgroundColor: colors.surface,

    borderColor: colors.border,

    ...shadows.card,

  },

  elevated: {

    backgroundColor: colors.surface,

    borderColor: colors.transparent,

    ...shadows.medium,

  },

  outlined: {

    backgroundColor: colors.surface,

    borderColor: colors.border,

    ...shadows.none,

  },

  soft: {

    backgroundColor: colors.primarySoft,

    borderColor: colors.transparent,

    ...shadows.none,

  },

  flat: {

    backgroundColor: colors.surface,

    borderColor: colors.transparent,

    ...shadows.none,

  },

};

export default function AppCard({

  children,

  variant = 'default',

  padding = spacing.md,

  onPress,

  disabled = false,

  style,

  contentStyle,

  accessibilityLabel,

}) {

  const selectedVariant =

    variants[variant] ||

    variants.default;

  const cardStyle = [

    styles.card,

    selectedVariant,

    style,

  ];

  const content = (

    <View

      style={[

        styles.content,

        {
          padding,
        },

        contentStyle,

      ]}

    >

      {children}

    </View>

  );

  if (typeof onPress === 'function') {

    return (

      <AnimatedPressable

        style={cardStyle}

        onPress={onPress}

        disabled={disabled}

        accessibilityRole="button"

        accessibilityLabel={
          accessibilityLabel
        }

        accessibilityState={{
          disabled,
        }}

        scaleTo={
          animationScale.cardPressed
        }

      >

        {content}

      </AnimatedPressable>

    );

  }

  return (

    <View style={cardStyle}>

      {content}

    </View>

  );

}

const styles = StyleSheet.create({

  card: {

    borderRadius:
      componentRadius.card,

    borderWidth: 1,

  },

  content: {

    borderRadius:
      componentRadius.card,

  },

});
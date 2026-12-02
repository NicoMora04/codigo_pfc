import React from 'react';

import {

  View,

  StyleSheet,

} from 'react-native';

import AppText from './AppText';

import AppIcon from './AppIcon';

import {

  semanticColors,

  spacing,

  componentRadius,

} from '../../theme';

export default function AppBadge({

  label,

  variant = 'neutral',

  icon,

  style,

  textStyle,

}) {

  const selectedVariant =

    semanticColors[variant] ||

    semanticColors.neutral;

  return (

    <View

      style={[

        styles.badge,

        {

          backgroundColor:
            selectedVariant.background,

        },

        style,

      ]}

    >

      {icon && (

        <AppIcon

          name={icon}

          size={14}

          color={
            selectedVariant.foreground
          }

        />

      )}

      <AppText

        variant="badge"

        color={
          selectedVariant.foreground
        }

        style={[
          styles.text,
          textStyle,
        ]}

      >

        {label}

      </AppText>

    </View>

  );

}

const styles = StyleSheet.create({

  badge: {

    flexDirection: 'row',

    alignItems: 'center',

    alignSelf: 'flex-start',

    borderRadius:
      componentRadius.badge,

    paddingHorizontal:
      spacing.sm,

    paddingVertical:
      spacing.xxs,

    gap:
      spacing.xxs,

  },

  text: {

    flexShrink: 1,

  },

});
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
  dimensions,
  animationScale,
} from '../../theme';

export default function SectionHeader({

  title,

  subtitle,

  actionLabel,

  onAction,

  actionIcon = 'chevron-forward',

  style,

  titleStyle,

}) {

  const hasAction =
    !!actionLabel &&
    typeof onAction === 'function';

  return (

    <View style={[styles.container, style]}>

      <View style={styles.textContainer}>

        <AppText

          variant="sectionTitle"

          color={colors.textStrong}

          accessibilityRole="header"

          style={titleStyle}

        >

          {title}

        </AppText>

        {!!subtitle && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.subtitle}

          >

            {subtitle}

          </AppText>

        )}

      </View>

      {hasAction && (

        <AnimatedPressable

          onPress={onAction}

          accessibilityRole="button"

          accessibilityLabel={`${actionLabel}: ${title}`}

          scaleTo={animationScale.buttonPressed}

          style={styles.action}

        >

          <AppText

            variant="buttonSmall"

            color={colors.primary}

            align="right"

          >

            {actionLabel}

          </AppText>

          {!!actionIcon && (

            <AppIcon

              name={actionIcon}

              size={16}

              color={colors.primary}

            />

          )}

        </AnimatedPressable>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

    marginBottom: spacing.sm,

  },

  textContainer: {

    flex: 1,

  },

  subtitle: {

    marginTop: spacing.xxs,

  },

  action: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'flex-end',

    gap: spacing.xxs,

    minHeight: dimensions.minTouchTarget,

    maxWidth: '40%',

  },

});
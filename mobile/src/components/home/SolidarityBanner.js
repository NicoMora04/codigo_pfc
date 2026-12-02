import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  LinearGradient,
} from 'expo-linear-gradient';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  gradients,
  spacing,
  radius,
  shadows,
  animationScale,
} from '../../theme';

export default function SolidarityBanner({

  onPress,

}) {

  return (

    <AnimatedPressable

      onPress={onPress}

      accessibilityRole="button"

      accessibilityLabel={
        'Pequeñas acciones, grandes cambios. Explorar oportunidades'
      }

      scaleTo={animationScale.cardPressed}

      style={styles.wrapper}

    >

      <LinearGradient

        colors={gradients.community}

        start={{ x: 0, y: 0 }}

        end={{ x: 1, y: 1 }}

        style={styles.container}

      >

        {/* ELEMENTOS DECORATIVOS */}

        <View

          pointerEvents="none"

          importantForAccessibility="no-hide-descendants"

          style={styles.decorations}

        >

          <View style={styles.circleLarge} />

          <View style={styles.circleMedium} />

          <View style={styles.circleSmall} />

          <View style={styles.heartDecoration}>

            <AppIcon

              name="heart-outline"

              size={76}

              color="rgba(255,255,255,0.18)"

            />

          </View>

        </View>

        {/* CONTENIDO PRINCIPAL */}

        <View style={styles.content}>

          <View style={styles.communityBadge}>

            <AppIcon

              name="people-outline"

              size={15}

              color={colors.white}

            />

            <AppText

              variant="label"

              color={colors.white}

            >

              Juntos podemos más

            </AppText>

          </View>

          <AppText

            variant="sectionTitle"

            color={colors.white}

            style={styles.title}

          >

            Pequeñas acciones,
            grandes cambios.

          </AppText>

          <AppText

            variant="secondary"

            color={colors.white}

            style={styles.description}

          >

            Tu tiempo puede transformar
            la vida de alguien.

          </AppText>

          <View style={styles.action}>

            <AppText

              variant="buttonSmall"

              color={colors.primaryDark}

            >

              Explorar oportunidades

            </AppText>

            <AppIcon

              name="arrow-forward"

              size={17}

              color={colors.primaryDark}

            />

          </View>

        </View>

      </LinearGradient>

    </AnimatedPressable>

  );

}

const styles = StyleSheet.create({

  wrapper: {

    marginBottom: spacing.xl,

    borderRadius: radius['2xl'],

    backgroundColor: colors.primaryDark,

    ...shadows.medium,

  },

  container: {

    borderRadius: radius['2xl'],

    padding: spacing.lg,

    minHeight: 210,

    overflow: 'hidden',

  },

  decorations: {

    ...StyleSheet.absoluteFillObject,

  },

  content: {

    alignItems: 'flex-start',

  },

  circleLarge: {

    position: 'absolute',

    width: 240,

    height: 240,

    borderRadius: 120,

    backgroundColor:
      'rgba(255,255,255,0.06)',

    right: -110,

    top: -100,

  },

  circleMedium: {

    position: 'absolute',

    width: 165,

    height: 165,

    borderRadius: 83,

    backgroundColor:
      'rgba(255,255,255,0.07)',

    right: -55,

    bottom: -55,

  },

  circleSmall: {

    position: 'absolute',

    width: 80,

    height: 80,

    borderRadius: 40,

    backgroundColor:
      'rgba(255,255,255,0.08)',

    left: -35,

    bottom: -40,

  },

  heartDecoration: {

    position: 'absolute',

    right: 8,

    top: 55,

    transform: [

      { rotate: '-15deg' },

    ],

  },

  communityBadge: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xxs,

    backgroundColor:
      'rgba(255,255,255,0.15)',

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xxs,

    borderRadius: radius.full,

    marginBottom: spacing.sm,

  },

  title: {

    maxWidth: '90%',

    fontSize: 25,

    lineHeight: 32,

  },

  description: {

    maxWidth: '85%',

    marginTop: spacing.xs,

  },

  action: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    backgroundColor: colors.white,

    borderRadius: radius.button,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.sm,

    minHeight: 48,

    marginTop: spacing.lg,

  },

});
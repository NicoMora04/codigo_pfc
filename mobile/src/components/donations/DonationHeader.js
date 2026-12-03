import React, { useState } from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../../theme';


// ======================================================
// ENCABEZADO DEL MÓDULO DE DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

export default function DonationHeader({
  style,
}) {

  const { fontScale } = useWindowDimensions();

  const [anchoContenedor, setAnchoContenedor] =
    useState(0);

  const mostrarIlustracion =
    anchoContenedor >= 300 &&
    fontScale <= 1.2;


  const manejarLayout = event => {

    const ancho = Math.floor(
      event.nativeEvent.layout.width
    );

    setAnchoContenedor(actual =>
      actual === ancho
        ? actual
        : ancho
    );

  };


  return (

    <AnimatedEntrance
      duration={350}
      offset={12}
      style={[
        styles.wrapper,
        style,
      ]}
    >

      <View
        style={styles.container}
        onLayout={manejarLayout}
      >

        {/* FONDO DEGRADADO */}

        <LinearGradient
          colors={[
            colors.primaryDark,
            colors.primary,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
        />


        {/* DECORACIÓN DEL FONDO */}

        <View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          style={StyleSheet.absoluteFillObject}
        >

          <View
            style={[
              styles.decorativeCircle,
              styles.circleLarge,
            ]}
          />

          <View
            style={[
              styles.decorativeCircle,
              styles.circleSmall,
            ]}
          />

        </View>


        {/* IDENTIFICADOR DEL MÓDULO */}

        <View style={styles.badge}>

          <View style={styles.badgeDot} />

          <AppText
            variant="caption"
            color={colors.white}
            style={styles.badgeText}
          >
            DONACIONES MATERIALES
          </AppText>

        </View>


        {/* CONTENIDO PRINCIPAL */}

        <View style={styles.content}>

          <View style={styles.textContent}>

            <AppText
              variant="screenTitle"
              color={colors.white}
              accessibilityRole="header"
              style={styles.title}
            >
              Donar
            </AppText>

            <AppText
              variant="body"
              color={colors.white}
              style={styles.description}
            >
              Lo que ya no necesitás puede hacer la diferencia.
            </AppText>

          </View>


          {/* ILUSTRACIÓN DECORATIVA */}

          {mostrarIlustracion && (

            <View
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={styles.illustration}
            >

              <View style={styles.illustrationCircle}>

                <AppIcon
                  name="cube-outline"
                  size={44}
                  color={colors.white}
                />

              </View>

              <View style={styles.heartBadge}>

                <AppIcon
                  name="heart"
                  size={17}
                  color={colors.primaryDark}
                />

              </View>

              <View style={styles.sparkleTop}>

                <AppIcon
                  name="sparkles"
                  size={16}
                  color={colors.accent}
                />

              </View>

            </View>

          )}

        </View>

      </View>

    </AnimatedEntrance>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  wrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: radius.xl,
    backgroundColor: colors.primaryDark,
    ...shadows.medium,
  },

  container: {
    alignSelf: 'stretch',
    borderRadius: radius.xl,
    backgroundColor: colors.primaryDark,
    padding: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },


  // ====================================================
  // DECORACIÓN
  // ====================================================

  decorativeCircle: {
    position: 'absolute',
    borderRadius: radius.full,
    backgroundColor: colors.white,
    opacity: 0.06,
  },

  circleLarge: {
    width: 250,
    height: 250,
    right: -100,
    top: -100,
  },

  circleSmall: {
    width: 180,
    height: 180,
    left: -95,
    bottom: -125,
  },


  // ====================================================
  // IDENTIFICADOR
  // ====================================================

  badge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
    marginBottom: spacing.md,
  },

  badgeDot: {
    width: 7,
    height: 7,
    flexShrink: 0,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },

  badgeText: {
    flexShrink: 1,
    fontSize: 10,
    lineHeight: 16,
    letterSpacing: 0.5,
  },


  // ====================================================
  // CONTENIDO PRINCIPAL
  // ====================================================

  content: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  textContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  title: {
    fontSize: 30,
    lineHeight: 38,
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    opacity: 0.94,
  },


  // ====================================================
  // ILUSTRACIÓN
  // ====================================================

  illustration: {
    width: 84,
    height: 84,
    flexShrink: 0,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },

  illustrationCircle: {
    width: 76,
    height: 76,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heartBadge: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: colors.primary,
  },

  sparkleTop: {
    position: 'absolute',
    right: 0,
    top: 0,
  },

});
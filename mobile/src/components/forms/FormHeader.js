import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  dimensions,
  animationScale,
} from '../../theme';


// ======================================================
// ENCABEZADO REUTILIZABLE DE FORMULARIOS
// ======================================================

export default function FormHeader({
  title,
  subtitle,
  icon,
  badge,

  variant = 'default',
  compact = false,

  onBack,
  backLabel = 'Volver',
  backDisabled = false,

  children,
  style,
}) {

  const isPrimary = variant === 'primary';

  const showBack = typeof onBack === 'function';

  // ====================================================
  // COLORES SEGÚN VARIANTE
  // ====================================================

  const foreground = isPrimary
    ? colors.white
    : colors.textStrong;

  const secondaryForeground = isPrimary
    ? '#E6F2EF'
    : colors.textSecondary;

  const navigationColor = isPrimary
    ? colors.white
    : colors.primary;

  const iconBackground = isPrimary
    ? 'rgba(255,255,255,0.15)'
    : colors.primarySoft;


  // ====================================================
  // BOTÓN DE RETROCESO
  // ====================================================

  const renderBackButton = (iconOnly = false) => {

    if (!showBack) {
      return null;
    }

    return (
      <AnimatedPressable
        onPress={onBack}
        disabled={backDisabled}
        scaleTo={animationScale.buttonPressed}
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        accessibilityState={{
          disabled: backDisabled,
        }}
        style={[
          styles.backButton,
          iconOnly && styles.backIconButton,
          backDisabled && styles.disabled,
        ]}
      >

        <AppIcon
          name="arrow-back-outline"
          size={23}
          color={navigationColor}
        />

        {!iconOnly && (
          <AppText
            variant="buttonSmall"
            color={navigationColor}
          >
            {backLabel}
          </AppText>
        )}

      </AnimatedPressable>
    );

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (
    <View
      style={[
        styles.container,
        isPrimary && styles.primaryContainer,
        style,
      ]}
    >

      <View
        style={[
          styles.inner,
          compact && styles.compactInner,
        ]}
      >

        {compact ? (

          // ============================================
          // ENCABEZADO COMPACTO
          // ============================================

          <View style={styles.compactHeader}>

            {renderBackButton(true)}

            <View style={styles.compactTitleContent}>

              <AppText
                variant="title"
                color={foreground}
                accessibilityRole="header"
                style={styles.compactTitle}
              >
                {title}
              </AppText>

              {Boolean(subtitle) && (
                <AppText
                  variant="caption"
                  color={secondaryForeground}
                >
                  {subtitle}
                </AppText>
              )}

            </View>

            {Boolean(badge) && (
              <View
                style={[
                  styles.badge,
                  isPrimary && styles.inverseBadge,
                ]}
              >
                <AppText
                  variant="caption"
                  color={navigationColor}
                  style={styles.badgeText}
                >
                  {badge}
                </AppText>
              </View>
            )}

          </View>

        ) : (

          // ============================================
          // ENCABEZADO CONVENCIONAL
          // ============================================

          <>

            {(showBack || Boolean(badge)) && (
              <View style={styles.navigationRow}>

                {renderBackButton()}

                {Boolean(badge) && (
                  <View
                    style={[
                      styles.badge,
                      isPrimary && styles.inverseBadge,
                    ]}
                  >
                    <AppText
                      variant="caption"
                      color={navigationColor}
                      style={styles.badgeText}
                    >
                      {badge}
                    </AppText>
                  </View>
                )}

              </View>
            )}

            <View style={styles.identityRow}>

              {Boolean(icon) && (
                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor: iconBackground,
                    },
                  ]}
                >
                  <AppIcon
                    name={icon}
                    size={25}
                    color={navigationColor}
                  />
                </View>
              )}

              <View style={styles.identityContent}>

                <AppText
                  variant="title"
                  color={foreground}
                  accessibilityRole="header"
                  style={styles.title}
                >
                  {title}
                </AppText>

                {Boolean(subtitle) && (
                  <AppText
                    variant="secondary"
                    color={secondaryForeground}
                    style={styles.subtitle}
                  >
                    {subtitle}
                  </AppText>
                )}

              </View>

            </View>

          </>

        )}


        {/* CONTENIDO ADICIONAL */}

        {children != null && (
          <View
            style={[
              styles.additionalContent,
              compact && styles.compactAdditionalContent,
            ]}
          >
            {children}
          </View>
        )}

      </View>

    </View>
  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {
    width: '100%',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  primaryContainer: {
    backgroundColor: colors.primary,
    borderBottomWidth: 0,
  },

  inner: {
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },

  compactInner: {
    paddingTop: spacing.xxs,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },


  // ENCABEZADO COMPACTO

  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
  },

  compactTitleContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  compactTitle: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '700',
  },


  // NAVEGACIÓN

  navigationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

backButton: {
  minHeight: dimensions.minTouchTarget,
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xs,
  marginLeft: -2,
},

backIconButton: {
  width: 44,
  minHeight: 44,
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  marginLeft: -12,
},

  disabled: {
    opacity: 0.45,
  },


  // ETIQUETAS

  badge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },

  inverseBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  badgeText: {
    fontWeight: '600',
  },


  // ENCABEZADO CONVENCIONAL

  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  identityContent: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },

  title: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '700',
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 19,
  },


  // CONTENIDO ADICIONAL

  additionalContent: {
    width: '100%',
    paddingTop: spacing.xs,
  },

  compactAdditionalContent: {
    paddingTop: 0,
  },

});
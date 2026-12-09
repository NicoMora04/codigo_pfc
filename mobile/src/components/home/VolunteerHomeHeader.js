import React from 'react';

import {
  View,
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
  shadows,
  dimensions,
  animationScale,
} from '../../theme';

export default function VolunteerHomeHeader({

  nombre,
  onPerfil,

  cantidadNoLeidas = 0,

  onNotificaciones,
  mostrarBarra = true,

mostrarSaludo = true,

}) {

  const nombreValido =
    typeof nombre === 'string'
      ? nombre.trim()
      : '';

  const cantidad = Math.max(
    0,
    Number(cantidadNoLeidas) || 0
  );

  return (

    <View
  style={[
    styles.container,
    !mostrarSaludo && styles.containerBarra,
  ]}
>

      {/* IDENTIDAD Y NOTIFICACIONES */}

{mostrarBarra && (

<View style={styles.topRow}>

        <View style={styles.brandContainer}>

          <View style={styles.brandIcon}>

            <AppIcon
              name="heart-outline"
              size={24}
              color={colors.white}
            />

          </View>

          <View style={styles.brandText}>

            <AppText
              variant="cardTitle"
              color={colors.primaryDark}
            >
              Voluntariado
            </AppText>

            <AppText
              variant="caption"
              color={colors.textSecondary}
            >
              Geolocalizado
            </AppText>

          </View>

        </View>

        <AnimatedPressable

          onPress={onNotificaciones}

          accessibilityRole="button"

          accessibilityLabel={
            `Notificaciones. ${cantidad} sin leer`
          }

          scaleTo={animationScale.iconPressed}

          style={styles.notificationButton}

        >

          <AppIcon

            name="notifications-outline"

            size={25}

            color={colors.primaryDark}

          />

          {cantidad > 0 && (

            <View style={styles.notificationBadge}>

              <AppText

                variant="badge"

                color={colors.white}

                style={styles.badgeText}

              >

                {cantidad > 99 ? '99+' : cantidad}

              </AppText>

            </View>

          )}

        </AnimatedPressable>

      </View>
    
)}

  {/* SALUDO PRINCIPAL */}

{mostrarSaludo && (

<View
  style={[
    styles.greetingContainer,
    !mostrarBarra && styles.greetingIndependent,
  ]}
>

        <View style={styles.greetingText}>
        <AppText

          variant="display"

          color={colors.primaryDark}

          accessibilityRole="header"

        >

          {nombreValido

            ? `¡Hola, ${nombreValido}!`

            : '¡Hola!'}

        </AppText>

        <AppText

          variant="subtitle"

          color={colors.text}

          style={styles.greetingSubtitle}

        >

          Encontrá tu próxima forma de ayudar.

        </AppText>
        </View>
        {typeof onPerfil === 'function' && (
          <AnimatedPressable onPress={onPerfil} accessibilityRole="button"
            accessibilityLabel="Mi perfil" scaleTo={animationScale.iconPressed}
            style={styles.profileButton}>
            <AppIcon name="person-outline" size={30} color={colors.primary} />
          </AnimatedPressable>
        )}


      </View>
      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    marginBottom: spacing.lg,

  },
  containerBarra: {

  marginBottom: 0,

},

greetingIndependent: {

  marginTop: 0,

},

  topRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.md,

  },

  brandContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    flex: 1,

  },

  brandIcon: {

    width: 46,

    height: 46,

    borderRadius: radius.lg,

    backgroundColor: colors.primary,

    alignItems: 'center',

    justifyContent: 'center',

  },

  brandText: {

    flex: 1,

  },

  notificationButton: {

    width: dimensions.minTouchTarget,

    height: dimensions.minTouchTarget,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    alignItems: 'center',

    justifyContent: 'center',

    ...shadows.subtle,

  },

  notificationBadge: {

    position: 'absolute',

    top: -5,

    right: -5,

    minWidth: 21,

    minHeight: 21,

    paddingHorizontal: 5,

    backgroundColor: colors.error,

    borderRadius: radius.full,

    borderWidth: 2,

    borderColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },

  badgeText: {

    fontSize: 10,

    lineHeight: 14,

  },

  profileButton: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },

  greetingText: { flex: 1, minWidth: 0 },

  greetingContainer: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,

    marginTop: spacing.lg,

  },

  greetingSubtitle: {

    marginTop: spacing.xs,

  },

  description: {

    marginTop: spacing.xs,

  },

});
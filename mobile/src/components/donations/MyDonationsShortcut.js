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

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import {
  colors,
  spacing,
  radius,
  shadows,
  animationScale,
} from '../../theme';


// ======================================================
// ACCESO DIRECTO A MIS DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

export default function MyDonationsShortcut({

  onPress,

  variante = 'independiente',

  style,

}) {

  const disponible =
    typeof onPress === 'function';


  const integrada =
    variante === 'integrada';

  const minimalista =
  variante === 'minimalista';  

  // ====================================================
// VARIANTE MINIMALISTA
// ====================================================

if (minimalista) {

  return (

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel="Mis donaciones"

      accessibilityHint="Consultá el estado de tus aportes"

      accessibilityState={{

        disabled: !disponible,

      }}

      disabled={!disponible}

      onPress={onPress}

      scaleTo={animationScale.chipPressed}

      style={[

        styles.minimalContainer,

        !disponible && styles.disabled,

        style,

      ]}

    >

      {/* ICONO PRINCIPAL */}

      <View style={styles.minimalIcon}>

        <AppIcon

          name="time-outline"

          size={23}

          color={colors.primary}

        />

      </View>


      {/* CONTENIDO */}

      <View style={styles.minimalContent}>

        <AppText

          variant="cardTitle"

          color={colors.textStrong}

          style={styles.minimalTitle}

        >

          Mis donaciones

        </AppText>


        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.minimalSubtitle}

        >

          Seguí el estado de tus aportes.

        </AppText>

      </View>


      {/* ACCIÓN DE NAVEGACIÓN */}

      <AppIcon

        name="chevron-forward-outline"

        size={21}

        color={colors.primary}

      />

    </AnimatedPressable>

  );

}

  // ====================================================
  // CONFIGURACIÓN VISUAL
  // ====================================================

  const colorTitulo =

    integrada

      ? colors.white

      : colors.primaryDark;


  const colorDescripcion =

    integrada

      ? colors.white

      : colors.textSecondary;


  const colorIcono =

    integrada

      ? colors.white

      : colors.primary;


  // ====================================================
  // CONTENIDO INTERACTIVO
  // ====================================================

  const contenido = (

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel="Mis donaciones"

      accessibilityHint={
        'Consultá el estado de tus ofrecimientos'
      }

      accessibilityState={{

        disabled: !disponible,

      }}

      disabled={!disponible}

      onPress={onPress}

      scaleTo={animationScale.cardPressed}

      style={[

        styles.container,

        integrada

          ? styles.containerIntegrated

          : styles.containerStandalone,

        !disponible && styles.disabled,

      ]}

    >

      {/* ===============================================
          ICONO PRINCIPAL
      =============================================== */}

      <View

        style={[

          styles.iconContainer,

          integrada &&
            styles.iconContainerIntegrated,

        ]}

      >

        <AppIcon

          name={
            integrada

              ? 'time-outline'

              : 'cube-outline'
          }

          size={integrada ? 24 : 28}

          color={colorIcono}

        />

        {!integrada && (

          <View style={styles.iconBadge}>

            <AppIcon

              name="checkmark"

              size={11}

              color={colors.primaryDark}

            />

          </View>

        )}

      </View>


      {/* ===============================================
          INFORMACIÓN
      =============================================== */}

      <View style={styles.content}>

        <AppText

          variant="cardTitle"

          color={colorTitulo}

          style={
            integrada
              ? styles.integratedTitle
              : undefined
          }

        >

          Mis donaciones

        </AppText>


        <AppText

          variant="secondary"

          color={colorDescripcion}

          style={
            integrada
              ? styles.integratedDescription
              : undefined
          }

        >

          {integrada

            ? 'Seguí el estado de tus aportes.'

            : 'Consultá el estado de tus ofrecimientos.'

          }

        </AppText>

      </View>


      {/* ===============================================
          INDICADOR DE NAVEGACIÓN
      =============================================== */}

      <View

        style={[

          styles.arrowContainer,

          integrada &&
            styles.arrowContainerIntegrated,

        ]}

      >

        <AppIcon

          name={
            integrada

              ? 'arrow-forward-outline'

              : 'chevron-forward'
          }

          size={19}

          color={colorIcono}

        />

      </View>

    </AnimatedPressable>

  );


  // ====================================================
  // VARIANTE INTEGRADA
  // ====================================================

  if (integrada) {

    return (

      <View

        style={[
          styles.wrapper,
          style,
        ]}

      >

        {contenido}

      </View>

    );

  }


  // ====================================================
  // VARIANTE INDEPENDIENTE
  // ====================================================

  return (

    <AnimatedEntrance

      index={1}

      duration={300}

      offset={10}

      style={[
        styles.wrapper,
        style,
      ]}

    >

      {contenido}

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

  },


  // ====================================================
  // CONTENEDOR BASE
  // ====================================================

  container: {

    alignSelf: 'stretch',

    flexDirection: 'row',

    alignItems: 'center',

    borderWidth: 1,

    borderRadius: radius.lg,

    gap: spacing.sm,

  },


  // ====================================================
  // VARIANTE INDEPENDIENTE
  // ====================================================

  containerStandalone: {

    minHeight: 88,

    padding: spacing.md,

    backgroundColor: colors.surface,

    borderColor: colors.border,

    ...shadows.card,

  },


  // ====================================================
  // VARIANTE INTEGRADA
  // ====================================================

  containerIntegrated: {

    minHeight: 68,

    padding: spacing.sm,

    backgroundColor: 'rgba(255,255,255,0.13)',

    borderColor: 'rgba(255,255,255,0.22)',

  },


  // ====================================================
  // ICONOS
  // ====================================================

  iconContainer: {

    width: 54,

    height: 54,

    flexShrink: 0,

    borderRadius: radius.lg,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    position: 'relative',

  },


  iconContainerIntegrated: {

    width: 42,

    height: 42,

    borderRadius: radius.md,

    backgroundColor: 'rgba(255,255,255,0.14)',

  },


  iconBadge: {

    position: 'absolute',

    right: -3,

    bottom: -3,

    width: 20,

    height: 20,

    borderRadius: radius.full,

    backgroundColor: colors.accent,

    borderWidth: 2,

    borderColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

  },


  // ====================================================
  // CONTENIDO
  // ====================================================

  content: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  integratedTitle: {

    fontSize: 15,

    lineHeight: 21,

  },


  integratedDescription: {

    fontSize: 12,

    lineHeight: 17,

    opacity: 0.88,

  },


  // ====================================================
  // INDICADOR DE NAVEGACIÓN
  // ====================================================

  arrowContainer: {

    width: 30,

    height: 30,

    flexShrink: 0,

    borderRadius: radius.full,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  arrowContainerIntegrated: {

    backgroundColor: 'rgba(255,255,255,0.14)',

  },


  disabled: {

    opacity: 0.5,

  },
  // ======================================================
// VARIANTE MINIMALISTA
// ======================================================

minimalContainer: {

  width: '100%',

  minHeight: 76,

  backgroundColor: colors.white,

  flexDirection: 'row',

  alignItems: 'center',

  paddingHorizontal: 20,

  paddingVertical: spacing.sm,

  gap: spacing.sm,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

minimalIcon: {

  width: 44,

  height: 44,

  flexShrink: 0,

  borderRadius: radius.sm,

  backgroundColor: colors.primarySoft,

  alignItems: 'center',

  justifyContent: 'center',

},

minimalContent: {

  flex: 1,

  minWidth: 0,

  gap: 3,

},

minimalTitle: {

  fontSize: 16,

  lineHeight: 21,

  fontWeight: '600',

},

minimalSubtitle: {

  fontSize: 13,

  lineHeight: 18,

},

});
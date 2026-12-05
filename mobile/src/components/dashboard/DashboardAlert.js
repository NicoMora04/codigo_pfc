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
  semanticColors,
} from '../../theme';


// ======================================================
// ALERTA Y ATENCIÓN PRIORITARIA
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function DashboardAlert({

  title,
  description,
  value,

  icon = 'alert-circle-outline',

  variant = 'warning',

  layout = 'compact',

  eyebrow,

  actionLabel,

  onPress,

  style,

}) {

  const palette =
    semanticColors[variant] ||
    semanticColors.warning;

  const interactive =
    typeof onPress === 'function';

  const featured =
    layout === 'featured';

  const hasValue =
    value !== null &&
    value !== undefined;

  const Container =
    interactive
      ? AnimatedPressable
      : View;


  const interactionProps = interactive
    ? {
        onPress,

        accessibilityRole: 'button',

        accessibilityLabel: [
          eyebrow,
          hasValue ? value : null,
          title,
          description,
          actionLabel,
        ]
          .filter(item => item !== null && item !== undefined)
          .join('. '),

        scaleTo: 0.98,
      }
    : {};


  // ====================================================
  // VARIANTE DESTACADA
  // ====================================================

  if (featured) {

    return (

      <Container

        {...interactionProps}

        style={[

          styles.featuredContainer,

          {
            backgroundColor: palette.background,
            borderLeftColor: palette.foreground,
          },

          style,

        ]}

      >

        {/* IDENTIFICADOR SUPERIOR */}

        <View style={styles.featuredHeader}>

          <View style={styles.featuredIcon}>

            <AppIcon
              name={icon}
              size={20}
              color={palette.foreground}
            />

          </View>

          <AppText

            variant="label"

            color={palette.foreground}

            style={styles.eyebrow}

          >

            {eyebrow || 'ATENCIÓN'}

          </AppText>

        </View>


        {/* INFORMACIÓN PRINCIPAL */}

        <View style={styles.featuredBody}>

          {hasValue && (

            <AppText

              variant="screenTitle"

              color={palette.foreground}

              style={styles.featuredValue}

            >

              {value}

            </AppText>

          )}


          <View style={styles.featuredContent}>

            <AppText

              variant="sectionTitle"

              color={palette.foreground}

              style={styles.featuredTitle}

            >

              {title}

            </AppText>


            {!!description && (

              <AppText

                variant="secondary"

                color={colors.neutral}

                style={styles.featuredDescription}

              >

                {description}

              </AppText>

            )}

          </View>

        </View>


        {/* ACCIÓN CONTEXTUAL */}

        {interactive && !!actionLabel && (

          <View

            style={[
              styles.featuredFooter,
              {
                borderTopColor: palette.foreground + '25',
              },
            ]}

          >

            <AppText

              variant="buttonSmall"

              color={palette.foreground}

            >

              {actionLabel}

            </AppText>

            <AppIcon

              name="arrow-forward-outline"

              size={19}

              color={palette.foreground}

            />

          </View>

        )}

      </Container>

    );

  }


  // ====================================================
  // VARIANTE COMPACTA
  // ====================================================

  return (

    <Container

      {...interactionProps}

      style={[

        styles.container,

        {
          backgroundColor: palette.background,
        },

        style,

      ]}

    >

      <View style={styles.iconContainer}>

        <AppIcon

          name={icon}

          size={26}

          color={palette.foreground}

        />

      </View>


      <View style={styles.content}>

        <AppText

          variant="body"

          color={palette.foreground}

          style={styles.title}

        >

          {title}

        </AppText>


        {!!description && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.description}

          >

            {description}

          </AppText>

        )}

      </View>


      {hasValue && (

        <AppText

          variant="screenTitle"

          color={palette.foreground}

          style={styles.value}

        >

          {value}

        </AppText>

      )}


      {interactive && (

        <AppIcon

          name="chevron-forward"

          size={18}

          color={palette.foreground}

        />

      )}

    </Container>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    padding: spacing.md,

    borderRadius: radius.lg,

    gap: spacing.sm,

  },

  iconContainer: {

    width: 38,

    height: 42,

    alignItems: 'center',

    justifyContent: 'center',

  },

  content: {

    flex: 1,

    minWidth: 0,

  },

  title: {

    fontSize: 15,

    fontWeight: '600',

  },

  description: {

    marginTop: 4,

    fontSize: 12,

    lineHeight: 18,

  },

  value: {

    fontSize: 28,

    lineHeight: 36,

  },


  // ====================================================
  // VARIANTE DESTACADA
  // ====================================================

  featuredContainer: {

    borderRadius: radius.lg,

    borderLeftWidth: 4,

    padding: spacing.md,

    gap: spacing.sm,

  },

  featuredHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  featuredIcon: {

    width: 28,

    height: 28,

    alignItems: 'center',

    justifyContent: 'center',

  },

  eyebrow: {

    fontSize: 11,

    letterSpacing: 1,

  },

  featuredBody: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.md,

  },

  featuredValue: {

    fontSize: 48,

    lineHeight: 58,

    flexShrink: 1,

  },

  featuredContent: {

    flex: 1,

    minWidth: 0,

  },

  featuredTitle: {

    fontSize: 17,

    lineHeight: 23,

  },

  featuredDescription: {

    marginTop: 4,

    fontSize: 12,

    lineHeight: 18,

  },

  featuredFooter: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    borderTopWidth: 1,

    paddingTop: spacing.sm,

    marginTop: spacing.xs,

  },

});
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
// TARJETA DE INDICADOR ESTADÍSTICO
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function DashboardMetricCard({

  title,

  value,

  icon,

  description,

  variant = 'primary',

  onPress,

  style,

}) {

  const palette =

    semanticColors[variant] ||

    semanticColors.primary;


  const isInteractive =

    typeof onPress === 'function';


  const Container =

    isInteractive

      ? AnimatedPressable

      : View;


  const hasValue =

    value !== null &&

    value !== undefined;


  const formattedValue =

    !hasValue

      ? '—'

      : typeof value === 'number'

        ? value.toLocaleString('es-AR')

        : String(value);


  return (

    <Container

      {...(

        isInteractive

          ? {

              onPress,

              accessibilityRole: 'button',

              accessibilityLabel:
                `${title}: ${formattedValue}`,

              scaleTo: 0.97,

            }

          : {}

      )}

      style={[

        styles.container,

        style,

      ]}

    >

      {/* ICONO Y ACCIÓN */}

      <View style={styles.topRow}>

        <View

          style={[

            styles.iconContainer,

            {

              backgroundColor:
                palette.background,

            },

          ]}

        >

          <AppIcon

            name={icon}

            size={22}

            color={palette.foreground}

          />

        </View>


        {isInteractive && (

          <AppIcon

            name="chevron-forward"

            size={17}

            color={colors.textSecondary}

          />

        )}

      </View>


      {/* VALOR DEL INDICADOR */}

      <AppText

        variant="screenTitle"

        color={colors.primaryDark}

        style={styles.value}

      >

        {formattedValue}

      </AppText>


      {/* TÍTULO */}

      <AppText

        variant="body"

        color={colors.text}

        style={styles.title}

      >

        {title}

      </AppText>


      {/* INFORMACIÓN COMPLEMENTARIA */}

      {!!description && (

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.description}

        >

          {description}

        </AppText>

      )}

    </Container>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

container: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: 12,

},


topRow: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  marginBottom: 8,

},


iconContainer: {

  width: 36,

  height: 36,

  borderRadius: radius.md,

  alignItems: 'center',

  justifyContent: 'center',

},


value: {

  fontSize: 28,

  lineHeight: 34,

  marginBottom: 2,

},



  title: {

    fontSize: 13,

    lineHeight: 19,

  },


  description: {

    fontSize: 11,

    lineHeight: 16,

    marginTop: spacing.xs,

  },

});
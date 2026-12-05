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
} from '../../theme';


// ======================================================
// SELECTOR MINIMALISTA DE ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsSelector({

  options = [],

  value,

  onChange,

  disabled = false,

  accessibilityLabel =
    'Seleccionar información estadística',

  style,

}) {

  if (
    !Array.isArray(options) ||
    options.length === 0
  ) {

    return null;

  }


  return (

    <View

      accessibilityRole="radiogroup"

      accessibilityLabel={accessibilityLabel}

      style={[
        styles.container,
        style,
      ]}

    >

      {options.map((option, index) => {

        const selected =
          option.id === value;

        const optionDisabled =
          disabled || !!option.disabled;

        const isLast =
          index === options.length - 1;

        return (

          <View

            key={option.id}

            style={styles.optionWrapper}

          >

            {/* OPCIÓN */}

            <AnimatedPressable

              disabled={optionDisabled}

              onPress={() => {

                if (
                  !selected &&
                  typeof onChange === 'function'
                ) {

                  onChange(option.id);

                }

              }}

              accessibilityRole="radio"

              accessibilityLabel={option.label}

              accessibilityState={{

                checked: selected,

                disabled: optionDisabled,

              }}

              scaleTo={0.99}

              style={({ pressed }) => [

                styles.option,

                pressed &&
                  styles.pressed,

                optionDisabled &&
                  styles.disabled,

              ]}

            >

              <View style={styles.optionContent}>

                {!!option.icon && (

                  <AppIcon

                    name={option.icon}

                    size={17}

                    color={

                      selected

                        ? colors.primary

                        : colors.textSecondary

                    }

                  />

                )}

                <AppText

                  variant={
                    selected
                      ? 'buttonSmall'
                      : 'secondary'
                  }

                  align="center"

                  color={

                    selected

                      ? colors.primary

                      : colors.textSecondary

                  }

                  style={styles.label}

                >

                  {option.label}

                </AppText>

              </View>

            </AnimatedPressable>


            {/* INDICADOR INFERIOR */}

            <View

              pointerEvents="none"

              style={[

                styles.indicator,

                selected &&
                  styles.selectedIndicator,

              ]}

            />


            {/* SEPARADOR VERTICAL */}

            {!isLast && (

              <View

                pointerEvents="none"

                style={styles.verticalDivider}

              />

            )}

          </View>

        );

      })}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'stretch',

    backgroundColor: colors.white,

  },

  optionWrapper: {

    flex: 1,

    minWidth: 0,

    position: 'relative',

  },

  option: {

    flex: 1,

    minHeight: 48,

    justifyContent: 'center',

    alignItems: 'center',

    paddingHorizontal: spacing.xxs,

    paddingVertical: spacing.sm,

  },

  optionContent: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

    width: '100%',

  },

  label: {

    flexShrink: 1,

    fontSize: 13,

    lineHeight: 19,

  },

  indicator: {

    width: '100%',

    height: 3,

    backgroundColor: colors.divider,

  },

  selectedIndicator: {

    backgroundColor: colors.primary,

  },

  verticalDivider: {

    position: 'absolute',

    right: 0,

    top: 10,

    bottom: 13,

    width: 1,

    backgroundColor: colors.divider,

  },

  pressed: {

    opacity: 0.7,

  },

  disabled: {

    opacity: 0.5,

  },

});
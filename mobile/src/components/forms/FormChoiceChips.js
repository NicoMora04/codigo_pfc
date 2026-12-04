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
// SELECTOR REUTILIZABLE DE OPCIONES
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function FormChoiceChips({

  options = [],

  value = null,

  onChange,

  multiple = false,

  disabled = false,

  allowDeselect = false,

  showCheck = true,

  style,
  onReselect,

}) {

  const normalizedOptions = Array.isArray(options)

    ? options
        .map(option => {

          if (typeof option === 'string') {

            return {
              value: option,
              label: option,
            };

          }

          return option;

        })
        .filter(option =>

          option?.value != null &&

          typeof option?.label === 'string'

        )

    : [];


  const selectedValues = multiple

    ? Array.isArray(value)
      ? value
      : []

    : value == null
      ? []
      : [value];


  const isSelected = optionValue =>

    selectedValues.some(item =>

      String(item) === String(optionValue)

    );


  // ====================================================
  // SELECCIONAR OPCIÓN
  // ====================================================

  const handleSelect = option => {

    if (

      disabled ||

      option.disabled ||

      typeof onChange !== 'function'

    ) {

      return;

    }


    const selected = isSelected(option.value);


    // SELECCIÓN MÚLTIPLE

    if (multiple) {

      const nextValues = selected

        ? selectedValues.filter(item =>

            String(item) !== String(option.value)

          )

        : [

            ...selectedValues,

            option.value,

          ];


      onChange(nextValues);

      return;

    }


    // SELECCIÓN INDIVIDUAL

    if (selected) {

  if (typeof onReselect === 'function') {
    onReselect(option.value);
    return;
  }

  if (allowDeselect) {
    onChange(null);
  }

  return;
}

    onChange(option.value);

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {normalizedOptions.map(option => {

        const selected = isSelected(option.value);

        const optionDisabled =

          disabled || Boolean(option.disabled);


        const foreground = selected

          ? colors.primaryDark

          : colors.textSecondary;


        return (

          <AnimatedPressable

            key={String(option.value)}

            onPress={() => handleSelect(option)}

            disabled={optionDisabled}

            scaleTo={animationScale.buttonPressed}

            accessibilityRole="button"

            accessibilityLabel={option.label}

            accessibilityState={{

              selected,

              disabled: optionDisabled,

            }}

            style={[

              styles.chip,

              selected && styles.selectedChip,

              optionDisabled &&
                styles.disabledChip,

            ]}

          >

            {Boolean(option.icon) && (

              <AppIcon

                name={option.icon}

                size={17}

                color={foreground}

              />

            )}


            <AppText

              variant="buttonSmall"

              color={foreground}

              style={[

                styles.label,

                selected && styles.selectedLabel,

              ]}

            >

              {option.label}

            </AppText>


            {selected && showCheck && (

              <AppIcon

                name="checkmark-circle"

                size={17}

                color={colors.primary}

              />

            )}

          </AnimatedPressable>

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

    flexDirection: 'row',

    flexWrap: 'wrap',

    alignItems: 'center',

    gap: spacing.xs,

  },


  chip: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    minHeight: dimensions.minTouchTarget,

    maxWidth: '100%',

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    borderRadius: radius.full,

    borderWidth: 1,

    borderColor: colors.border,

    backgroundColor: colors.surface,

    gap: spacing.xxs,

  },


  selectedChip: {

    backgroundColor: colors.primarySoft,

    borderColor: colors.primary,

  },


  disabledChip: {

    opacity: 0.5,

  },


  label: {

    flexShrink: 1,

    fontSize: 13,

  },


  selectedLabel: {

    fontWeight: '700',

  },

});
import React, {
  useEffect,
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// SELECTOR DESPLEGABLE REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsDropdown({

  label,

  options = [],

  value,

  onChange,

  placeholder = 'Seleccionar indicador',

  disabled = false,

  style,

}) {

  const [expanded, setExpanded] =
    useState(false);

  const safeOptions =
    Array.isArray(options)
      ? options
      : [];

  const selectedOption =
    safeOptions.find(
      option => option.id === value
    );

  const isDisabled =

    disabled ||
    safeOptions.length === 0;


  // ====================================================
  // CERRAR AL CAMBIAR EL VALOR
  // ====================================================

  useEffect(() => {

    setExpanded(false);

  }, [value, isDisabled]);


  const handleSelect = option => {

    setExpanded(false);

    if (
      option.id !== value &&
      typeof onChange === 'function'
    ) {

      onChange(option.id);

    }

  };


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {!!label && (

        <AppText

          variant="label"

          color={colors.textSecondary}

          style={styles.label}

        >

          {label}

        </AppText>

      )}


      {/* CONTROL PRINCIPAL */}

      <AnimatedPressable

        disabled={isDisabled}

        onPress={() => {

          setExpanded(current => !current);

        }}

        accessibilityRole="button"

        accessibilityLabel={[

          label || 'Seleccionar indicador',

          selectedOption?.label ||
            placeholder,

        ].join(': ')}

        accessibilityState={{

          expanded,

          disabled: isDisabled,

        }}

        scaleTo={0.98}

        style={[

          styles.trigger,

          expanded &&
            styles.triggerExpanded,

          isDisabled &&
            styles.disabled,

        ]}

      >

        {!!selectedOption?.icon && (

          <AppIcon

            name={selectedOption.icon}

            size={19}

            color={colors.primary}

          />

        )}

        <AppText

          variant="body"

          color={

            selectedOption

              ? colors.textStrong

              : colors.textSecondary

          }

          style={styles.selectedText}

        >

          {selectedOption?.label ||
            placeholder}

        </AppText>

        <AppIcon

          name={

            expanded

              ? 'chevron-up'

              : 'chevron-down'

          }

          size={18}

          color={colors.textSecondary}

        />

      </AnimatedPressable>


      {/* OPCIONES */}

      {expanded && !isDisabled && (

        <AnimatedEntrance

          duration={180}

          offset={4}

        >

          <View style={styles.optionsContainer}>

            {safeOptions.map(option => {

              const selected =
                option.id === value;

              return (

                <AnimatedPressable

                  key={option.id}

                  disabled={!!option.disabled}

                  onPress={() =>
                    handleSelect(option)
                  }

                  accessibilityRole="radio"

                  accessibilityLabel={
                    option.label
                  }

                  accessibilityState={{

                    checked: selected,

                    disabled: !!option.disabled,

                  }}

                  scaleTo={0.98}

                  style={({ pressed }) => [

                    styles.option,

                    selected &&
                      styles.selectedOption,

                    pressed &&
                      styles.pressed,

                    option.disabled &&
                      styles.disabled,

                  ]}

                >

                  {!!option.icon && (

                    <AppIcon

                      name={option.icon}

                      size={19}

                      color={

                        selected

                          ? colors.primary

                          : colors.textSecondary

                      }

                    />

                  )}

                  <AppText

                    variant="body"

                    color={

                      selected

                        ? colors.primaryDark

                        : colors.textStrong

                    }

                    style={styles.optionText}

                  >

                    {option.label}

                  </AppText>

                  {selected && (

                    <AppIcon

                      name="checkmark"

                      size={18}

                      color={colors.primary}

                    />

                  )}

                </AnimatedPressable>

              );

            })}

          </View>

        </AnimatedEntrance>

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.xs,

  },

 label: {

  fontSize: 13,

  lineHeight: 19,

},
  trigger: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.sm,

    backgroundColor: colors.white,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

  },

  triggerExpanded: {

    borderColor: colors.primary,

  },

 selectedText: {

  flex: 1,

  minWidth: 0,

  fontSize: 14,

  lineHeight: 20,

},
  optionsContainer: {

    padding: 4,

    gap: 2,

    backgroundColor: colors.white,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.md,

  },

  option: {

    minHeight: 46,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    borderRadius: radius.sm,

  },

  selectedOption: {

    backgroundColor: colors.primarySoft,

  },

optionText: {

  flex: 1,

  minWidth: 0,

  fontSize: 14,

  lineHeight: 20,

},

  pressed: {

    backgroundColor:
      colors.surfaceSecondary,

  },

  disabled: {

    opacity: 0.5,

  },

});
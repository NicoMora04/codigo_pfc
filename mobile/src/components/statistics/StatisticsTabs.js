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
// PESTAÑAS DE NAVEGACIÓN ESTADÍSTICA
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsTabs({

  tabs = [],

  value,

  onChange,

  disabled = false,

  style,

}) {

  if (
    !Array.isArray(tabs) ||
    tabs.length === 0
  ) {
    return null;
  }


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {tabs.map(tab => {

        const selected =
          tab.id === value;

        const tabDisabled =
          disabled || !!tab.disabled;

        return (

          <AnimatedPressable

            key={tab.id}

            disabled={tabDisabled}

            onPress={() => {

              if (
                !selected &&
                typeof onChange === 'function'
              ) {

                onChange(tab.id);

              }

            }}

            accessibilityRole="tab"

            accessibilityLabel={tab.label}

            accessibilityState={{

              selected,

              disabled: tabDisabled,

            }}

            scaleTo={0.98}

            style={({ pressed }) => [

              styles.tab,

              pressed &&
                styles.pressed,

              tabDisabled &&
                styles.disabled,

            ]}

          >

            <View style={styles.tabContent}>

              {!!tab.icon && (

                <AppIcon

                  name={tab.icon}

                  size={17}

                  color={

                    selected

                      ? colors.primary

                      : colors.textSecondary

                  }

                />

              )}

              <AppText

                variant="body"

                align="center"

                color={

                  selected

                    ? colors.primaryDark

                    : colors.textSecondary

                }

                style={[

                  styles.label,

                  selected &&
                    styles.selectedLabel,

                ]}

              >

                {tab.label}

              </AppText>

            </View>


            {/* INDICADOR DE PESTAÑA ACTIVA */}

            <View

              style={[

                styles.indicator,

                selected &&
                  styles.selectedIndicator,

              ]}

            />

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

    width: '100%',

    flexDirection: 'row',

    backgroundColor: colors.white,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

    paddingHorizontal: spacing.md,

  },

  tab: {

    flex: 1,

    minWidth: 0,

    minHeight: 48,

    paddingTop: spacing.sm,

  },

  tabContent: {

    flex: 1,

    alignItems: 'center',

    justifyContent: 'center',

    paddingHorizontal: spacing.xxs,

    paddingBottom: spacing.sm,

    gap: 4,

  },

 label: {

  fontSize: 14,

  lineHeight: 20,

},

  selectedLabel: {

    fontWeight: '600',

  },

  indicator: {

    height: 3,

    width: '100%',

    backgroundColor: 'transparent',

    borderTopLeftRadius: 3,

    borderTopRightRadius: 3,

  },

  selectedIndicator: {

    backgroundColor: colors.primary,

  },

  pressed: {

    backgroundColor: colors.primarySoft,

  },

  disabled: {

    opacity: 0.5,

  },

});
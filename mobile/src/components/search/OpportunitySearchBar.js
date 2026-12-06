import React from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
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
  animationScale,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



// ======================================================
// BUSCADOR PRINCIPAL
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function OpportunitySearchBar({

  value = '',

  onChangeText,

  onSearch,

  onClear,

  onOpenFilters,

  activeFiltersCount = 0,

  filtersVisible = false,

  loading = false,

  showFiltersButton = true,

  placeholder = 'Buscar oportunidad',

  inputAccessibilityLabel =
    'Buscar oportunidades por título',

}) {

  return (

    <View style={styles.container}>

      <View style={styles.searchRow}>

        {/* =============================================
            CAMPO DE BÚSQUEDA
        ============================================= */}

        <View style={styles.inputContainer}>

          <AppIcon

            name="search-outline"

            size={21}

            color={colors.textSecondary}

          />


          <SwipeExcludedTextInput

            value={value}

            onChangeText={onChangeText}

            placeholder={placeholder}

            placeholderTextColor={
              colors.textSecondary
            }

            accessibilityLabel={
              inputAccessibilityLabel
            }

            autoCorrect={false}

            autoCapitalize="none"

            returnKeyType="search"

            onSubmitEditing={onSearch}

            submitBehavior="submit"

            style={styles.input}

          />


          {!!value && (

            <AnimatedPressable

              onPress={() => {

                if (typeof onClear === 'function') {

                  onClear();

                } else {

                  onChangeText?.('');

                }

              }}

              accessibilityRole="button"

              accessibilityLabel="Limpiar búsqueda"

              style={styles.clearButton}

            >

              <AppIcon

                name="close-circle"

                size={20}

                color={colors.textSecondary}

              />

            </AnimatedPressable>

          )}

        </View>


        {/* =============================================
            ACCESO A FILTROS AVANZADOS
        ============================================= */}

        {showFiltersButton && (

          <AnimatedPressable

            accessibilityRole="button"

            accessibilityLabel={

              `Filtros avanzados. ${activeFiltersCount} filtros activos`

            }

            accessibilityState={{

              expanded: filtersVisible,

              disabled: loading,

            }}

            disabled={loading}

            onPress={() => {

              Keyboard.dismiss();

              onOpenFilters?.();

            }}

            scaleTo={animationScale.buttonPressed}

            style={[

              styles.filterButton,

              (filtersVisible ||
                activeFiltersCount > 0) &&

                styles.filterButtonActive,

            ]}

          >

            <AppIcon

              name="options-outline"

              size={24}

              color={

                filtersVisible ||
                activeFiltersCount > 0

                  ? colors.white

                  : colors.primary

              }

            />


            {activeFiltersCount > 0 && (

              <View style={styles.filterBadge}>

                <AppText

                  variant="badge"

                  color={colors.primaryDark}

                  style={styles.filterBadgeText}

                >

                  {activeFiltersCount}

                </AppText>

              </View>

            )}

          </AnimatedPressable>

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

    marginBottom: spacing.md,

  },


  searchRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  inputContainer: {

    flex: 1,

    minWidth: 0,

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 50,

    paddingHorizontal: spacing.md,

    gap: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

  },


  input: {

    flex: 1,

    minWidth: 0,

    paddingVertical: 10,

    fontSize: 14,

    fontFamily: 'Inter_400Regular',

    color: colors.textStrong,

  },


  clearButton: {

    width: 32,

    height: 36,

    alignItems: 'center',

    justifyContent: 'center',

  },


  filterButton: {

    width: 50,

    height: 50,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

    alignItems: 'center',

    justifyContent: 'center',

  },


  filterButtonActive: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

  },


  filterBadge: {

    position: 'absolute',

    top: -5,

    right: -5,

    minWidth: 21,

    height: 21,

    paddingHorizontal: spacing.xxs,

    borderRadius: radius.full,

    backgroundColor: colors.accent,

    alignItems: 'center',

    justifyContent: 'center',

    borderWidth: 1,

    borderColor: colors.white,

  },


  filterBadgeText: {

    fontSize: 10,

  },

});
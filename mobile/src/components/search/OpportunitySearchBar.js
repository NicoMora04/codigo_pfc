import React, { useState } from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
  ActivityIndicator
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
  typography,
  dimensions,
  animationScale,
} from '../../theme';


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

  placeholder = 'Buscar por título',

  inputAccessibilityLabel =
    'Buscar oportunidades por título',

  searchAccessibilityLabel =
    'Buscar por título',

}) {

  const [focused, setFocused] =
    useState(false);


  const ejecutarBusqueda = () => {

    if (loading) {
      return;
    }

    Keyboard.dismiss();

    onSearch?.();

  };


  return (

    <View style={styles.container}>

      {/* BUSCADOR Y FILTROS */}

      <View style={styles.searchRow}>

        <View

          style={[

            styles.inputContainer,

            focused &&
              styles.inputFocused,

          ]}

        >

        


          <TextInput

            style={styles.input}

            value={value}

            onChangeText={onChangeText}

            placeholder={placeholder}

            placeholderTextColor={
              colors.textSecondary
            }

            accessibilityLabel={inputAccessibilityLabel}

            returnKeyType="search"

            onSubmitEditing={ejecutarBusqueda}

            onFocus={() => setFocused(true)}

            onBlur={() => setFocused(false)}

            autoCorrect={false}

            editable={!loading}

          />


          {value.length > 0 && (

            <AnimatedPressable

              accessibilityRole="button"

              accessibilityLabel="Borrar búsqueda"

              disabled={loading}

              onPress={onClear}

              scaleTo={animationScale.iconPressed}

              style={styles.clearButton}

            >

              <AppIcon

                name="close-circle"

                size={20}

                color={colors.textSecondary}

              />

            </AnimatedPressable>

          )}

          {/* EJECUTAR BÚSQUEDA POR TÍTULO */}

<AnimatedPressable

  accessibilityRole="button"

  accessibilityLabel={searchAccessibilityLabel}

  accessibilityState={{
    disabled: loading,
    busy: loading,
  }}

  disabled={loading}

  onPress={ejecutarBusqueda}

  scaleTo={animationScale.iconPressed}

  style={[
    styles.searchAction,
    loading && styles.searchActionLoading,
  ]}

>

  {loading ? (

    <ActivityIndicator
      size="small"
      color={colors.white}
    />

  ) : (

    <AppIcon
      name="search-outline"
      size={23}
      color={colors.white}
    />

  )}

</AnimatedPressable>

        </View>


        {/* ACCESO A FILTROS */}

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


      {/* EJECUTAR BÚSQUEDA */}

     

    </View>

  );

}


const styles = StyleSheet.create({

 container: {

  width: '100%',

  gap: spacing.sm,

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

  minHeight: dimensions.searchBarHeight,

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.button,

  backgroundColor: colors.white,

  paddingLeft: spacing.sm,

  paddingRight: spacing.xxs,

},

  inputFocused: {

    borderColor: colors.primary,

    backgroundColor: colors.white,

  },

  input: {

    flex: 1,

    minWidth: 0,

    minHeight: dimensions.searchBarHeight,

    fontSize: 14,

    color: colors.text,

    paddingVertical: spacing.xs,

    paddingRight: spacing.xs,

  },

 clearButton: {

  width: 48,

  minHeight: 48,

  alignItems: 'center',

  justifyContent: 'center',

},

  filterButton: {

    width: dimensions.searchBarHeight,

    height: dimensions.searchBarHeight,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.button,

    backgroundColor: colors.primarySoft,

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
  searchAction: {

  width: 40,

  minHeight: 40,

  borderRadius: radius.sm,

  backgroundColor: colors.primaryDark,

  alignItems: 'center',

  justifyContent: 'center',

},

searchActionLoading: {

  opacity: 0.7,

},

});
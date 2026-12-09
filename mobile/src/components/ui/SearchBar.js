import React, { useState } from 'react';

import {

  View,

  TextInput,

  StyleSheet,

} from 'react-native';

import AppText from './AppText';

import AppIcon from './AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {

  colors,

  typography,

  spacing,

  dimensions,

  componentRadius,

  shadows,

} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';


export default function SearchBar({

  mode = 'trigger',

  placeholder = 'Buscar oportunidades...',

  value = '',

  onChangeText,

  onPress,

  onSubmitEditing,

  onClear,

  onFilterPress,

  filtersActive = false,

  editable = true,

  autoFocus = false,

compact = false,

style,

inputStyle,

}) {

  const [focused, setFocused] = useState(false);

  const hasFilters =
    typeof onFilterPress === 'function';

  const hasValue =
    String(value ?? '').length > 0;

  const handleClear = () => {

    if (typeof onClear === 'function') {

      onClear();

    } else {

      onChangeText?.('');

    }

  };

const commonStyle = [

  styles.searchContainer,

  compact && styles.searchContainerCompact,

  focused && styles.focused,

];

  return (

    <View style={[styles.container, style]}>

      {mode === 'input' ? (

        <View style={commonStyle}>

          <AppIcon

           name="search-outline"

size={compact ? 20 : 23}

            color={
              focused
                ? colors.primary
                : colors.textSecondary
            }

          />

          <SwipeExcludedTextInput

            value={String(value ?? '')}

            onChangeText={onChangeText}

            placeholder={placeholder}

            placeholderTextColor={
              colors.textSecondary
            }

            accessibilityLabel={placeholder}

            editable={editable}

            autoFocus={autoFocus}

            returnKeyType="search"

            onSubmitEditing={onSubmitEditing}

            onFocus={() => setFocused(true)}

            onBlur={() => setFocused(false)}

            autoCorrect={false}

           style={[
  styles.input,
  compact && styles.inputCompact,
  inputStyle,
]}

          />

          {hasValue && editable && (

            <AnimatedPressable

              onPress={handleClear}

              accessibilityRole="button"

              accessibilityLabel="Limpiar búsqueda"

              style={[
  styles.clearButton,
  compact && styles.clearButtonCompact,
]}

            >

              <AppIcon

               name="close-circle"

size={compact ? 18 : 21}

                color={colors.textSecondary}

              />

            </AnimatedPressable>

          )}

        </View>

      ) : (

        <AnimatedPressable

          onPress={onPress}

          accessibilityRole="button"

          accessibilityLabel={placeholder}

          disabled={
            typeof onPress !== 'function'
          }

          style={commonStyle}

        >

          <AppIcon

            name="search-outline"

size={compact ? 20 : 23}
            color={colors.primary}

          />

          <AppText

            variant="body"

            color={colors.textSecondary}

            style={styles.placeholder}

          >

            {placeholder}

          </AppText>

        </AnimatedPressable>

      )}

      {hasFilters && (

        <AnimatedPressable

          onPress={onFilterPress}

          accessibilityRole="button"

          accessibilityLabel={
            filtersActive
              ? 'Abrir filtros. Hay filtros activos'
              : 'Abrir filtros de búsqueda'
          }

          style={[

            styles.filterButton,

            filtersActive &&
              styles.filterButtonActive,

          ]}

        >

          <AppIcon

            name="options-outline"

            size={24}

            color={

              filtersActive

                ? colors.white

                : colors.primary

            }

          />

          {filtersActive && (

            <View style={styles.filterIndicator} />

          )}

        </AnimatedPressable>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },

  searchContainer: {

    flex: 1,

    minHeight: dimensions.searchBarHeight,

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surface,

    borderColor: colors.border,

    borderWidth: 1,

    borderRadius: componentRadius.searchBar,

    paddingHorizontal: spacing.md,

    paddingVertical: spacing.xs,

    gap: spacing.sm,

    ...shadows.subtle,

  },

  focused: {

    borderColor: colors.primary,

  },

  placeholder: {

    flex: 1,

  },

  input: {

    flex: 1,

    ...typography.body,

    color: colors.text,

    paddingVertical: spacing.xs,

    paddingHorizontal: 0,

    minHeight: 36,

  },

  clearButton: {

    minWidth: dimensions.minTouchTarget,

    minHeight: dimensions.minTouchTarget,

    alignItems: 'center',

    justifyContent: 'center',

    marginRight: -spacing.xs,

  },

  filterButton: {

    width: dimensions.searchBarHeight,

    minHeight: dimensions.searchBarHeight,

    backgroundColor: colors.primarySoft,

    borderRadius: componentRadius.searchBar,

    alignItems: 'center',

    justifyContent: 'center',

    position: 'relative',

  },

  filterButtonActive: {

    backgroundColor: colors.primary,

  },

  filterIndicator: {

    position: 'absolute',

    top: 8,

    right: 8,

    width: 8,

    height: 8,

    borderRadius: 4,

    backgroundColor: colors.accent,

  },
  searchContainerCompact: {
  minHeight: 48,
  paddingHorizontal: 12,
  paddingVertical: 0,
  gap: 8,
  borderRadius: 12,
},

inputCompact: {
  fontSize: 14,
  lineHeight: 20,
  minHeight: 44,
  paddingVertical: 0,
},

clearButtonCompact: {
  minWidth: 44,
  minHeight: 44,
  marginRight: -6,
},

});
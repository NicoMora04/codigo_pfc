import React, { useState } from 'react';

import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
} from 'react-native';

import {
  AppText,
} from '../ui';

import FilterChip from './FilterChip';

import {
  colors,
  spacing,
  radius,
  dimensions,
} from '../../theme';
import { SwipeExcludedTextInput } from '../navigation/SwipeGestureExclusion';



const RADIOS_RAPIDOS = [5, 10, 25, 50];


export default function RadiusSelector({

  value = '',
  onChange,

  description =
    'Elegí hasta qué distancia querés explorar oportunidades.',

}) {

  const [focused, setFocused] =
    useState(false);

  const radioNumerico = Number(
    String(value).replace(',', '.')
  );

  const radioValido =
    Number.isFinite(radioNumerico) &&
    radioNumerico > 0;


  return (

    <View style={styles.container}>

      <AppText
        variant="bodyMedium"
        color={colors.textStrong}
      >
        Radio de búsqueda
      </AppText>


      <AppText
        variant="secondary"
        color={colors.textSecondary}
      >
        {description}
      </AppText>


      <View style={styles.options}>

        {RADIOS_RAPIDOS.map(radio => (

          <View
            key={radio}
            style={styles.option}
          >

            <FilterChip

              label={`${radio} km`}

              selected={
                radioValido &&
                radioNumerico === radio
              }

              onPress={() => {

                Keyboard.dismiss();

                onChange?.(String(radio));

              }}

            />

          </View>

        ))}

      </View>


      <AppText
        variant="label"
        color={colors.textSecondary}
      >
        Radio personalizado
      </AppText>


      <View style={[

        styles.inputContainer,

        focused && styles.inputFocused,

      ]}>

        <SwipeExcludedTextInput

          value={String(value)}

          onChangeText={onChange}

          keyboardType="decimal-pad"

          placeholder="Ej. 15"

          placeholderTextColor={
            colors.textSecondary
          }

          accessibilityLabel={
            'Radio de búsqueda personalizado en kilómetros'
          }

          onFocus={() => setFocused(true)}

          onBlur={() => setFocused(false)}

          style={styles.input}

        />


        <AppText
          variant="bodyMedium"
          color={colors.textSecondary}
        >
          km
        </AppText>

      </View>


      {String(value).trim() !== '' &&
        !radioValido && (

          <AppText
            variant="caption"
            color={colors.error}
          >
            Ingresá una distancia mayor a 0 km.
          </AppText>

        )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
    marginTop: spacing.lg,
    gap: spacing.xs,
  },

  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.xs,
    marginVertical: spacing.xs,
  },

  option: {
    width: '48%',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: dimensions.inputHeight,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    backgroundColor: colors.white,
  },

  inputFocused: {
    borderColor: colors.primary,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: dimensions.inputHeight,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: colors.text,
  },

});
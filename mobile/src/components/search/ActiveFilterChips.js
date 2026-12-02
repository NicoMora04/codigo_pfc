import React from 'react';

import {
  View,
  StyleSheet,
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
import AnimatedEntrance
  from '../motion/AnimatedEntrance';


// ======================================================
// CHIP DE FILTRO APLICADO
// ======================================================

function ActiveFilterChip({

  label,
  icon,

  color = colors.primary,
  backgroundColor = colors.primarySoft,

  onRemove,
  disabled = false,

}) {

  const puedeEliminar =
    typeof onRemove === 'function';

  return (

    <View

      style={[
        styles.chip,
        {
          backgroundColor,
        },
      ]}

    >

      <AppIcon
        name={icon}
        size={17}
        color={color}
      />

      <AppText

        variant="label"

        color={color}

        style={styles.chipText}

      >

        {label}

      </AppText>


      {puedeEliminar && (

        <AnimatedPressable

          accessibilityRole="button"

          accessibilityLabel={
            `Quitar filtro: ${label}`
          }

          accessibilityState={{
            disabled,
          }}

          disabled={disabled}

          onPress={onRemove}

          scaleTo={animationScale.iconPressed}

          style={[
  styles.removeButton,
  disabled && styles.removeButtonDisabled,
]}

        >

          <AppIcon
            name="close-outline"
            size={19}
            color={color}
          />

        </AnimatedPressable>

      )}

    </View>

  );

}


// ======================================================
// CONTENEDOR DE FILTROS APLICADOS
// ======================================================

export default function ActiveFilterChips({

  filtros = [],

  onRemove,

  loading = false,

}) {

  if (
    !Array.isArray(filtros) ||
    filtros.length === 0
  ) {

    return null;

  }


  return (

    <View style={styles.container}>

      <AppText

        variant="bodyMedium"

        color={colors.textStrong}

        accessibilityRole="header"

      >

        Filtros aplicados

      </AppText>


      <View style={styles.chipsContainer}>

        {filtros.map((filtro, index) => (

  <AnimatedEntrance

    key={filtro.id}

    index={index}

    duration={220}

    offset={8}

    style={styles.animatedChip}

  >

    <ActiveFilterChip

      label={filtro.label}

      icon={filtro.icon}

      color={filtro.color}

      backgroundColor={
        filtro.backgroundColor
      }

      disabled={loading}

      onRemove={

        typeof onRemove === 'function'

          ? () => onRemove(filtro.id)

          : undefined

      }

    />

  </AnimatedEntrance>

))}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },

  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    alignItems: 'center',
  },

 chip: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xxs,

  minHeight: 48,
  maxWidth: '100%',

  paddingLeft: spacing.sm,
  paddingRight: spacing.xxs,

  borderRadius: radius.md,
},

  chipText: {
    flexShrink: 1,
    fontSize: 12,
    lineHeight: 17,
  },

  removeButton: {
    width: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonDisabled: {
  opacity: 0.4,
},
animatedChip: {
  maxWidth: '100%',
  flexShrink: 1,
},

});
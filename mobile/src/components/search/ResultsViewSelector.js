import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Animated,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
  animationDuration,
  animationEasing,
  animationScale,
} from '../../theme';


// ======================================================
// MODALIDADES DISPONIBLES
// ======================================================

const opciones = [

  {
    value: 'MAPA',
    label: 'Mapa',
    icon: 'map-outline',
    activeIcon: 'map',
  },

  {
    value: 'LISTADO',
    label: 'Listado',
    icon: 'grid-outline',
    activeIcon: 'grid',
  },

];

// ======================================================
// SELECTOR DE VISUALIZACIÓN
// ======================================================

export default function ResultsViewSelector({

  value = 'MAPA',

  onChange,

  disabled = false,

  style,

}) {

  const reduceMotion = useReducedMotion();

  const [anchoContenedor, setAnchoContenedor] =
    useState(0);


  const progreso = useRef(

    new Animated.Value(
      value === 'LISTADO' ? 1 : 0
    )

  ).current;


  useEffect(() => {

    const destino =
      value === 'LISTADO' ? 1 : 0;

    progreso.stopAnimation();

    if (reduceMotion) {

      progreso.setValue(destino);

      return;

    }

    const animacion = Animated.timing(

      progreso,

      {
        toValue: destino,
        duration: animationDuration.selection,
        easing: animationEasing.standard,
        useNativeDriver: true,
      }

    );

    animacion.start();

    return () => animacion.stop();

  }, [
    value,
    reduceMotion,
    progreso,
  ]);


  const anchoOpcion = Math.max(

    0,

    (anchoContenedor - spacing.xxs * 2) / 2

  );


  const desplazamiento = progreso.interpolate({

    inputRange: [0, 1],

    outputRange: [0, anchoOpcion],

  });


  return (

    <View

      accessibilityRole="tablist"

      onLayout={event => {

        setAnchoContenedor(
          event.nativeEvent.layout.width
        );

      }}

      style={[
        styles.container,
        style,
      ]}

    >

      {anchoOpcion > 0 && (

        <Animated.View

          pointerEvents="none"

          style={[

            styles.indicator,

            {
              width: anchoOpcion,

              transform: [
                {
                  translateX: desplazamiento,
                },
              ],
            },

          ]}

        />

      )}


      {opciones.map(opcion => {

        const activo =
          value === opcion.value;


        return (

          <AnimatedPressable

            key={opcion.value}

            accessibilityRole="tab"

            accessibilityLabel={
              `Ver resultados en ${opcion.label.toLowerCase()}`
            }

            accessibilityState={{
              selected: activo,
              disabled,
            }}

            disabled={disabled}

            onPress={() => {

              if (!activo) {

                onChange?.(opcion.value);

              }

            }}

            scaleTo={animationScale.buttonPressed}

            style={styles.option}

          >

            <AppIcon

              name={
                activo
                  ? opcion.activeIcon
                  : opcion.icon
              }

              size={21}

              color={
                activo
                  ? colors.primaryDark
                  : colors.textSecondary
              }

            />


            <AppText

              variant="bodyMedium"

              color={
                activo
                  ? colors.primaryDark
                  : colors.textSecondary
              }

              style={styles.label}

            >

              {opcion.label}

            </AppText>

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
    position: 'relative',
    flexDirection: 'row',
    width: '100%',
    padding: spacing.xxs,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.button,
    marginBottom: spacing.md,
  },

  indicator: {
    position: 'absolute',
    top: spacing.xxs,
    bottom: spacing.xxs,
    left: spacing.xxs,

    backgroundColor: colors.white,
    borderRadius: radius.md,

    elevation: 2,

    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: {
      width: 0,
      height: 1,
    },
  },

  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,

    minHeight: 48,

    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,

    borderRadius: radius.md,
  },

  label: {
    flexShrink: 1,
  },

});
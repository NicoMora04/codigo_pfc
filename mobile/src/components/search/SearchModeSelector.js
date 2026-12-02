import React, {
  useLayoutEffect,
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
// OPCIONES DE BÚSQUEDA
// ======================================================

const opciones = [

  {

    id: 'OPORTUNIDADES',

    label: 'Oportunidades',

    icon: 'compass-outline',

    activeIcon: 'compass',

  },

  {

    id: 'ORGANIZACIONES',

    label: 'Organizaciones',

    icon: 'people-outline',

    activeIcon: 'people',

  },

];


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function SearchModeSelector({

  modoBusqueda,

  onCambiarModo,

}) {

  const reduceMotion = useReducedMotion();

  const [anchoContenedor, setAnchoContenedor] =
    useState(0);


  const indiceActivo =

    modoBusqueda === 'ORGANIZACIONES'
      ? 1
      : 0;


  const progress = useRef(

    new Animated.Value(indiceActivo)

  ).current;


  const anchoInterior = Math.max(

    0,

    anchoContenedor - spacing.xxs * 2

  );


  const anchoOpcion = anchoInterior / 2;


  // ====================================================
  // ANIMACIÓN DEL SELECTOR
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (reduceMotion) {

      progress.setValue(indiceActivo);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: indiceActivo,

        duration: animationDuration.tab,

        easing: animationEasing.standard,

        useNativeDriver: true,

        isInteraction: false,

      }

    );

    animation.start();

    return () => {

      animation.stop();

    };

  }, [

    indiceActivo,

    reduceMotion,

    progress,

  ]);


  const desplazamiento = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [0, anchoOpcion],

  });


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      accessibilityRole="tablist"

      onLayout={(event) => {

        const ancho =
          event.nativeEvent.layout.width;

        setAnchoContenedor(actual =>

          actual === ancho
            ? actual
            : ancho

        );

      }}

      style={styles.container}

    >

      {/* INDICADOR DESLIZANTE */}

      {anchoOpcion > 0 && (

        <Animated.View

          pointerEvents="none"

          style={[

            styles.activeIndicator,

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


      {/* OPCIONES */}

      {opciones.map((opcion) => {

        const activa =
          modoBusqueda === opcion.id;

        return (

          <AnimatedPressable

            key={opcion.id}

            accessibilityRole="tab"

            accessibilityLabel={opcion.label}

            accessibilityState={{

              selected: activa,

            }}

            disabled={
              typeof onCambiarModo !== 'function'
            }

            onPress={() => {

              if (!activa) {

                onCambiarModo?.(opcion.id);

              }

            }}

            scaleTo={animationScale.buttonPressed}

            style={styles.option}

          >

            <AppIcon

              name={
                activa
                  ? opcion.activeIcon
                  : opcion.icon
              }

              size={20}

              color={
                activa
                  ? colors.primary
                  : colors.textSecondary
              }

            />

            <AppText

              variant={
                activa
                  ? 'navigationActive'
                  : 'navigation'
              }

              color={
                activa
                  ? colors.primary
                  : colors.textSecondary
              }

              align="center"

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


const styles = StyleSheet.create({

  container: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'stretch',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    padding: spacing.xxs,

    marginBottom: spacing.xl,

  },

  activeIndicator: {

    position: 'absolute',

    top: spacing.xxs,

    bottom: spacing.xxs,

    left: spacing.xxs,

    backgroundColor: colors.white,

    borderRadius: radius.md,

  },

  option: {

    flex: 1,

    minWidth: 0,

    minHeight: 52,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xs,

  },

  label: {

    flexShrink: 1,

    fontSize: 12,

    lineHeight: 17,

  },

});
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
// SECCIONES PRINCIPALES DE BÚSQUEDA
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
// NAVEGACIÓN PRINCIPAL DE BÚSQUEDA
// MEJORAS UI/UX - ACTIVIDAD 2.1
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


  const anchoOpcion =
    anchoContenedor / opciones.length;

const margenIndicador = 0;

const anchoIndicador = anchoOpcion;



  // ====================================================
  // ANIMACIÓN DEL INDICADOR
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

    return () => animation.stop();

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

      style={styles.container}

      onLayout={event => {

        const ancho =
          event.nativeEvent.layout.width;

        setAnchoContenedor(actual =>

          actual === ancho
            ? actual
            : ancho

        );

      }}

    >

      {/* SECCIONES */}

      {opciones.map(opcion => {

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

            style={[
              styles.option,

              activa && styles.optionActive,

            ]}

          >

            <AppIcon

              name={
                activa
                  ? opcion.activeIcon
                  : opcion.icon
              }

              size={22}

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
                  ? colors.primaryDark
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


      {/* INDICADOR ANIMADO DE SECCIÓN ACTIVA */}

      {anchoIndicador > 0 && (

        <Animated.View

          pointerEvents="none"

          style={[

            styles.activeIndicator,

            {
              left: margenIndicador,

              width: anchoIndicador,

              transform: [
                {
                  translateX: desplazamiento,
                },
              ],
            },

          ]}

        />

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

    flexDirection: 'row',

    alignItems: 'stretch',

    backgroundColor: colors.white,

    borderBottomWidth: 1,

    borderBottomColor: colors.border,

    position: 'relative',

    marginBottom: spacing.md,

  },

  option: {

    flex: 1,

    minWidth: 0,

    minHeight: 60,

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.xs,

    paddingTop: spacing.xs,

    paddingBottom: spacing.sm,

  },

  optionActive: {

    backgroundColor: colors.white,

  },

  label: {

    flexShrink: 1,

    fontSize: 13,

    lineHeight: 18,

  },

  activeIndicator: {

    position: 'absolute',

    bottom: 0,

    height: 3,

    backgroundColor: colors.primary,

    zIndex: 2,

  },

});
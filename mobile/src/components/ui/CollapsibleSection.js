import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Animated,
  Easing,
  StyleSheet,
} from 'react-native';

import AppText from './AppText';
import AppIcon from './AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// SECCIÓN DESPLEGABLE ANIMADA
// ======================================================

export default function CollapsibleSection({

  title,

  value,

  icon,

  expanded = false,

  onToggle,

  children,

  style,

}) {

  const reducedMotion = useReducedMotion();

  const [contentHeight, setContentHeight] =
    useState(0);

  const [renderContent, setRenderContent] =
    useState(expanded);

  const progress = useRef(
    new Animated.Value(expanded ? 1 : 0)
  ).current;


  // ====================================================
  // MONTAR CONTENIDO AL ABRIR
  // ====================================================

  useEffect(() => {

    if (expanded) {

      setRenderContent(true);

    }

  }, [expanded]);


  // ====================================================
  // ANIMACIÓN DE APERTURA Y CIERRE
  // ====================================================

  useEffect(() => {

    progress.stopAnimation();

    if (reducedMotion) {

      progress.setValue(expanded ? 1 : 0);

      if (!expanded) {

        setRenderContent(false);

      }

      return;

    }


    // Esperar a que el contenido esté disponible.

    if (
      expanded &&
      (!renderContent || contentHeight <= 0)
    ) {

      return;

    }


    const animation = Animated.timing(

      progress,

      {

        toValue: expanded ? 1 : 0,

        duration: expanded ? 280 : 240,

        easing: Easing.inOut(Easing.cubic),

        useNativeDriver: false,

        isInteraction: false,

      }

    );


    animation.start(({ finished }) => {

      if (finished && !expanded) {

        setRenderContent(false);

      }

    });


    return () => {

      animation.stop();

    };

  }, [

    expanded,

    reducedMotion,

    renderContent,

    contentHeight,

    progress,

  ]);


  // ====================================================
  // MEDIR CONTENIDO
  // ====================================================

  const medirContenido = event => {

    const altura = Math.ceil(

      event.nativeEvent.layout.height

    );

    if (altura > 0) {

      setContentHeight(actual =>

        actual === altura
          ? actual
          : altura

      );

    }

  };


  // ====================================================
  // PROPIEDADES ANIMADAS
  // ====================================================

  const animatedHeight = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [0, contentHeight],

    extrapolate: 'clamp',

  });


  const animatedOpacity = progress.interpolate({

    inputRange: [0, 0.25, 1],

    outputRange: [0, 0, 1],

    extrapolate: 'clamp',

  });


  const animatedRotation = progress.interpolate({

    inputRange: [0, 1],

    outputRange: ['0deg', '180deg'],

  });


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {/* ENCABEZADO */}

      <AnimatedPressable

        scaleTo={1}

        onPress={onToggle}

        accessibilityRole="button"

        accessibilityState={{ expanded }}

        accessibilityLabel={

          `${title}, ${value ?? 'No disponible'}`

        }

        style={styles.header}

      >

        <View style={styles.iconContainer}>

          <AppIcon

            name={icon}

            size={21}

            color={colors.primary}

          />

        </View>


        <AppText

          variant="body"

          color={colors.textStrong}

          style={styles.title}

        >

          {title}

        </AppText>


        <AppText

          variant="body"

          color={colors.primaryDark}

          style={styles.value}

        >

          {value ?? '—'}

        </AppText>


        {/* FLECHA ANIMADA */}

        <Animated.View

          style={{

            transform: [

              { rotate: animatedRotation },

            ],

          }}

        >

          <AppIcon

            name="chevron-down"

            size={19}

            color={colors.textSecondary}

          />

        </Animated.View>

      </AnimatedPressable>


      {/* CONTENIDO ANIMADO */}

      {(expanded || renderContent) && (

        <Animated.View

          pointerEvents={
            expanded ? 'auto' : 'none'
          }

          importantForAccessibility={

            expanded

              ? 'auto'

              : 'no-hide-descendants'

          }

          style={[

            styles.animatedContainer,

            reducedMotion

              ? {

                  height: expanded
                    ? undefined
                    : 0,

                  opacity: expanded ? 1 : 0,

                }

              : {

                  height: animatedHeight,

                  opacity: animatedOpacity,

                },

          ]}

        >

          <View

            onLayout={medirContenido}

            style={[

              styles.content,

              !reducedMotion &&
                styles.measuredContent,

            ]}

          >

            {children}

          </View>

        </Animated.View>

      )}


      <View style={styles.divider} />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

  header: {

    minHeight: 64,

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.sm,

  },

  iconContainer: {

    width: 38,

    height: 38,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  title: {

    flex: 1,

    minWidth: 0,

    fontFamily: 'Inter_600SemiBold',

  },

  value: {

    fontSize: 18,

    lineHeight: 24,

    fontFamily: 'Inter_600SemiBold',

  },

  animatedContainer: {

    width: '100%',

    overflow: 'hidden',

  },

  content: {

    width: '100%',

    paddingTop: spacing.xs,

    paddingBottom: spacing.sm,

  },

  measuredContent: {

    position: 'absolute',

    top: 0,

    left: 0,

    right: 0,

  },

  divider: {

    height: 1,

    backgroundColor: colors.divider,

  },

});
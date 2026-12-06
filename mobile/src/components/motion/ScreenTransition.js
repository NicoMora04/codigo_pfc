import React, {
  useContext,
  useLayoutEffect,
  useRef,
} from 'react';

import {
  Animated,
  StyleSheet,
} from 'react-native';

import { TabMotionContext } from './TabMotionContext';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  animationDuration,
  animationEasing,
  animationOffset,
} from '../../theme';


export default function ScreenTransition({

  children,
  transitionKey,
  enabled = true,
  duration = animationDuration.screen,
  offset = animationOffset.content,
  direction = 'up',
  style,

}) {

  const reduceMotion = useReducedMotion();
  const returningToTab = useContext(TabMotionContext).revisit;

  const progress = useRef(
    new Animated.Value(1)
  ).current;


  // ====================================================
  // ANIMACIÓN DE ENTRADA
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (!enabled || reduceMotion || returningToTab) {

      progress.setValue(1);

      return;

    }

    progress.setValue(0);

    const animation = Animated.timing(
      progress,
      {

        toValue: 1,

        duration,

        easing: animationEasing.entrance,

        useNativeDriver: true,

        isInteraction: false,

      }
    );

    animation.start();

    return () => {

      animation.stop();

    };

  }, [
    transitionKey,
    enabled,
    reduceMotion,
    returningToTab,
    duration,
    progress,
  ]);


  // ====================================================
  // DESPLAZAMIENTOS
  // ====================================================

  const translateY = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [

      direction === 'up'
        ? offset
        : direction === 'down'
          ? -offset
          : 0,

      0,

    ],

  });


  const translateX = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [

      direction === 'left'
        ? offset
        : direction === 'right'
          ? -offset
          : 0,

      0,

    ],

  });


  return (

    <Animated.View

      style={[

        styles.container,

        style,

        {

          opacity: progress,

          transform: [

            { translateX },

            { translateY },

          ],

        },

      ]}

    >

      {children}

    </Animated.View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

});
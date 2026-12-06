import React, {
  useLayoutEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  Easing,
  StyleSheet,
} from 'react-native';

import { TabMotionContext } from '../motion/TabMotionContext';
import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
} from '../../theme';


// ======================================================
// BARRA ESTADÍSTICA ANIMADA REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsProgressBar({

  percentage,

  color = colors.primary,

  height = 8,

  animated = true,

  style,

}) {

  const reducedMotion =
    useReducedMotion();
  const returningToTab = React.useContext(TabMotionContext).revisit;

  const progress = useRef(
    new Animated.Value(0)
  ).current;


  // ====================================================
  // VALIDACIÓN
  // ====================================================

  const validPercentage =

    typeof percentage === 'number' &&

    Number.isFinite(percentage) &&

    percentage >= 0 &&

    percentage <= 100;

  const targetValue =
    validPercentage ? percentage : 0;


  // ====================================================
  // ANIMACIÓN
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (
      reducedMotion ||
      returningToTab ||
      !animated ||
      !validPercentage
    ) {

      progress.setValue(targetValue);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: targetValue,

        duration: 650,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

        isInteraction: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [

    targetValue,

    validPercentage,

    reducedMotion,
    returningToTab,

    animated,

    progress,

  ]);


  const animatedWidth =
    progress.interpolate({

      inputRange: [0, 100],

      outputRange: ['0%', '100%'],

      extrapolate: 'clamp',

    });


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      accessible={false}

      accessibilityElementsHidden

      importantForAccessibility="no-hide-descendants"

      style={[

        styles.track,

        {
          height,
          borderRadius: height / 2,
        },

        style,

      ]}

    >

      <Animated.View

        style={[

          styles.fill,

          {

            width: animatedWidth,

            backgroundColor: color,

            borderRadius: height / 2,

          },

        ]}

      />

    </View>

  );

}


const styles = StyleSheet.create({

  track: {

    width: '100%',

    backgroundColor:
      colors.surfaceSecondary,

    overflow: 'hidden',

  },

  fill: {

    height: '100%',

  },

});
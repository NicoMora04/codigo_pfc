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
  animationStagger,
} from '../../theme';


export default function AnimatedEntrance({

  children,

  index = 0,

  enabled = true,

  duration = animationDuration.screen,

  offset = animationOffset.content,

  style,

}) {

  const reduceMotion = useReducedMotion();
  const returningToTab = useContext(TabMotionContext).revisit;

  const progress = useRef(
    new Animated.Value(1)
  ).current;


  const safeIndex = Math.max(

    0,

    Math.min(

      Number(index) || 0,

      animationStagger.maxAnimatedItems - 1

    )

  );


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

        delay:
          safeIndex * animationStagger.delay,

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
    enabled,
    reduceMotion,
    returningToTab,
    duration,
    safeIndex,
    progress,
  ]);


  const translateY = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [
      offset,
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
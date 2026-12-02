import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Animated,
  Pressable,
} from 'react-native';

import {
  animationDuration,
  animationEasing,
  animationScale,
} from '../../theme';

import useReducedMotion
  from '../../hooks/useReducedMotion';

const AnimatedPressableBase =
  Animated.createAnimatedComponent(Pressable);

export default function AnimatedPressable({

  children,

  style,

  onPress,

  onPressIn,

  onPressOut,

  disabled = false,

  scaleTo = animationScale.buttonPressed,

  duration = animationDuration.press,

  ...rest

}) {

  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const [pressed, setPressed] =
    useState(false);

  const reduceMotion =
    useReducedMotion();

  useEffect(() => {

    if (reduceMotion || disabled) {

      scale.stopAnimation();

      scale.setValue(1);

      setPressed(false);

    }

    return () => {

      scale.stopAnimation();

    };

  }, [reduceMotion, disabled, scale]);


  const animateScale = (value) => {

    scale.stopAnimation();

    if (reduceMotion || disabled) {

      scale.setValue(1);

      return;

    }

    Animated.timing(scale, {

      toValue: value,

      duration,

      easing: animationEasing.standard,

      useNativeDriver: true,

    }).start();

  };


  const handlePressIn = (event) => {

    setPressed(true);

    animateScale(scaleTo);

    onPressIn?.(event);

  };


  const handlePressOut = (event) => {

    setPressed(false);

    animateScale(1);

    onPressOut?.(event);

  };


  const resolvedStyle =

    typeof style === 'function'

      ? style({ pressed })

      : style;


  return (

    <AnimatedPressableBase

      {...rest}

      disabled={disabled}

      onPress={onPress}

      onPressIn={handlePressIn}

      onPressOut={handlePressOut}

      style={[

        resolvedStyle,

        {
          transform: [
            { scale },
          ],
        },

      ]}

    >

      {children}

    </AnimatedPressableBase>

  );

}
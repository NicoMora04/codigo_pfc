import React, {
  useLayoutEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  StyleSheet,
} from 'react-native';

import {
  AppIcon,
} from '../ui';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  radius,
  animationEasing,
  animationSpring,
} from '../../theme';


export default function SuccessAnimation({

  active = true,

  size = 88,

  style,

}) {

  const reduceMotion = useReducedMotion();

  const circleScale = useRef(
    new Animated.Value(1)
  ).current;

  const circleOpacity = useRef(
    new Animated.Value(1)
  ).current;

  const iconScale = useRef(
    new Animated.Value(1)
  ).current;

  const iconOpacity = useRef(
    new Animated.Value(1)
  ).current;


  // ====================================================
  // ANIMACIÓN DE CONFIRMACIÓN
  // ====================================================

  useLayoutEffect(() => {

    circleScale.stopAnimation();
    circleOpacity.stopAnimation();

    iconScale.stopAnimation();
    iconOpacity.stopAnimation();


    if (!active || reduceMotion) {

      circleScale.setValue(1);
      circleOpacity.setValue(1);

      iconScale.setValue(1);
      iconOpacity.setValue(1);

      return;

    }


    // ESTADO INICIAL

    circleScale.setValue(0.65);

    circleOpacity.setValue(0);

    iconScale.setValue(0.5);

    iconOpacity.setValue(0);


    // ANIMACIÓN DEL CÍRCULO

    const circleAnimation = Animated.parallel([

      Animated.spring(

        circleScale,

        {

          toValue: 1,

          ...animationSpring.gentle,

          useNativeDriver: true,

          isInteraction: false,

        }

      ),

      Animated.timing(

        circleOpacity,

        {

          toValue: 1,

          duration: 200,

          easing: animationEasing.entrance,

          useNativeDriver: true,

          isInteraction: false,

        }

      ),

    ]);


    // ANIMACIÓN DEL ICONO

    const iconAnimation = Animated.parallel([

      Animated.spring(

        iconScale,

        {

          toValue: 1,

          ...animationSpring.responsive,

          useNativeDriver: true,

          isInteraction: false,

        }

      ),

      Animated.timing(

        iconOpacity,

        {

          toValue: 1,

          duration: 180,

          easing: animationEasing.entrance,

          useNativeDriver: true,

          isInteraction: false,

        }

      ),

    ]);


    // EJECUCIÓN ESCALONADA

    const animation = Animated.stagger(

      100,

      [

        circleAnimation,

        iconAnimation,

      ]

    );


    animation.start();


    return () => {

      animation.stop();

    };

  }, [

    active,

    reduceMotion,

    circleScale,

    circleOpacity,

    iconScale,

    iconOpacity,

  ]);


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      accessible

      accessibilityLabel="Operación realizada correctamente"

      style={[

        styles.container,

        {

          width: size,

          height: size,

        },

        style,

      ]}

    >

      <Animated.View

        style={[

          styles.outerCircle,

          {

            opacity: circleOpacity,

            transform: [

              { scale: circleScale },

            ],

          },

        ]}

      />


      <Animated.View

        style={[

          styles.innerCircle,

          {

            width: size * 0.72,

            height: size * 0.72,

            opacity: iconOpacity,

            transform: [

              { scale: iconScale },

            ],

          },

        ]}

      >

        <AppIcon

          name="checkmark"

          size={size * 0.42}

          color={colors.white}

        />

      </Animated.View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    alignItems: 'center',

    justifyContent: 'center',

  },

  outerCircle: {

    ...StyleSheet.absoluteFillObject,

    backgroundColor: colors.successSoft,

    borderRadius: radius.full,

  },

  innerCircle: {

    backgroundColor: colors.success,

    borderRadius: radius.full,

    alignItems: 'center',

    justifyContent: 'center',

  },

});
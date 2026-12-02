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


export default function BottomNavItem({

  label,

  icon,

  activeIcon,

  active = false,

  onPress,

  disabled = false,

}) {

  const reduceMotion = useReducedMotion();

  const progress = useRef(

    new Animated.Value(active ? 1 : 0)

  ).current;


  // ====================================================
  // ANIMACIÓN DEL INDICADOR DE SELECCIÓN
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (reduceMotion) {

      progress.setValue(active ? 1 : 0);

      return;

    }

    const animation = Animated.timing(

      progress,

      {

        toValue: active ? 1 : 0,

        duration: animationDuration.selection,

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

    active,

    reduceMotion,

    progress,

  ]);


  const indicatorScale = progress.interpolate({

    inputRange: [0, 1],

    outputRange: [0.75, 1],

  });


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <AnimatedPressable

      accessibilityRole="tab"

      accessibilityLabel={label}

      accessibilityState={{

        selected: active,

        disabled,

      }}

      disabled={disabled}

      onPress={onPress}

      scaleTo={animationScale.iconPressed}

      style={[

        styles.item,

        disabled && styles.disabled,

      ]}

    >

      {/* CONTENEDOR DEL ICONO */}

      <View style={styles.iconContainer}>

        {/* INDICADOR ANIMADO */}

        <Animated.View

          pointerEvents="none"

          style={[

            styles.activeIndicator,

            {

              opacity: progress,

              transform: [

                { scale: indicatorScale },

              ],

            },

          ]}

        />


        {/* ICONO */}

        <AppIcon

          name={
            active
              ? activeIcon || icon
              : icon
          }

          size={24}

          color={
            active
              ? colors.primary
              : colors.textSecondary
          }

        />

      </View>


      {/* ETIQUETA */}

     <AppText

  variant={
    active
      ? 'navigationActive'
      : 'navigation'
  }

  color={
    active
      ? colors.primary
      : colors.textSecondary
  }

  align="center"

  numberOfLines={1}

  adjustsFontSizeToFit

  minimumFontScale={0.85}

  style={styles.label}

>

  {label}

</AppText>

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  item: {

    flex: 1,

    minWidth: 0,

    minHeight: 60,

    alignItems: 'center',

    justifyContent: 'flex-start',

    paddingHorizontal: 0,

    paddingVertical: spacing.xxs,

  },

  iconContainer: {

    width: '100%',

    maxWidth: 56,

    height: 34,

    alignItems: 'center',

    justifyContent: 'center',

  },

  activeIndicator: {

    ...StyleSheet.absoluteFillObject,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.full,

  },

 label: {

  width: '100%',

  marginTop: spacing.xxs,

  fontSize: 10,

  lineHeight: 14,

  textAlign: 'center',

},

  disabled: {

    opacity: 0.5,

  },

});
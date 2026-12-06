import TabScopedModal from '../navigation/TabScopedModal';
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
    Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Keyboard,
  PanResponder,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  AppIcon,
  AppText,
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
import { SwipeExcludedView } from '../navigation/SwipeGestureExclusion';



export default function BottomSheet({

  visible = false,

  onClose,

  title,

  children,

  footer,

 dismissOnBackdrop = true,

closeDisabled = false,

draggable = false,
compactHeader = false,

onClosed,
}) {

  const { height } =
    useWindowDimensions();

  const reduceMotion =
    useReducedMotion();


  // ====================================================
  // ESTADOS Y REFERENCIAS
  // ====================================================

  const [mounted, setMounted] =
    useState(visible);

  const progress = useRef(
    new Animated.Value(0)
  ).current;

// ====================================================
// DESPLAZAMIENTO MEDIANTE GESTOS
// ====================================================

const dragY = useRef(
  new Animated.Value(0)
).current;

const closeRequestedRef = useRef(false);

const onClosedRef = useRef(onClosed);

onClosedRef.current = onClosed;

  // ====================================================
  // CONTROL DE APERTURA Y CIERRE
  // ====================================================
useEffect(() => {

  if (visible && !mounted) {

    progress.setValue(0);

    dragY.setValue(0);

    closeRequestedRef.current = false;

    setMounted(true);

    return;

  }

  if (!mounted) {

    return;

  }

  progress.stopAnimation();

  dragY.stopAnimation();

  if (visible) {

    closeRequestedRef.current = false;

    dragY.setValue(0);

  }


  // Respetar la configuración de movimiento reducido.

  if (reduceMotion) {

    progress.setValue(
      visible ? 1 : 0
    );

    dragY.setValue(0);

    if (!visible) {

      setMounted(false);

      onClosedRef.current?.();

    }

    return;

  }


  const animation = Animated.timing(

    progress,

    {

      toValue: visible ? 1 : 0,

      duration: visible

        ? animationDuration.bottomSheet

        : animationDuration.fade,

      easing: visible

        ? animationEasing.entrance

        : animationEasing.exit,

      useNativeDriver: true,

      isInteraction: false,

    }

  );


  animation.start(({ finished }) => {

    if (finished && !visible) {

      dragY.setValue(0);

      setMounted(false);

      onClosedRef.current?.();

    }

  });


  return () => {

    animation.stop();

  };

}, [

  visible,

  mounted,

  reduceMotion,

  progress,

  dragY,

]);


  // ====================================================
  // INTERPOLACIONES
  // ====================================================

  const translateY =
    progress.interpolate({

      inputRange: [0, 1],

      outputRange: [
        height,
        0,
      ],

      extrapolate: 'clamp',

    });


// ====================================================
// CIERRE DEL PANEL
// ====================================================

const handleClose = () => {

  if (
    !visible ||
    closeDisabled ||
    closeRequestedRef.current
  ) {

    return;

  }

  closeRequestedRef.current = true;

  Keyboard.dismiss();

  onClose?.();

};


// ====================================================
// RESTAURAR POSICIÓN
// ====================================================

const restorePosition = () => {

  if (reduceMotion) {

    dragY.setValue(0);

    return;

  }

  Animated.spring(dragY, {

    toValue: 0,

    speed: 20,

    bounciness: 0,

    useNativeDriver: true,

    isInteraction: false,

  }).start();

};


// ====================================================
// CONTROL DEL GESTO DE ARRASTRE
// ====================================================

const panResponder = PanResponder.create({

  onStartShouldSetPanResponder: () => false,

  onMoveShouldSetPanResponder: (_, gesture) => (

    draggable &&

    visible &&

    !closeDisabled &&

    !closeRequestedRef.current &&

    gesture.dy > 6 &&

    Math.abs(gesture.dy) >
      Math.abs(gesture.dx)

  ),


  onPanResponderGrant: () => {

    dragY.stopAnimation();

    dragY.setValue(0);

  },


  onPanResponderMove: (_, gesture) => {

    dragY.setValue(

      Math.max(0, gesture.dy)

    );

  },


  onPanResponderRelease: (_, gesture) => {

    const shouldClose =

      gesture.dy > 110 ||

      (
        gesture.dy > 30 &&
        gesture.vy > 0.85
      );


    if (
      shouldClose &&
      !closeDisabled
    ) {

      handleClose();

      return;

    }

    restorePosition();

  },


  onPanResponderTerminate: () => {

    restorePosition();

  },

});


// ====================================================
// POSICIÓN Y OPACIDAD DURANTE EL ARRASTRE
// ====================================================

const sheetTranslateY = Animated.add(

  translateY,

  dragY

);


const dragOpacity = dragY.interpolate({

  inputRange: [0, 250],

  outputRange: [1, 0.15],

  extrapolate: 'clamp',

});


const backdropOpacity = Animated.multiply(

  progress,

  dragOpacity

);


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <TabScopedModal

      visible={mounted}

      transparent

      animationType="none"

      onRequestClose={handleClose}

      statusBarTranslucent

    >

      <SwipeExcludedView style={styles.container}>

        {/* FONDO OSCURECIDO */}

        <Animated.View

          style={[

            styles.backdrop,

           {
  opacity: backdropOpacity,
},
          ]}

        >

          <Pressable

            style={StyleSheet.absoluteFill}

           onPress={

          dismissOnBackdrop && !closeDisabled

            ? handleClose

            : undefined

        }
        disabled={!dismissOnBackdrop || closeDisabled}

            accessible={false}

          />

        </Animated.View>


        {/* PANEL INFERIOR */}

        <Animated.View

          accessibilityViewIsModal

          style={[

            styles.sheet,

            {
              transform: [
  {
    translateY: sheetTranslateY,
  },
],
            },

          ]}

        >

          <SafeAreaView

            edges={[
              'bottom',
              'left',
              'right',
            ]}

            style={styles.safeArea}

          >

{/* ================================================ */}
{/* INDICADOR DE ARRASTRE                             */}
{/* ================================================ */}

{draggable && (

  <View

    {...(
      !closeDisabled
        ? panResponder.panHandlers
        : {}
    )}

    style={[

  styles.dragArea,

  compactHeader && styles.dragAreaCompact,

]}

    accessible={false}

    importantForAccessibility="no-hide-descendants"

  >

    <View style={styles.dragHandle} />

  </View>

)}

            {/* ENCABEZADO */}

            <View
  style={[
    styles.header,

    compactHeader && styles.headerCompact,
  ]}
>

            <AppText

  variant="sectionTitle"

  color={
    compactHeader
      ? colors.primaryDark
      : colors.textStrong
  }

  accessibilityRole="header"

  style={[
    styles.title,

    compactHeader && styles.titleCompact,
  ]}

>

  {title}

</AppText>


              <AnimatedPressable

                accessibilityRole="button"

                accessibilityLabel="Cerrar panel"
                disabled={closeDisabled}

              accessibilityState={{
                disabled: closeDisabled,
              }}

                onPress={handleClose}

                scaleTo={
                  animationScale.iconPressed
                }

   style={[

  styles.closeButton,

  compactHeader && styles.closeButtonCompact,

  closeDisabled && {
    opacity: 0.4,
  },

]}

hitSlop={6}
              >

                <AppIcon

                  name="close-outline"

                  size={compactHeader ? 20 : 25}

                  color={colors.textSecondary}

                />

              </AnimatedPressable>

            </View>


            {/* CONTENIDO DESPLAZABLE */}

            <ScrollView

              bounces={false}

              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"

              showsVerticalScrollIndicator

              style={styles.scroll}

              contentContainerStyle={
                styles.content
              }

            >

              {children}

            </ScrollView>


            {/* ACCIONES INFERIORES */}

            {!!footer && (

              <View style={styles.footer}>

                {footer}

              </View>

            )}

          </SafeAreaView>

        </Animated.View>

      </SwipeExcludedView>

    </TabScopedModal>

  );

}


const styles = StyleSheet.create({

  container: {

    flex: 1,

    justifyContent: 'flex-end',

  },

  backdrop: {

    ...StyleSheet.absoluteFillObject,

    backgroundColor: colors.overlay,

  },

  sheet: {

    width: '100%',

    maxHeight: '85%',

    backgroundColor: colors.surface,

    borderTopLeftRadius: radius.sheet,

    borderTopRightRadius: radius.sheet,

    overflow: 'hidden',

  },

  safeArea: {

    flexShrink: 1,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingHorizontal: spacing.xl,
    
    paddingTop: spacing.md,

    paddingBottom: spacing.md,

  },

  title: {

    flex: 1,

  },

  closeButton: {

    width: 48,

    height: 48,

    borderRadius: radius.full,

    backgroundColor: colors.surfaceSecondary,

    justifyContent: 'center',

    alignItems: 'center',

  },

  scroll: {

    flexGrow: 0,

    flexShrink: 1,

  },

  content: {

    paddingHorizontal: spacing.xl,

    paddingBottom: spacing.lg,

  },

  footer: {

    paddingHorizontal: spacing.xl,

    paddingVertical: spacing.md,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

  },
  // ======================================================
// INDICADOR DE ARRASTRE
// ======================================================

dragArea: {

  width: '100%',

  height: 44,

  alignItems: 'center',

  justifyContent: 'center',

},

dragHandle: {

  width: 44,

  height: 5,

  borderRadius: 3,

  backgroundColor: colors.textMuted,

  opacity: 0.5,

},
// ======================================================
// ENCABEZADO COMPACTO
// MEJORAS UI/UX - ACTIVIDAD 5.2
// ======================================================

headerCompact: {

  paddingHorizontal: spacing.xl,

  paddingTop: 2,

  paddingBottom: 12,

  gap: 6,

},

titleCompact: {

  fontSize: 18,

  lineHeight: 24,

  letterSpacing: -0.4,

},

closeButtonCompact: {

  width: 36,

  height: 36,

},

dragAreaCompact: {

  height: 36,

},

});
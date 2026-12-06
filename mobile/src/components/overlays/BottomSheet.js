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
  // CONTROL DE APERTURA Y CIERRE
  // ====================================================

  useEffect(() => {

    if (visible && !mounted) {

      progress.setValue(0);

      setMounted(true);

      return;

    }

    if (!mounted) {
      return;
    }

    progress.stopAnimation();

    if (reduceMotion) {

      progress.setValue(
        visible ? 1 : 0
      );

      if (!visible) {
        setMounted(false);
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

        setMounted(false);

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


const handleClose = () => {

  if (!visible || closeDisabled) {

    return;

  }

  Keyboard.dismiss();

  onClose?.();

};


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
              opacity: progress,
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
                { translateY },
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



            {/* ENCABEZADO */}

            <View style={styles.header}>

              <AppText

                variant="sectionTitle"

                color={colors.textStrong}

                accessibilityRole="header"

                style={styles.title}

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

                closeDisabled && {
                  opacity: 0.4,
                },

              ]}

              >

                <AppIcon

                  name="close-outline"

                  size={25}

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

});
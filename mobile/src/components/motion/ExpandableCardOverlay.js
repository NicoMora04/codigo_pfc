import { StatusBar } from 'expo-status-bar';
import TabScopedModal from '../navigation/TabScopedModal';
import React, {

  useRef,

  useState,

  useEffect,

  useCallback,

  useMemo,

} from 'react';

import {

  Animated,

  View,

  Pressable,

  StyleSheet,

  Easing,

} from 'react-native';

import {

  SafeAreaProvider,

  SafeAreaView,

} from 'react-native-safe-area-context';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {

  colors,

  radius,

} from '../../theme';
import { SwipeExcludedAnimatedView, SwipeExcludedSafeAreaView } from '../navigation/SwipeGestureExclusion';

// ======================================================
// TARJETA EXPANDIBLE REUTILIZABLE
//
// Animación mediante controlador nativo.
// Geometría fija y transformaciones animadas.
// Respeta áreas seguras y movimiento reducido.
// ======================================================

export default function ExpandableCardOverlay({

  visible = false,

  origin = null,

  compactContent,

  fullScreenContent = null,

  children,

  onClose,

  onBeforeClose,

  closeOnBackdrop = true,

  closeDisabled = false,

  horizontalMargin = 12,

  verticalMargin = 16,

  maxWidth = 560,

  openDuration = 340,

  closeDuration = 280,

  backdropOpacity = 0.48,

}) {

  const reduceMotion =
    useReducedMotion(null);

  // ====================================================
  // ESTADOS Y REFERENCIAS
  // ====================================================

  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const viewportRef =
    useRef(null);

  const animationRef =
    useRef(null);

  const openedRef =
    useRef(false);

  const closingRef =
    useRef(false);

  const mountedRef =
    useRef(true);

  const [
    modalReady,
    setModalReady,
  ] = useState(false);

  const [
    viewport,
    setViewport,
  ] = useState(null);

  const [
    interactionReady,
    setInteractionReady,
  ] = useState(false);

  const [
    contentReady,
    setContentReady,
  ] = useState(false);

  // ====================================================
  // MEDIR ÁREA SEGURA DISPONIBLE
  // ====================================================

  const handleViewportLayout = event => {

    const {
      width,
      height,
    } = event.nativeEvent.layout;

    if (width <= 0 || height <= 0) {

      return;

    }

    viewportRef.current?.measureInWindow(

      (x, y) => {

        if (!mountedRef.current) {

          return;

        }

        const siguiente = {

          width,

          height,

          x: Number.isFinite(x) ? x : 0,

          y: Number.isFinite(y) ? y : 0,

        };

        setViewport(anterior => {

          if (

            anterior?.width === siguiente.width &&

            anterior?.height === siguiente.height &&

            anterior?.x === siguiente.x &&

            anterior?.y === siguiente.y

          ) {

            return anterior;

          }

          return siguiente;

        });

      }

    );

  };

  // ====================================================
  // GEOMETRÍA DE ORIGEN Y DESTINO
  // ====================================================

  const geometry = useMemo(() => {

    if (!viewport) {

      return null;

    }

    const expandedWidth = Math.max(

      1,

      Math.min(

        maxWidth,

        viewport.width -
          horizontalMargin * 2

      )

    );

    const expandedHeight = Math.max(

      1,

      viewport.height -
        verticalMargin * 2

    );

    const expandedX =

      (viewport.width - expandedWidth) / 2;

    const expandedY =

      (viewport.height - expandedHeight) / 2;

    const validOrigin =

      origin != null &&

      [

        origin.x,

        origin.y,

        origin.width,

        origin.height,

      ].every(Number.isFinite) &&

      origin.width > 0 &&

      origin.height > 0;

    const initialWidth = validOrigin

      ? origin.width

      : expandedWidth * 0.88;

    const initialHeight = validOrigin

      ? origin.height

      : expandedHeight * 0.88;

    const initialX = validOrigin

      ? origin.x - viewport.x

      : (viewport.width - initialWidth) / 2;

    const initialY = validOrigin

      ? origin.y - viewport.y

      : (viewport.height - initialHeight) / 2;

    const initialCenterX =
      initialX + initialWidth / 2;

    const initialCenterY =
      initialY + initialHeight / 2;

    const expandedCenterX =
      expandedX + expandedWidth / 2;

    const expandedCenterY =
      expandedY + expandedHeight / 2;

    return {

      initialWidth,

      initialHeight,

      initialX,

      initialY,

      expandedWidth,

      expandedHeight,

      expandedX,

      expandedY,

      deltaX:
        expandedCenterX - initialCenterX,

      deltaY:
        expandedCenterY - initialCenterY,

    };

  }, [

    viewport,

    origin,

    horizontalMargin,

    verticalMargin,

    maxWidth,

  ]);

  // ====================================================
  // ANIMACIÓN DE APERTURA
  // ====================================================

  const animateOpen = useCallback(() => {

    if (

      !mountedRef.current ||

      openedRef.current ||

      closingRef.current

    ) {

      return;

    }

    openedRef.current = true;

    progress.setValue(0);

    if (reduceMotion) {

      progress.setValue(1);

      setInteractionReady(true);

      setContentReady(true);

      return;

    }

    animationRef.current = Animated.timing(

      progress,

      {

        toValue: 1,

        duration: openDuration,

        easing: Easing.out(
          Easing.cubic
        ),

        useNativeDriver: true,

        isInteraction: false,

      }

    );

    animationRef.current.start(
      ({ finished }) => {

        if (

          finished &&

          mountedRef.current &&

          !closingRef.current

        ) {

          setInteractionReady(true);

          setContentReady(true);

        }

      }

    );

  }, [

    progress,

    reduceMotion,

    openDuration,

  ]);

  // ====================================================
  // CIERRE
  // ====================================================

  const requestClose = useCallback(() => {

    if (

      !visible ||

      closeDisabled ||

      closingRef.current

    ) {

      return;

    }

    // Una vista secundaria puede consumir el regreso sin cerrar la tarjeta.
    if (onBeforeClose) {
      onBeforeClose();
      return;
    }

    closingRef.current = true;

    setInteractionReady(false);

    animationRef.current?.stop();

    const finishClose = () => {

      if (mountedRef.current) {

        onClose?.();

      }

    };

    if (

      reduceMotion ||

      !openedRef.current

    ) {

      progress.setValue(0);

      finishClose();

      return;

    }

    animationRef.current = Animated.timing(

      progress,

      {

        toValue: 0,

        duration: closeDuration,

        easing: Easing.inOut(
          Easing.cubic
        ),

        useNativeDriver: true,

        isInteraction: false,

      }

    );

    animationRef.current.start(
      ({ finished }) => {

        if (finished) {

          finishClose();

        }

      }

    );

  }, [

    visible,

    closeDisabled,

    reduceMotion,

    progress,

    closeDuration,

    onClose,

    onBeforeClose,

  ]);

  // ====================================================
  // CONTROL DE VISIBILIDAD
  // ====================================================

  useEffect(() => {

    if (!visible) {

      animationRef.current?.stop();

      progress.setValue(0);

      openedRef.current = false;

      closingRef.current = false;

      setModalReady(false);

      setInteractionReady(false);

      setContentReady(false);

      setViewport(null);

    }

  }, [

    visible,

    progress,

  ]);

  // ====================================================
  // INICIAR CUANDO EL MODAL ESTÉ PREPARADO
  // ====================================================

  useEffect(() => {

    if (

      visible &&

      modalReady &&

      geometry &&

      reduceMotion !== null

    ) {

      animateOpen();

    }

  }, [

    visible,

    modalReady,

    geometry,

    reduceMotion,

    animateOpen,

  ]);

  // ====================================================
  // LIMPIEZA
  // ====================================================

  useEffect(() => {

    mountedRef.current = true;

    return () => {

      mountedRef.current = false;

      animationRef.current?.stop();

    };

  }, []);

  // ====================================================
  // INTERPOLACIONES DE OPACIDAD
  // ====================================================

  const animatedBackdrop =
    progress.interpolate({

      inputRange: [0, 1],

      outputRange: [
        0,
        backdropOpacity,
      ],

      extrapolate: 'clamp',

    });

  const compactOpacity =
    progress.interpolate({

      inputRange: [
        0,
        0.20,
        0.55,
        1,
      ],

      outputRange: [
        1,
        1,
        0,
        0,
      ],

      extrapolate: 'clamp',

    });

  const expandedOpacity =
    progress.interpolate({

      inputRange: [
        0,
        0.15,
        0.55,
        1,
      ],

      outputRange: [
        0,
        0,
        1,
        1,
      ],

      extrapolate: 'clamp',

    });

  // ====================================================
  // TRANSFORMACIONES NATIVAS
  // ====================================================

  const compactTransform = geometry

    ? [

        {

          translateX: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [
              0,
              geometry.deltaX,
            ],

          }),

        },

        {

          translateY: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [
              0,
              geometry.deltaY,
            ],

          }),

        },

        {

          scaleX: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [

              1,

              geometry.expandedWidth /
                geometry.initialWidth,

            ],

          }),

        },

        {

          scaleY: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [

              1,

              geometry.expandedHeight /
                geometry.initialHeight,

            ],

          }),

        },

      ]

    : [];

  const expandedTransform = geometry

    ? [

        {

          translateX: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [
              -geometry.deltaX,
              0,
            ],

          }),

        },

        {

          translateY: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [
              -geometry.deltaY,
              0,
            ],

          }),

        },

        {

          scaleX: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [

              geometry.initialWidth /
                geometry.expandedWidth,

              1,

            ],

          }),

        },

        {

          scaleY: progress.interpolate({

            inputRange: [0, 1],

            outputRange: [

              geometry.initialHeight /
                geometry.expandedHeight,

              1,

            ],

          }),

        },

      ]

    : [];

  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <TabScopedModal

      visible={visible}

      transparent

      animationType="none"

      statusBarTranslucent

      navigationBarTranslucent

      hardwareAccelerated

      onShow={() =>
        setModalReady(true)
      }

      onRequestClose={requestClose}

    >

      <SafeAreaProvider style={styles.root}>

        {/* FONDO SUPERPUESTO */}

        <SwipeExcludedAnimatedView

          pointerEvents="none"

          style={[

            styles.backdrop,

            {
              opacity: animatedBackdrop,
            },

          ]}

        />

        {/* RESPETAR BARRAS DEL SISTEMA */}

        <SwipeExcludedSafeAreaView

          edges={[
            'top',
            'bottom',
            'left',
            'right',
          ]}

          style={styles.root}

        >

          <View

            ref={viewportRef}

            collapsable={false}

            style={styles.viewport}

            onLayout={handleViewportLayout}

          >

            {/* CERRAR AL PULSAR FUERA */}

            <Pressable

              accessible={false}

              importantForAccessibility="no"

              disabled={

                !closeOnBackdrop ||

                closeDisabled

              }

              onPress={requestClose}

              style={
                StyleSheet.absoluteFillObject
              }

            />

            {modalReady && geometry && (

              <>

                {/* CAPA DE TARJETA ORIGINAL */}

                <Animated.View

                  pointerEvents="none"

                  importantForAccessibility="no-hide-descendants"

                  style={[

                    styles.card,

                    {

                      left:
                        geometry.initialX,

                      top:
                        geometry.initialY,

                      width:
                        geometry.initialWidth,

                      height:
                        geometry.initialHeight,

                      opacity:
                        compactOpacity,

                      transform:
                        compactTransform,

                    },

                  ]}

                >

                  {compactContent}

                </Animated.View>

                {/* CAPA DEL DETALLE EXPANDIDO */}

                <Animated.View

                  accessibilityViewIsModal

                  pointerEvents={

                    interactionReady && !fullScreenContent

                      ? 'auto'

                      : 'none'

                  }

                  importantForAccessibility={

                    interactionReady && !fullScreenContent

                      ? 'auto'

                      : 'no-hide-descendants'

                  }

                  style={[

                    styles.card,

                    {

                      left:
                        geometry.expandedX,

                      top:
                        geometry.expandedY,

                      width:
                        geometry.expandedWidth,

                      height:
                        geometry.expandedHeight,

                      opacity:
                        expandedOpacity,

                      transform:
                        expandedTransform,

                    },

                  ]}

                >

                  {typeof children === 'function'

                    ? children({

                        requestClose,

                        interactionReady,

                        contentReady,

                      })

                    : children}

                </Animated.View>

              </>

            )}

          </View>

        </SwipeExcludedSafeAreaView>

        {/* El perfil cubre también el área de la barra de estado.
            El detalle conserva su geometría y permanece montado. */}
        {fullScreenContent && (
          <View
            style={styles.fullScreenLayer}
            accessibilityViewIsModal
          >
            <StatusBar style="light" />

            <SafeAreaView
              edges={['top']}
              style={styles.fullScreenTop}
            />

            <SwipeExcludedSafeAreaView
              edges={['left', 'right', 'bottom']}
              style={styles.fullScreenBody}
            >
              {fullScreenContent}
            </SwipeExcludedSafeAreaView>
          </View>
        )}

      </SafeAreaProvider>

    </TabScopedModal>

  );

}

// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  root: {

    flex: 1,

  },

  viewport: {

    flex: 1,

    overflow: 'hidden',

  },

  fullScreenLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.white,
  },

  fullScreenTop: {
    backgroundColor: colors.primary,
  },

  fullScreenBody: {
    flex: 1,
    backgroundColor: colors.white,
  },

  backdrop: {

    ...StyleSheet.absoluteFillObject,

    backgroundColor: '#000000',

  },

  card: {

    position: 'absolute',

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    overflow: 'hidden',

  },

});
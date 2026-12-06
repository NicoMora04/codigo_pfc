import useTabActive, { useTabActivityRef } from '../navigation/TabActivityContext';
import TabScopedModal from '../navigation/TabScopedModal';
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
    Pressable,
  StyleSheet,
  Animated,
  Easing,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import AppText from './AppText';
import AppIcon from './AppIcon';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  radius,
  spacing,
} from '../../theme';
import { SwipeExcludedView } from '../navigation/SwipeGestureExclusion';



// ======================================================
// CONFIGURACIÓN VISUAL
// ======================================================

const POPOVER_MAX_WIDTH = 260;

const SCREEN_MARGIN = 12;

const ANCHOR_GAP = 10;

const ARROW_SIZE = 10;

const ANIMATION_DURATION = 180;


// ======================================================
// INFORMACIÓN CONTEXTUAL
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function InfoPopover({

  title,

  description,

  iconSize = 18,

  iconColor = colors.textSecondary,

}) {

  const tabActive = useTabActive();
  const tabActivity = useTabActivityRef();
  const anchorRef = useRef(null);

  const modalRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const { width, height } = useWindowDimensions();

  const insets = useSafeAreaInsets();


  // ====================================================
  // ESTADOS
  // ====================================================

  const [visible, setVisible] = useState(false);
  React.useLayoutEffect(() => { if (!tabActive) setVisible(false); }, [tabActive]);

  const [anchor, setAnchor] = useState(null);

  const [popoverHeight, setPopoverHeight] =
    useState(null);

  const [modalOrigin, setModalOrigin] =
    useState(null);


  // ====================================================
  // ANIMACIONES
  // ====================================================

  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  const scale = useRef(
    new Animated.Value(0.96)
  ).current;


  // ====================================================
  // DIMENSIONES Y POSICIONAMIENTO
  // ====================================================

  const popoverWidth = Math.min(

    POPOVER_MAX_WIDTH,

    width - SCREEN_MARGIN * 2

  );


  const topLimit =
    insets.top + SCREEN_MARGIN;

  const bottomLimit =
    height - insets.bottom - SCREEN_MARGIN;

  const maxPopoverHeight = Math.max(
    1,
    bottomLimit - topLimit - ANCHOR_GAP * 2
  );


  const measuredHeight =
    popoverHeight ?? 120;


  const anchorX =
    (anchor?.x ?? 0) -
    (modalOrigin?.x ?? 0);

  const anchorY =
    (anchor?.y ?? 0) -
    (modalOrigin?.y ?? 0);


  const anchorCenterX =

    anchorX +
    (anchor?.width ?? 0) / 2;


  const left = Math.max(

    SCREEN_MARGIN,

    Math.min(

      anchorCenterX - popoverWidth / 2,

      width - popoverWidth - SCREEN_MARGIN

    )

  );


  // Espacio disponible encima y debajo del icono.

  const spaceBelow =

    bottomLimit -
    (
      anchorY +
      (anchor?.height ?? 0)
    ) -
    ANCHOR_GAP;


  const spaceAbove =

    anchorY -
    topLimit -
    ANCHOR_GAP;


  const showBelow =

    spaceBelow >= measuredHeight ||

    spaceBelow >= spaceAbove;


  const preferredTop = showBelow

    ? anchorY +
      (anchor?.height ?? 0) +
      ANCHOR_GAP

    : anchorY -
      measuredHeight -
      ANCHOR_GAP;


  const top = Math.max(

    topLimit,

    Math.min(

      preferredTop,

      bottomLimit - measuredHeight

    )

  );


  // Posición horizontal de la flecha.

  const arrowLeft = Math.max(

    14,

    Math.min(

      anchorCenterX -
      left -
      ARROW_SIZE / 2,

      popoverWidth -
      ARROW_SIZE -
      14

    )

  );


  const ready =

    visible &&

    anchor !== null &&

    modalOrigin !== null &&

    popoverHeight !== null;


  // ====================================================
  // ABRIR VENTANA
  // ====================================================

  const handleOpen = () => {
    const generation = tabActivity.current.generation;
    if (!tabActivity.current.active) return;

    anchorRef.current?.measureInWindow(

      (x, y, w, h) => {
        if (!tabActivity.current.active || tabActivity.current.generation !== generation) return;

        if (w <= 0 || h <= 0) {

          return;

        }

        opacity.setValue(0);

        scale.setValue(
          reducedMotion ? 1 : 0.96
        );


        setAnchor({

          x,

          y,

          width: w,

          height: h,

        });


        setModalOrigin(null);

        setPopoverHeight(null);

        setVisible(true);

      }

    );

  };


  // ====================================================
  // ANIMACIÓN DE APARICIÓN
  // ====================================================

  useEffect(() => {

    if (!ready) {

      return;

    }


    if (reducedMotion) {

      opacity.setValue(1);

      scale.setValue(1);

      return;

    }


    const animation = Animated.parallel([

      Animated.timing(

        opacity,

        {

          toValue: 1,

          duration: ANIMATION_DURATION,

          easing: Easing.out(Easing.cubic),

          useNativeDriver: true,

        }

      ),

      Animated.timing(

        scale,

        {

          toValue: 1,

          duration: ANIMATION_DURATION,

          easing: Easing.out(Easing.cubic),

          useNativeDriver: true,

        }

      ),

    ]);


    animation.start();


    return () => animation.stop();

  }, [
    ready,
    reducedMotion,
    opacity,
    scale,
  ]);


  // ====================================================
  // CERRAR VENTANA
  // ====================================================

  const handleClose = () => {

    opacity.stopAnimation();

    scale.stopAnimation();

    setVisible(false);

  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <>

      {/* ICONO INFORMATIVO */}

      <View

        ref={anchorRef}

        collapsable={false}

      >

        <Pressable

          onPress={handleOpen}

          accessibilityRole="button"

          accessibilityLabel={
            `Información sobre ${title}`
          }

          accessibilityHint="Muestra una explicación"

          accessibilityState={{
            expanded: visible,
          }}

          style={({ pressed }) => [

            styles.iconButton,

            pressed && styles.pressed,

          ]}

        >

          <AppIcon

            name="information-circle-outline"

            size={iconSize}

            color={iconColor}

          />

        </Pressable>

      </View>


      {/* VENTANA CONTEXTUAL */}

      <TabScopedModal

        visible={visible}

        transparent

        animationType="none"

        onRequestClose={handleClose}

        statusBarTranslucent

      >

        <SwipeExcludedView

          ref={modalRef}

          collapsable={false}

          style={styles.modalContainer}

          onLayout={() => {

            modalRef.current?.measureInWindow(

              (x, y) => {

                setModalOrigin({ x, y });

              }

            );

          }}

        >

          {/* CIERRE AL TOCAR FUERA */}

          <Pressable

            style={StyleSheet.absoluteFill}

            onPress={handleClose}

            accessible={false}

          />


          {/* VENTANA ANIMADA */}

          <Animated.View

            accessibilityViewIsModal

            accessibilityElementsHidden={!ready}

            importantForAccessibility={
              ready
                ? 'auto'
                : 'no-hide-descendants'
            }

            pointerEvents={
              ready ? 'auto' : 'none'
            }

            style={[

              styles.popover,

              {

                width: popoverWidth,

                left,

                top,

                opacity,

                transform: [
                  { scale },
                ],

              },

            ]}

          >

            {/* FLECHA DE ANCLAJE */}

            <View

              pointerEvents="none"

              style={[

                styles.arrow,

                {

                  left: arrowLeft,

                },

                showBelow
                  ? styles.arrowTop
                  : styles.arrowBottom,

              ]}

            />


            {/* CONTENIDO */}

            <View

              style={styles.content}

              onLayout={event => {

                setPopoverHeight(

                  event.nativeEvent.layout.height

                );

              }}

            >

              {/* ENCABEZADO */}

              <View style={styles.header}>

                <AppIcon

                  name="information-circle-outline"

                  size={18}

                  color={colors.primary}

                />


                <AppText

                  variant="body"

                  color={colors.primaryDark}

                  style={styles.title}

                >

                  {title}

                </AppText>


                <Pressable

                  onPress={handleClose}

                  accessibilityRole="button"

                  accessibilityLabel="Cerrar información"

                  hitSlop={6}

                  style={({ pressed }) => [

                    styles.closeButton,

                    pressed && styles.pressed,

                  ]}

                >

                  <AppIcon

                    name="close-outline"

                    size={18}

                    color={colors.textSecondary}

                  />

                </Pressable>

              </View>


              {/* DESCRIPCIÓN */}

              <ScrollView

                style={{

                  maxHeight: Math.max(
                    32,
                    maxPopoverHeight - 90
                  ),

                }}

                showsVerticalScrollIndicator={false}

              >

                <AppText

                  variant="secondary"

                  color={colors.text}

                  style={styles.description}

                >

                  {description}

                </AppText>

              </ScrollView>

            </View>

          </Animated.View>

        </SwipeExcludedView>

      </TabScopedModal>

    </>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  iconButton: {

    width: 44,

    height: 44,

    alignItems: 'center',

    justifyContent: 'center',

  },

  pressed: {

    opacity: 0.55,

  },


  // ====================================================
  // SUPERFICIE TRANSPARENTE
  // ====================================================

  modalContainer: {

    flex: 1,

    backgroundColor: 'transparent',

  },


  // ====================================================
  // VENTANA
  // ====================================================

  popover: {

    position: 'absolute',

    backgroundColor: colors.white,

    borderRadius: 12,

    elevation: 4,

    shadowColor: '#000000',

    shadowOpacity: 0.12,

    shadowRadius: 8,

    shadowOffset: {

      width: 0,

      height: 3,

    },

  },

  content: {

    backgroundColor: colors.white,

    borderRadius: 12,

    borderWidth: 1,

    borderColor: colors.border,

    padding: 12,

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    marginBottom: 4,

  },

  title: {

    flex: 1,

    minWidth: 0,

    fontSize: 13,

    lineHeight: 19,

    fontWeight: '600',

  },

  description: {

    fontSize: 12,

    lineHeight: 18,

  },

  closeButton: {

    width: 32,

    height: 32,

    alignItems: 'center',

    justifyContent: 'center',

  },


  // ====================================================
  // FLECHA CONTEXTUAL
  // ====================================================

  arrow: {

    position: 'absolute',

    width: ARROW_SIZE,

    height: ARROW_SIZE,

    backgroundColor: colors.white,

    borderColor: colors.border,

    transform: [

      { rotate: '45deg' },

    ],

    zIndex: 2,

  },

  arrowTop: {

    top: -ARROW_SIZE / 2,

    borderTopWidth: 1,

    borderLeftWidth: 1,

  },

  arrowBottom: {

    bottom: -ARROW_SIZE / 2,

    borderBottomWidth: 1,

    borderRightWidth: 1,

  },

});
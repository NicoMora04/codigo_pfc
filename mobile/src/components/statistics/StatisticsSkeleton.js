import useTabActive from '../navigation/TabActivityContext';
import { shouldAnimateSkeleton } from '../../utils/skeletonActivity';
import useDeferredSkeleton from '../../hooks/useDeferredSkeleton';
import React, {
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  Easing,
  StyleSheet,
} from 'react-native';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import {
  SkeletonBlock,
} from '../feedback/SkeletonLoader';


// ======================================================
// SKELETON DE ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsSkeleton({

  variant = 'donut',

  rows = 4,

  showHeader = true,

  style,
  delayMs,

}) {

  const reducedMotion =
    useReducedMotion();
  const active = useTabActive();
  const visible = useDeferredSkeleton(delayMs ?? 0);

  const opacity = useRef(

    new Animated.Value(1)

  ).current;

  const safeRows =

    Number.isSafeInteger(rows)

      ? Math.max(
          1,
          Math.min(rows, 7)
        )

      : 4;


  // ====================================================
  // ANIMACIÓN DE CARGA
  // ====================================================

  useEffect(() => {

    opacity.stopAnimation();
    if (!shouldAnimateSkeleton(active, visible, reducedMotion)) {
      opacity.setValue(1);
      return;
    }

    if (reducedMotion) {

      opacity.setValue(1);

      return;

    }

    opacity.setValue(0.55);

    const animation = Animated.loop(

      Animated.sequence([

        Animated.timing(

          opacity,

          {

            toValue: 1,

            duration: 700,

            easing: Easing.inOut(
              Easing.ease
            ),

            useNativeDriver: true,

            isInteraction: false,

          }

        ),

        Animated.timing(

          opacity,

          {

            toValue: 0.55,

            duration: 700,

            easing: Easing.inOut(
              Easing.ease
            ),

            useNativeDriver: true,

            isInteraction: false,

          }

        ),

      ])

    );

    animation.start();

    return () => {

      animation.stop();

      opacity.stopAnimation();

    };

  }, [

    reducedMotion,
    visible,
    opacity,
    active,

  ]);


  // ====================================================
  // BLOQUES PROVISIONALES
  // ====================================================

const renderBlock = (

  width,

  height,

  borderRadius = radius.sm

) => (

  <SkeletonBlock

    width={width}

    height={height}

    borderRadius={borderRadius}

  />

);

  // ====================================================
  // SKELETON DE DONA
  // ====================================================

  const renderDonut = () => (

    <View style={styles.donutContent}>

      <View style={styles.ring}>

        <View style={styles.ringCenter}>

          {renderBlock(42, 22)}

          {renderBlock(55, 10)}

        </View>

      </View>

      <View style={styles.legend}>

        {Array.from({

          length: safeRows,

        }).map((_, index) => (

          <View

            key={index}

            style={styles.legendRow}

          >

            {renderBlock(9, 9, 5)}

            <View style={styles.legendText}>

              {renderBlock('70%', 12)}

              {renderBlock('45%', 10)}

            </View>

          </View>

        ))}

      </View>

    </View>

  );


  // ====================================================
  // SKELETON DE BARRAS
  // ====================================================

  const renderBars = () => (

    <View style={styles.list}>

      {Array.from({

        length: safeRows,

      }).map((_, index) => (

        <View

          key={index}

          style={styles.row}

        >

          {renderBlock(40, 40, radius.md)}

          <View style={styles.rowContent}>

            <View style={styles.rowHeader}>

              {renderBlock('62%', 14)}

              {renderBlock(26, 17)}

            </View>

            {renderBlock('100%', 8, 4)}

            <View style={styles.alignRight}>

              {renderBlock(40, 10)}

            </View>

          </View>

        </View>

      ))}

    </View>

  );


  // ====================================================
  // SKELETON DE RANKING
  // ====================================================

  const renderRanking = () => (

    <View style={styles.list}>

      {Array.from({

        length: safeRows,

      }).map((_, index) => (

        <View

          key={index}

          style={styles.row}

        >

          {renderBlock(22, 25)}

          {renderBlock(38, 38, radius.md)}

          <View style={styles.rowContent}>

            <View style={styles.rowHeader}>

              {renderBlock('64%', 14)}

              {renderBlock(28, 18)}

            </View>

            {renderBlock('100%', 6, 3)}

          </View>

        </View>

      ))}

    </View>

  );


  // ====================================================
  // SELECCIONAR VARIANTE
  // ====================================================

  const renderContent = () => {

    switch (variant) {

      case 'bars':

        return renderBars();

      case 'ranking':

        return renderRanking();

      case 'donut':

      default:

        return renderDonut();

    }

  };


  // ====================================================
  // RENDER
  // ====================================================

  if (!visible) return null;

  return (

    <Animated.View

      accessible

      accessibilityLabel="Cargando estadísticas"

      accessibilityState={{
        busy: true,
      }}

      style={[

        styles.container,

        style,

        {
          opacity,
        },

      ]}

    >

      {showHeader && (

        <View style={styles.header}>

          <View style={styles.headerText}>

            {renderBlock('65%', 19)}

            {renderBlock('85%', 12)}

          </View>

          {renderBlock(20, 20, 10)}

        </View>

      )}

      {renderContent()}

    </Animated.View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    paddingVertical: spacing.md,

    gap: spacing.lg,

  },


  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.md,

  },

  headerText: {

    flex: 1,

    gap: spacing.xs,

  },

  donutContent: {

    alignItems: 'center',

    gap: spacing.md,

  },

  ring: {

    width: 140,

    height: 140,

    borderRadius: 70,

    borderWidth: 19,

    borderColor: colors.skeleton,
    alignItems: 'center',

    justifyContent: 'center',

  },

  ringCenter: {

    alignItems: 'center',

    gap: spacing.xs,

  },

  legend: {

    width: '100%',

    gap: spacing.sm,

  },

  legendRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  legendText: {

    flex: 1,

    gap: spacing.xs,

  },

  list: {

    gap: spacing.md,

  },

  row: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  rowContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xs,

  },

  rowHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },

  alignRight: {

    alignItems: 'flex-end',

  },

});
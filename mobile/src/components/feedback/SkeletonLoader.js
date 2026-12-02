import React, {

  useEffect,

  useRef,

} from 'react';

import {

  Animated,

  View,

  StyleSheet,

} from 'react-native';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {

  colors,

  spacing,

  radius,

  dimensions,

  animationDuration,

  animationEasing,

} from '../../theme';

// =====================================================
// BLOQUE SKELETON
// =====================================================

export function SkeletonBlock({

  width = '100%',

  height = 16,

  borderRadius = radius.sm,

  style,

}) {

  return (

    <View

      style={[

        {

          width,

          height,

          borderRadius,

          backgroundColor:
            colors.skeleton,

        },

        style,

      ]}

    />

  );

}

// =====================================================
// TARJETA DE OPORTUNIDAD
// =====================================================

function OpportunitySkeleton() {

  return (

    <View style={styles.opportunityCard}>

      <View style={styles.imagePlaceholder} />

      <View style={styles.cardContent}>

        <SkeletonBlock

          width="45%"

          height={11}

        />

        <SkeletonBlock

          width="92%"

          height={15}

        />

        <SkeletonBlock

          width="76%"

          height={15}

        />

        <SkeletonBlock

          width="65%"

          height={12}

        />

        <View style={styles.cardFooter}>

          <SkeletonBlock

            width="42%"

            height={11}

          />

          <SkeletonBlock

            width="35%"

            height={11}

          />

        </View>

      </View>

    </View>

  );

}

// =====================================================
// FILA HORIZONTAL
// =====================================================

function ListSkeleton() {

  return (

    <View style={styles.listItem}>

      <SkeletonBlock

        width={64}

        height={64}

        borderRadius={radius.md}

      />

      <View style={styles.listContent}>

        <SkeletonBlock

          width="85%"

          height={15}

        />

        <SkeletonBlock

          width="65%"

          height={12}

        />

        <SkeletonBlock

          width="45%"

          height={11}

        />

      </View>

    </View>

  );

}

// =====================================================
// CATEGORÍAS
// =====================================================

function CategorySkeleton() {

  return (

    <View style={styles.category}>

      <SkeletonBlock

        width={62}

        height={62}

        borderRadius={radius.xl}

      />

      <SkeletonBlock

        width={56}

        height={12}

      />

    </View>

  );

}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function SkeletonLoader({

  variant = 'grid',

  count = 4,

  loadingLabel = 'Cargando contenido...',

  style,

}) {

  const reduceMotion = useReducedMotion();

  const opacity = useRef(

    new Animated.Value(1)

  ).current;

  const safeCount = Math.min(

    12,

    Math.max(

      1,

      Math.floor(Number(count) || 1)

    )

  );

  useEffect(() => {

    opacity.stopAnimation();

    opacity.setValue(1);

    if (reduceMotion) {

      return;

    }

    const animation = Animated.loop(

      Animated.sequence([

        Animated.timing(opacity, {

          toValue: 0.48,

          duration:
            animationDuration.skeleton / 2,

          easing:
            animationEasing.smooth,

          useNativeDriver: true,

          isInteraction: false,

        }),

        Animated.timing(opacity, {

          toValue: 1,

          duration:
            animationDuration.skeleton / 2,

          easing:
            animationEasing.smooth,

          useNativeDriver: true,

          isInteraction: false,

        }),

      ])

    );

    animation.start();

    return () => {

      animation.stop();

      opacity.stopAnimation();

    };

  }, [reduceMotion, opacity]);

  const items = Array.from({

    length: safeCount,

  });

  const renderContent = () => {

    switch (variant) {

      case 'grid':

        return (

          <View style={styles.grid}>

            {items.map((_, index) => (

              <View

                key={index}

                style={styles.gridItem}

              >

                <OpportunitySkeleton />

              </View>

            ))}

          </View>

        );

      case 'list':

        return (

          <View style={styles.list}>

            {items.map((_, index) => (

              <ListSkeleton key={index} />

            ))}

          </View>

        );

      case 'categories':

        return (

          <View style={styles.categories}>

            {items.map((_, index) => (

              <CategorySkeleton key={index} />

            ))}

          </View>

        );

      case 'banner':

        return (

          <SkeletonBlock

            height={160}

            borderRadius={radius['2xl']}

          />

        );

      case 'map':

        return (

          <SkeletonBlock

            height={
              dimensions.mapPreviewHeight
            }

            borderRadius={radius.xl}

          />

        );

      default:

        return (

          <View style={styles.list}>

            {items.map((_, index) => (

              <SkeletonBlock

                key={index}

                height={16}

              />

            ))}

          </View>

        );

    }

  };

  return (

    <View

      style={style}

      accessible

      accessibilityLabel={loadingLabel}

      accessibilityRole="progressbar"

      accessibilityState={{

        busy: true,

      }}

    >

      <Animated.View

        importantForAccessibility="no-hide-descendants"

        style={{ opacity }}

      >

        {renderContent()}

      </Animated.View>

    </View>

  );

}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({

  grid: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    justifyContent: 'space-between',

    rowGap: spacing.sm,

  },

  gridItem: {

    width: '48%',

  },

  opportunityCard: {

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderColor: colors.border,

    borderWidth: 1,

    overflow: 'hidden',

  },

  imagePlaceholder: {

    width: '100%',

    aspectRatio:
      dimensions.opportunityImageRatio,

    backgroundColor: colors.skeleton,

  },

  cardContent: {

    padding: spacing.sm,

    gap: spacing.xs,

  },

  cardFooter: {

    marginTop: spacing.xxs,

    flexDirection: 'row',

    justifyContent: 'space-between',

  },

  list: {

    gap: spacing.sm,

  },

  listItem: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    padding: spacing.sm,

    gap: spacing.sm,

  },

  listContent: {

    flex: 1,

    gap: spacing.xs,

  },

  categories: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.sm,

  },

  category: {

    width: 72,

    alignItems: 'center',

    gap: spacing.xs,

  },

});
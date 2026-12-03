import React, {

  useEffect,

  useRef,

} from 'react';

import {

  Animated,

  View,

  StyleSheet,

  useWindowDimensions,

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

// ======================================================
// SKELETON DEL DETALLE DE OPORTUNIDAD
// ======================================================

function OpportunityDetailSkeleton() {

  return (

    <View style={styles.detailContainer}>

      {/* PESTAÑAS */}

      <View style={styles.detailTabs}>

        {[0, 1, 2].map(index => (

          <SkeletonBlock

            key={index}

            height={60}

            borderRadius={radius.md}

            style={styles.detailTab}

          />

        ))}

      </View>


      {/* CATEGORÍA */}

      <SkeletonBlock

        height={64}

        borderRadius={radius.lg}

      />


      {/* INFORMACIÓN PRINCIPAL */}

      <View style={styles.detailInformation}>

        <SkeletonBlock
          width="35%"
          height={24}
        />

        <SkeletonBlock
          width="92%"
          height={26}
        />

        <SkeletonBlock
          width="65%"
          height={18}
        />

      </View>


      {/* RESUMEN */}

      <View style={styles.detailCard}>

        <SkeletonBlock
          width="75%"
          height={18}
        />

        <SkeletonBlock
          width="65%"
          height={18}
        />

        <SkeletonBlock
          width="55%"
          height={18}
        />

      </View>


      {/* DESCRIPCIÓN */}

      <View style={styles.detailCard}>

        <SkeletonBlock
          width="70%"
          height={24}
        />

        <SkeletonBlock
          width="35%"
          height={16}
        />

        <SkeletonBlock
          width="100%"
          height={14}
        />

        <SkeletonBlock
          width="92%"
          height={14}
        />

        <SkeletonBlock
          width="65%"
          height={14}
        />

      </View>

    </View>

  );

}

// ======================================================
// SKELETON DEL RESUMEN DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

function EnrollmentSummarySkeleton() {

  const { width, fontScale } =
    useWindowDimensions();

  const [anchoContenedor, setAnchoContenedor] =
    React.useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(
      0,
      Math.min(
        width - 40,
        dimensions.contentMaxWidth
      )
    );


  const distribucionVertical =

    fontScale > 1.2 ||

    anchoDisponible < 310;


  return (

    <View

      onLayout={evento => {

        setAnchoContenedor(
          evento.nativeEvent.layout.width
        );

      }}

      style={[

        styles.enrollmentSummary,

        distribucionVertical &&
          styles.enrollmentSummaryVertical,

      ]}

    >

      {[0, 1, 2].map(index => (

        <View

          key={index}

          style={[

            styles.enrollmentMetric,

            distribucionVertical &&
              styles.enrollmentMetricHorizontal,

          ]}

        >

          {/* ICONO */}

          <SkeletonBlock

            width={42}

            height={42}

            borderRadius={radius.md}

          />


          {/* CONTENIDO */}

          <View

            style={[

              styles.enrollmentMetricContent,

              distribucionVertical &&
                styles.enrollmentMetricContentHorizontal,

            ]}

          >

            <SkeletonBlock

              width={30}

              height={35}

            />

            <SkeletonBlock

              width="80%"

              height={17}

            />

          </View>

        </View>

      ))}

    </View>

  );

}

// ======================================================
// SKELETON DE TARJETA DE INSCRIPCIÓN
// ======================================================

function EnrollmentCardSkeleton() {

  return (

    <View style={styles.enrollmentCard}>

      {/* ESTADO DE LA INSCRIPCIÓN */}

      <SkeletonBlock

        height={34}

        borderRadius={radius.full}

      />


      {/* INFORMACIÓN PRINCIPAL */}

      <View style={styles.enrollmentCardBody}>

        {/* TÍTULO */}

        <View style={styles.enrollmentTitle}>

          <SkeletonBlock

            width="95%"

            height={18}

          />

          <SkeletonBlock

            width="75%"

            height={18}

          />

        </View>


        {/* ORGANIZACIÓN */}

        <View style={styles.enrollmentMetadataRow}>

          <SkeletonBlock

            width={16}

            height={16}

          />

          <SkeletonBlock

            width="72%"

            height={14}

          />

        </View>


        {/* FECHA */}

        <View style={styles.enrollmentMetadataRow}>

          <SkeletonBlock

            width={16}

            height={16}

          />

          <SkeletonBlock

            width="60%"

            height={14}

          />

        </View>

      </View>


      {/* ACCIONES */}

      <View style={styles.enrollmentCardActions}>

        <SkeletonBlock

          height={48}

          borderRadius={radius.button}

        />

        <SkeletonBlock

          height={48}

          borderRadius={radius.button}

        />

      </View>

    </View>

  );

}

// ======================================================
// GRILLA ADAPTABLE DE SKELETONS DE INSCRIPCIONES
// ======================================================

function EnrollmentGridSkeleton({

  count = 4,

}) {

  const { width, fontScale } =
    useWindowDimensions();


  const [anchoContenedor, setAnchoContenedor] =
    React.useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(

      0,

      Math.min(

        width - 40,

        dimensions.contentMaxWidth

      )

    );


  // Mismo criterio que EnrollmentGrid.

  const cantidadColumnas =

    anchoDisponible >= 150 * 2 + spacing.sm &&

    fontScale <= 1.2

      ? 2

      : 1;


  const items = Array.from(

    { length: count },

    (_, index) => index

  );


  const filas = [];


  for (

    let i = 0;

    i < items.length;

    i += cantidadColumnas

  ) {

    filas.push(

      items.slice(i, i + cantidadColumnas)

    );

  }


  return (

    <View

      onLayout={evento => {

        setAnchoContenedor(

          evento.nativeEvent.layout.width

        );

      }}

      style={styles.enrollmentGrid}

    >

      {filas.map(fila => (

        <View

          key={fila[0]}

          style={styles.enrollmentGridRow}

        >

          {fila.map(index => (

            <View

              key={index}

              style={styles.enrollmentGridCell}

            >

              <EnrollmentCardSkeleton />

            </View>

          ))}


          {cantidadColumnas === 2 &&

            fila.length === 1 && (

              <View

                style={styles.enrollmentGridCell}

              />

            )}

        </View>

      ))}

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
      case 'enrollmentSummary':

  return <EnrollmentSummarySkeleton />;


case 'enrollmentGrid':

  return (

    <EnrollmentGridSkeleton

      count={safeCount}

    />

  );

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
        case 'detail':

        return <OpportunityDetailSkeleton />;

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
  // ======================================================
// DETALLE DE OPORTUNIDAD
// ======================================================

detailContainer: {

  width: '100%',

  gap: spacing.md,

},

detailTabs: {

  flexDirection: 'row',

  gap: spacing.xs,

},

detailTab: {

  flex: 1,

  width: 0,

  minWidth: 0,

},

detailInformation: {

  gap: spacing.xs,

},

detailCard: {

  width: '100%',

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.md,

  gap: spacing.sm,

},
// ======================================================
// SKELETON DEL RESUMEN DE INSCRIPCIONES
// ======================================================

enrollmentSummary: {

  width: '100%',

  flexDirection: 'row',

  alignItems: 'stretch',

  gap: spacing.xs,

},

enrollmentSummaryVertical: {

  flexDirection: 'column',

},

enrollmentMetric: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  alignItems: 'center',

  paddingVertical: spacing.sm,

  paddingHorizontal: spacing.xs,

  gap: spacing.xs,

},

enrollmentMetricHorizontal: {

  flex: 0,

  width: '100%',

  flexDirection: 'row',

  paddingHorizontal: spacing.md,

  gap: spacing.md,

},

enrollmentMetricContent: {

  width: '100%',

  alignItems: 'center',

  gap: spacing.xxs,

},

enrollmentMetricContentHorizontal: {

  flex: 1,

  width: undefined,

  minWidth: 0,

  alignItems: 'flex-start',

},

// ======================================================
// SKELETON DE TARJETAS DE INSCRIPCIÓN
// ======================================================

enrollmentGrid: {

  width: '100%',

  gap: spacing.sm,

},

enrollmentGridRow: {

  flexDirection: 'row',

  alignItems: 'stretch',

  gap: spacing.sm,

},

enrollmentGridCell: {

  flex: 1,

  minWidth: 0,

},

enrollmentCard: {

  flex: 1,

  minWidth: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  padding: spacing.sm,

  gap: spacing.sm,

},

enrollmentCardBody: {

  flex: 1,

  gap: spacing.sm,

},

enrollmentTitle: {

  gap: spacing.xxs,

},

enrollmentMetadataRow: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: spacing.xxs,

},

enrollmentCardActions: {

  marginTop: 'auto',

  borderTopWidth: 1,

  borderTopColor: colors.divider,

  paddingTop: spacing.sm,

  gap: spacing.xs,

},

});
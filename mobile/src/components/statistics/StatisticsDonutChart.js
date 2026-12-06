import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import Svg, {
  Circle,
  G,
} from 'react-native-svg';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import StatisticsEmptyState
  from './StatisticsEmptyState';

import { TabMotionContext } from '../motion/TabMotionContext';
import useReducedMotion
  from '../../hooks/useReducedMotion';

import {

  prepararDistribucionEstadistica,

  formatearCantidadEstadistica,

  formatearPorcentajeEstadistico,

} from './statisticsUtils';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN DEL GRÁFICO
// ======================================================

const VIEWBOX_SIZE = 180;

const CENTER = VIEWBOX_SIZE / 2;

const RADIUS = 70;

const STROKE_WIDTH = 22;

const CIRCUMFERENCE =
  2 * Math.PI * RADIUS;

const ANIMATION_DURATION = 650;


// ======================================================
// COMPONENTE SVG ANIMADO
// ======================================================

const AnimatedCircle =
  Animated.createAnimatedComponent(Circle);


// ======================================================
// CONSTRUIR LOS SEGMENTOS
// ======================================================

function construirSegmentos(items, total) {

  if (!total || total <= 0) {
    return [];
  }

  let offsetAcumulado = 0;

  return items
    .filter(item => item.value > 0)
    .map(item => {

      const longitud =
        (item.value / total) *
        CIRCUMFERENCE;

      const segmento = {

        ...item,

        length: longitud,

        offset: offsetAcumulado,

      };

      offsetAcumulado += longitud;

      return segmento;

    });

}


// ======================================================
// GRÁFICO DE DONA
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsDonutChart({

  data,

  totalLabel = 'Total',

  emptyTitle = 'Todavía no hay actividad',

  emptyDescription =
    'Los datos aparecerán cuando existan registros.',

  interactive = true,

  size = 170,

  style,

}) {

  const reducedMotion =
    useReducedMotion();
  const returningToTab = React.useContext(TabMotionContext).revisit;

  const { fontScale } =
    useWindowDimensions();

  const [selectedId, setSelectedId] =
    useState(null);

  const [availableWidth, setAvailableWidth] =
    useState(0);

  const progress = useRef(
    new Animated.Value(0)
  ).current;


  // ====================================================
  // PREPARAR DATOS
  // ====================================================

  const distribution =
    prepararDistribucionEstadistica(data);

  const {
    valid,
    total,
    items,
    hasData,
  } = distribution;

  const segments =
    construirSegmentos(items, total);

  const selectedItem =
    interactive
      ? items.find(
          item =>
            item.id === selectedId &&
            item.value > 0
        ) || null
      : null;

  const dataSignature =
    JSON.stringify(
      items.map(item => [

        item.id,

        item.value,

        item.color || colors.primary,

      ])
    );


  // ====================================================
  // DIMENSIONES ADAPTABLES
  // ====================================================

  const safeSize = Math.min(

    VIEWBOX_SIZE,

    Math.max(

      120,

      Number(size) || 170

    )

  );

const horizontalLayout =

  availableWidth >= safeSize + 216 &&

  fontScale <= 1.15;

  const chartSize =

    availableWidth > 0

      ? Math.min(
          safeSize,
          availableWidth
        )

      : safeSize;


  // ====================================================
  // ANIMACIÓN DE ENTRADA
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (
      reducedMotion ||
      returningToTab ||
      !valid ||
      !hasData
    ) {

      progress.setValue(1);

      return;

    }

    progress.setValue(0);

    const animation = Animated.timing(

      progress,

      {

        toValue: 1,

        duration: ANIMATION_DURATION,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

        isInteraction: false,

      }

    );

    animation.start();

    return () => {

      animation.stop();

    };

  }, [

    dataSignature,

    valid,

    hasData,

    reducedMotion,
    returningToTab,

    progress,

  ]);


  // ====================================================
  // LIMPIAR SELECCIÓN INVÁLIDA
  // ====================================================

  useEffect(() => {

    if (
      selectedId !== null &&
      !selectedItem
    ) {

      setSelectedId(null);

    }

  }, [

    selectedId,

    selectedItem,

  ]);


  // ====================================================
  // SELECCIONAR SEGMENTO
  // ====================================================

  const handleSelect = item => {

    if (
      !interactive ||
      item.value <= 0
    ) {
      return;
    }

    setSelectedId(current =>

      current === item.id

        ? null

        : item.id

    );

  };


  // ====================================================
  // DATOS INVÁLIDOS
  // ====================================================

  if (!valid) {

    return (

      <StatisticsEmptyState

        title="Información no disponible"

        description="No fue posible interpretar los datos de esta distribución."

        icon="alert-circle-outline"

        style={style}

      />

    );

  }


  // ====================================================
  // DISTRIBUCIÓN VACÍA
  // ====================================================

  if (!hasData) {

    return (

      <StatisticsEmptyState

        title={emptyTitle}

        description={emptyDescription}

        style={style}

      />

    );

  }


  // ====================================================
  // CONTENIDO CENTRAL
  // ====================================================

  const centralValue =

    selectedItem

      ? selectedItem.value

      : total;

  const centralLabel =

    selectedItem

      ? selectedItem.label

      : totalLabel;


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      onLayout={event => {

        const width =
          event.nativeEvent.layout.width;

        setAvailableWidth(current =>

          current === width
            ? current
            : width

        );

      }}

      style={[
        styles.container,
        style,
      ]}

    >

      <View
        style={[
          styles.chartLayout,
          horizontalLayout &&
            styles.horizontalLayout,
        ]}
      >

        {/* GRÁFICO */}

        <View

          style={[

            styles.chartContainer,

            {
              width: chartSize,
              height: chartSize,
            },

          ]}

        >

          <Svg

            width={chartSize}

            height={chartSize}

            viewBox={
              `0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`
            }

            accessible={false}

            accessibilityElementsHidden

            importantForAccessibility="no-hide-descendants"

          >

            {/* PISTA DE FONDO */}

            <Circle

              cx={CENTER}

              cy={CENTER}

              r={RADIUS}

              fill="none"

              stroke={colors.surfaceSecondary}

              strokeWidth={STROKE_WIDTH}

            />


            {/* SEGMENTOS */}

            <G
              rotation={-90}
              originX={CENTER}
              originY={CENTER}
            >

              {segments.map(segment => {

                const isSelected =

                  selectedItem?.id ===
                  segment.id;

                const isDimmed =

                  selectedItem !== null &&
                  !isSelected;

                const strokeWidth =

                  isSelected

                    ? STROKE_WIDTH + 4

                    : STROKE_WIDTH;

                const segmentOpacity =

                  isDimmed

                    ? 0.35

                    : 1;

        

                return (

                  <AnimatedCircle

                    key={segment.id}

                    cx={CENTER}

                    cy={CENTER}

                    r={RADIUS}

                    fill="none"

                    stroke={
                      segment.color ||
                      colors.primary
                    }

                    strokeWidth={strokeWidth}

                    strokeOpacity={segmentOpacity}

                    strokeDasharray={[

                      segment.length,

                      CIRCUMFERENCE -
                        segment.length,

                    ]}

                    strokeDashoffset={
                      -segment.offset
                    }

                    strokeLinecap="butt"

                    opacity={progress}

                    onPress={

                      interactive

                        ? () =>
                            handleSelect(segment)

                        : undefined

                    }

                  />

                );

              })}

            </G>

          </Svg>


          {/* VALOR CENTRAL */}

          <View

            pointerEvents="none"

            style={[
              styles.centerContent,
              {
                width: chartSize * 0.65,
              },
            ]}

          >

            <AppText

              variant="screenTitle"

              color={colors.textStrong}

              align="center"

              numberOfLines={1}

              adjustsFontSizeToFit

              style={styles.centralValue}

            >

              {formatearCantidadEstadistica(
                centralValue
              )}

            </AppText>

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              align="center"

              numberOfLines={2}

              style={styles.centralLabel}

            >

              {centralLabel}

            </AppText>

            {!!selectedItem && (

              <AppText

                variant="label"

                color={
                  selectedItem.color ||
                  colors.primary
                }

                style={styles.centralPercentage}

              >

                {formatearPorcentajeEstadistico(
                  selectedItem.percentage
                )}

              </AppText>

            )}

          </View>

        </View>

{/* LEYENDA INTERACTIVA */}

<View
  style={[
    styles.legend,
    horizontalLayout && styles.horizontalLegend,
  ]}
>

  {items.map((item, index) => {

    const isSelected =
      selectedItem?.id === item.id;

    const canSelect =
      interactive && item.value > 0;

    const isLast =
      index === items.length - 1;

    return (

      <View
        key={item.id}
        style={[
          styles.legendRow,
          !isLast && styles.legendDivider,
        ]}
      >

        <AnimatedPressable

          disabled={!canSelect}

          onPress={() => handleSelect(item)}

          scaleTo={0.98}

          accessibilityRole={
            canSelect ? 'button' : undefined
          }

          accessibilityState={{
            selected: isSelected,
            disabled: !canSelect,
          }}

          accessibilityLabel={[
            item.label,
            formatearCantidadEstadistica(item.value),
            formatearPorcentajeEstadistico(item.percentage),
          ].join(', ')}

          accessibilityHint={
            canSelect
              ? isSelected
                ? 'Tocá para volver al total'
                : 'Tocá para seleccionar este estado'
              : undefined
          }

          style={({ pressed }) => [

            styles.legendItem,

            isSelected &&
              styles.legendItemSelected,

            pressed &&
              canSelect &&
              styles.legendItemPressed,

          ]}

        >

          {/* IDENTIFICADOR DEL ESTADO */}

          <View

            style={[
              styles.legendDot,
              {
                backgroundColor:
                  item.color || colors.primary,
              },
            ]}

          />


          {/* INFORMACIÓN */}

          <View style={styles.legendTextContent}>

            <AppText

              variant="bodyMedium"

              color={colors.textStrong}

              style={styles.legendLabel}

            >

              {item.label}

            </AppText>


            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.legendValue}

            >

              {formatearCantidadEstadistica(item.value)}

              {' · '}

              {formatearPorcentajeEstadistico(
                item.percentage
              )}

            </AppText>

          </View>


          {/* INDICADOR DE SELECCIÓN */}

          {interactive && (

            <AppIcon

              name={
                isSelected
                  ? 'checkmark-circle'
                  : 'ellipse-outline'
              }

              size={21}

              color={
                isSelected
                  ? colors.primary
                  : canSelect
                    ? colors.textSecondary
                    : colors.disabled
              }

              style={styles.selectionIcon}

            />

          )}

        </AnimatedPressable>

      </View>

    );

  })}

</View>
      </View>


      {/* INDICACIÓN DE INTERACTIVIDAD */}

      {interactive &&
        segments.length > 0 && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

            style={styles.interactionHint}

          >

           {selectedItem

  ? 'Tocá nuevamente para ver el total.'

  : 'Seleccioná un estado para ver sus datos.'}

          </AppText>

        )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    gap: spacing.sm,

  },

 chartLayout: {

  alignItems: 'center',

  gap: spacing.sm,

},
  horizontalLayout: {

    flexDirection: 'row',

    alignItems: 'center',

  },

  chartContainer: {

    position: 'relative',

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  centerContent: {

    position: 'absolute',

    alignItems: 'center',

    justifyContent: 'center',

  },

  centralValue: {

    fontSize: 28,

    lineHeight: 34,

    letterSpacing: -0.6,

  },

centralLabel: {

  fontSize: 12,

  lineHeight: 16,

},
centralPercentage: {

  fontSize: 13,

  lineHeight: 17,

  marginTop: 1,

},
  legend: {

  width: '100%',

},

horizontalLegend: {

  flex: 1,

  width: undefined,

  minWidth: 0,

},

legendRow: {

  width: '100%',

  paddingVertical: 2,

},

legendDivider: {

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

legendItem: {

  width: '100%',

  minHeight: 50,

  flexDirection: 'row',

  alignItems: 'center',

  paddingHorizontal: spacing.xs,

  paddingVertical: 6,

  gap: 8,

  borderRadius: radius.sm,

},

legendItemSelected: {

  backgroundColor: colors.primarySoft,

},

legendItemPressed: {

  backgroundColor: colors.surfaceSecondary,

},

legendDot: {

  width: 10,

  height: 10,

  borderRadius: 5,

  flexShrink: 0,

},

legendTextContent: {

  flex: 1,

  minWidth: 0,

  gap: 2,

},

legendLabel: {

  fontSize: 14,

  lineHeight: 20,

},

legendValue: {

  fontSize: 13,

  lineHeight: 19,

},

selectionIcon: {

  flexShrink: 0,

},

interactionHint: {

  fontSize: 12,

  lineHeight: 17,

},
});
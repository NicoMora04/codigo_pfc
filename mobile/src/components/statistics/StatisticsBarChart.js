import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import StatisticsProgressBar
  from './StatisticsProgressBar';

import StatisticsEmptyState
  from './StatisticsEmptyState';

import {

  prepararDistribucionEstadistica,

  ordenarDistribucionEstadistica,

  formatearCantidadEstadistica,

  formatearPorcentajeEstadistico,

} from './statisticsUtils';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// GRÁFICO DE BARRAS HORIZONTALES
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsBarChart({

  data,

  totalLabel = 'registros',

  initialVisibleCount = 4,

  expandable = true,

  showTotal = true,

  showPercentage = true,

  emptyTitle = 'Todavía no hay actividad',

  emptyDescription =
    'La distribución se mostrará cuando existan registros.',

  style,

}) {

  const [expanded, setExpanded] =
    useState(false);


  // ====================================================
  // PREPARAR DISTRIBUCIÓN COMPLETA
  // ====================================================

  const distribution =
    prepararDistribucionEstadistica(data);

  const {

    valid,

    total,

    items,

    hasData,

  } = distribution;


  const orderedItems =
    ordenarDistribucionEstadistica(items);


  const safeVisibleCount =

    Number.isSafeInteger(initialVisibleCount) &&
    initialVisibleCount > 0

      ? initialVisibleCount

      : 4;


  const canExpand =

    expandable &&

    orderedItems.length > safeVisibleCount;


  const visibleItems =

    canExpand && !expanded

      ? orderedItems.slice(
          0,
          safeVisibleCount
        )

      : orderedItems;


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
  // DISTRIBUCIÓN SIN CATEGORÍAS
  // ====================================================

  if (items.length === 0) {

    return (

      <StatisticsEmptyState

        title={emptyTitle}

        description={emptyDescription}

        style={style}

      />

    );

  }


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View
      style={[
        styles.container,
        style,
      ]}
    >

      {/* TOTAL DE REGISTROS */}

      {showTotal && (

        <View style={styles.summary}>

          <AppText

            variant="sectionTitle"

            color={colors.primaryDark}

            style={styles.totalValue}

          >

            {formatearCantidadEstadistica(total)}

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            {totalLabel}

          </AppText>

        </View>

      )}


      {/* DISTRIBUCIÓN SIN ACTIVIDAD */}

      {!hasData && (

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.emptyMessage}

        >

          {emptyDescription}

        </AppText>

      )}


      {/* BARRAS */}

      <View style={styles.items}>

        {visibleItems.map(item => {

          const itemColor =

            item.color ||
            colors.primary;

          const iconBackground =

            item.backgroundColor ||
            colors.primarySoft;

          const percentageText =

            formatearPorcentajeEstadistico(
              item.percentage
            );

          return (

            <View

              key={item.id}

              accessible

              accessibilityLabel={[

                item.label,

                `${formatearCantidadEstadistica(
                  item.value
                )} registros`,

                showPercentage &&

                  item.percentage !== null

                    ? percentageText

                    : null,

              ]
                .filter(Boolean)
                .join(', ')}

              style={styles.item}

            >

              {/* ICONO */}

              {!!item.icon && (

                <View

                  style={[

                    styles.iconContainer,

                    {
                      backgroundColor:
                        iconBackground,
                    },

                  ]}

                >

                  <AppIcon

                    name={item.icon}

                    size={21}

                    color={itemColor}

                  />

                </View>

              )}


              {/* INFORMACIÓN */}

              <View style={styles.itemContent}>

                <View style={styles.itemHeader}>

                  <AppText

                    variant="body"

                    color={colors.textStrong}

                    style={styles.itemLabel}

                  >

                    {item.label}

                  </AppText>

                  <AppText

                    variant="sectionTitle"

                    color={colors.textStrong}

                    style={styles.itemValue}

                  >

                    {formatearCantidadEstadistica(
                      item.value
                    )}

                  </AppText>

                </View>


                {/* BARRA PROPORCIONAL */}

                <StatisticsProgressBar

                  percentage={item.percentage}

                  color={itemColor}

                  height={8}

                />


                {/* PORCENTAJE */}

                {showPercentage && (

                  <AppText

                    variant="secondary"

                    color={colors.textSecondary}

                    align="right"

                    style={styles.percentage}

                  >

                    {percentageText}

                  </AppText>

                )}

              </View>

            </View>

          );

        })}

      </View>


      {/* EXPANDIR / CONTRAER */}

      {canExpand && (

        <AnimatedPressable

          onPress={() => {

            setExpanded(current => !current);

          }}

          accessibilityRole="button"

          accessibilityState={{
            expanded,
          }}

          accessibilityLabel={

            expanded

              ? 'Mostrar menos categorías'

              : `Mostrar las ${items.length} categorías`

          }

          scaleTo={0.98}

          style={({ pressed }) => [

            styles.expandButton,

            pressed &&
              styles.expandButtonPressed,

          ]}

        >

          <AppText

            variant="buttonSmall"

            color={colors.primary}

          >

            {expanded

              ? 'Ver menos'

              : `Ver las ${items.length} categorías`}

          </AppText>

          <AppIcon

            name={

              expanded

                ? 'chevron-up'

                : 'chevron-down'

            }

            size={17}

            color={colors.primary}

          />

        </AnimatedPressable>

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

    gap: spacing.md,

  },

  summary: {

    flexDirection: 'row',

    alignItems: 'baseline',

    flexWrap: 'wrap',

    gap: spacing.xs,

    paddingBottom: spacing.xs,

  },

  totalValue: {

    fontSize: 25,

    lineHeight: 32,

    letterSpacing: -0.5,

  },

  emptyMessage: {

    fontSize: 12,

    lineHeight: 18,

  },

  items: {

    gap: spacing.md,

  },

  item: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

  },

  iconContainer: {

    width: 40,

    height: 40,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

itemContent: {

  flex: 1,

  minWidth: 0,

  gap: 4,

},

  itemHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },
itemLabel: {

  flex: 1,

  fontSize: 14,

  lineHeight: 20,

},
 itemValue: {

  fontSize: 17,

  lineHeight: 23,

},

percentage: {

  fontSize: 12,

  lineHeight: 17,

},
  expandButton: {

    minHeight: 44,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xs,

    borderRadius: radius.md,

  },

  expandButtonPressed: {

    backgroundColor: colors.primarySoft,

  },

});

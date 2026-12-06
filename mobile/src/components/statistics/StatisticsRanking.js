import useTabActive from '../navigation/TabActivityContext';
import React, {
  useRef,
  useLayoutEffect,
} from 'react';

import {
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';


import AnimatedPressable
  from '../motion/AnimatedPressable';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import StatisticsProgressBar
  from './StatisticsProgressBar';

import StatisticsEmptyState
  from './StatisticsEmptyState';



import {

  obtenerCantidadEstadistica,

  calcularLongitudComparativa,

  formatearCantidadEstadistica,

} from './statisticsUtils';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// NORMALIZAR DATOS DEL RANKING
// ======================================================

function prepararRanking(data) {

  if (!Array.isArray(data)) {
    return null;
  }

  const ids = new Set();

  const items = [];

  for (const item of data) {

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return null;
    }

    if (
      typeof item.id !== 'string' &&
      typeof item.id !== 'number'
    ) {
      return null;
    }

    const id =
      String(item.id).trim();

    const label =

      typeof item.label === 'string'

        ? item.label.trim()

        : '';

    const value =
      obtenerCantidadEstadistica(
        item.value
      );

    if (
      !id ||
      !label ||
      value === null ||
      ids.has(id)
    ) {
      return null;
    }

    ids.add(id);

    if (value === 0) {
      continue;
    }

    items.push({

      ...item,

      id,

      label,

      value,

    });

  }

  // Ordenamiento estable:
  // ante igualdad se conserva el orden del backend.

  return items.sort(
    (a, b) => b.value - a.value
  );

}


// ======================================================
// RANKING REUTILIZABLE
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export default function StatisticsRanking({

  data,

  maxItems = 5,

  defaultIcon = 'people-outline',

  color = colors.primary,

  highlightFirst = true,

  unitLabel,
  onViewProfile,

loadingProfileId = null,

  comparisonDescription =
    'Las barras comparan cada valor con el mayor valor del ranking.',

  emptyTitle = 'Todavía no hay resultados',

  emptyDescription =
    'El ranking aparecerá cuando exista actividad registrada.',

  style,

}) {

  const tabActive = useTabActive();
  const rowRefs = useRef(new Map());
  const medicionPendienteRef = useRef(null);
  const montadoRef = useRef(false);

  // MOD-60.4: cancelar mediciones nativas al desmontar el ranking.
  useLayoutEffect(() => {
    montadoRef.current = tabActive;
    return () => {
      montadoRef.current = false;
      const pendiente = medicionPendienteRef.current;
      if (pendiente) clearTimeout(pendiente.timer);
      medicionPendienteRef.current = null;
    };
  }, [tabActive]);

  const handleViewProfile = item => {
    if (!montadoRef.current || medicionPendienteRef.current ||
        typeof onViewProfile !== 'function' || loadingProfileId !== null) {
      return;
    }

    const row = rowRefs.current.get(item.id);
    const pendiente = { timer: null };
    medicionPendienteRef.current = pendiente;

    const finalizar = origin => {
      if (!montadoRef.current || medicionPendienteRef.current !== pendiente) return;
      clearTimeout(pendiente.timer);
      medicionPendienteRef.current = null;
      // Una fila retirada o reemplazada ya no representa la selección original.
      if (rowRefs.current.get(item.id) !== row) return;
      onViewProfile(item, origin);
    };

    if (!row || typeof row.measureInWindow !== 'function') {
      finalizar(null);
      return;
    }

    // Si Android no entrega la medición, abrir sin animación de origen.
    // El callback nativo tardío será descartado por identidad de solicitud.
    pendiente.timer = setTimeout(() => finalizar(null), 500);
    try {
      row.measureInWindow((x, y, width, height) => {
        const originValido = [x, y, width, height].every(Number.isFinite) &&
          width > 0 && height > 0;
        finalizar(originValido ? { x, y, width, height } : null);
      });
    } catch (error) {
      finalizar(null);
    }
  };

  const items =
    prepararRanking(data);

  const valid =
    items !== null;


  // ====================================================
  // DATOS INVÁLIDOS
  // ====================================================

  if (!valid) {

    return (

      <StatisticsEmptyState

        title="Información no disponible"

        description="No fue posible interpretar los datos del ranking."

        icon="alert-circle-outline"

        style={style}

      />

    );

  }


  // ====================================================
  // RANKING VACÍO
  // ====================================================

  if (items.length === 0) {

    return (

      <StatisticsEmptyState

        title={emptyTitle}

        description={emptyDescription}

        icon="podium-outline"

        style={style}

      />

    );

  }


  // ====================================================
  // MAGNITUDES COMPARATIVAS
  // ====================================================

  const safeMaxItems =

    Number.isSafeInteger(maxItems) &&
    maxItems > 0

      ? maxItems

      : 5;


  const visibleItems =
    items.slice(0, safeMaxItems);

  const maximumValue =
    visibleItems[0].value;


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
      {/* RESUMEN DEL RANKING */}

<View style={styles.rankingSummary}>

  <View style={styles.topBadge}>

    <AppIcon

      name="stats-chart-outline"

      size={15}

      color={colors.primary}

    />

    <AppText

      variant="label"

      color={colors.primaryDark}

      style={styles.topBadgeText}

    >

      Top {safeMaxItems}

    </AppText>

  </View>


  <AppText

    variant="secondary"

    color={colors.textSecondary}

    style={styles.resultsCount}

  >

    {visibleItems.length}

    {visibleItems.length === 1
      ? ' resultado'
      : ' resultados'}

  </AppText>

</View>

      {visibleItems.map((item, index) => {

        const position =
          index + 1;

        const first =
          index === 0 &&
          highlightFirst;

        const relativeLength =
          calcularLongitudComparativa(

            item.value,

            maximumValue

          );

        const itemColor =
          item.color || color;
        
          const canViewProfile =
  typeof onViewProfile === 'function';

const loadingProfile =
  loadingProfileId !== null &&
  String(loadingProfileId) === String(item.id);

const profileRequestInProgress =
  loadingProfileId !== null;

        return (

          <View

            key={item.id}
              ref={node => {

    if (node) {

      rowRefs.current.set(item.id, node);

    } else {

      rowRefs.current.delete(item.id);

    }

  }}

  collapsable={false}

            accessible={!canViewProfile}

            accessibilityLabel={[

              `Posición ${position}`,

              item.label,

              formatearCantidadEstadistica(
                item.value
              ),

              unitLabel,

            ]
              .filter(Boolean)
              .join(', ')}

            style={[

              styles.row,

              first && styles.firstRow,

            ]}

          >

            {/* POSICIÓN */}

            <View

              style={[

                styles.positionContainer,

                first &&
                  styles.firstPositionContainer,

              ]}

            >

              <AppText

                variant="label"

                color={

                  first

                    ? colors.primary

                    : colors.textSecondary

                }

                style={styles.position}

              >

                {position}

              </AppText>

            </View>


            {/* ICONO */}

            <View

              style={[

                styles.iconContainer,

                {

                  backgroundColor:

                    item.backgroundColor ||

                    colors.primarySoft,

                },

              ]}

            >

              <AppIcon

                name={
                  item.icon || defaultIcon
                }

                size={21}

                color={itemColor}

              />

            </View>


            {/* SEPARADOR VERTICAL */}

<View
  pointerEvents="none"
  style={styles.verticalDivider}
/>

{/* INFORMACIÓN */}

<View style={styles.content}>

              <View style={styles.header}>

                <AppText

                  variant="body"

                  color={colors.textStrong}

                  style={styles.label}

                >

                  {item.label}

                </AppText>

                <AppText

                  variant="sectionTitle"

                  color={

                    first

                      ? colors.primaryDark

                      : colors.textStrong

                  }

                  style={styles.value}

                >

                  {formatearCantidadEstadistica(
                    item.value
                  )}

                </AppText>

              </View>


              {/* BARRA RELATIVA AL MAYOR VALOR */}

              <StatisticsProgressBar

                percentage={relativeLength}

                color={itemColor}

                height={6}

              />


              {!!item.subtitle && (

                <AppText

                  variant="secondary"

                  color={colors.textSecondary}

                  style={styles.subtitle}

                >

                  {item.subtitle}

                </AppText>

              )}

       {/* SEPARADOR HORIZONTAL */}

{canViewProfile && (

  <View
    pointerEvents="none"
    style={styles.horizontalDivider}
  />

)}

{/* CONSULTAR PERFIL */}

{canViewProfile && (

  <AnimatedPressable

   onPress={() => handleViewProfile(item)}

    disabled={profileRequestInProgress}

    accessibilityRole="button"

    accessibilityLabel={
      `Ver perfil de ${item.label}`
    }

    accessibilityState={{
      disabled: profileRequestInProgress,
      busy: loadingProfile,
    }}

    scaleTo={0.98}

    style={({ pressed }) => [

      styles.profileAction,

      pressed &&
        styles.profileActionPressed,

      profileRequestInProgress &&
        !loadingProfile &&
        styles.profileActionDisabled,

    ]}

  >

    {loadingProfile ? (

      <ActivityIndicator

        size="small"

        color={colors.primary}

      />

    ) : (

      <>

        <AppText

          variant="buttonSmall"

          color={colors.primary}

          style={styles.profileActionLabel}

        >

          Ver perfil

        </AppText>

        <AppIcon

          name="chevron-forward-outline"

          size={15}

          color={colors.primary}

        />

      </>

    )}

  </AnimatedPressable>

)}

            </View>

          </View>

        );

      })}


      {/* EXPLICACIÓN DE LA ESCALA */}

      {!!comparisonDescription && (

        <View style={styles.comparisonNote}>

          <AppIcon

            name="information-circle-outline"

            size={15}

            color={colors.textSecondary}

          />

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.comparisonText}

          >

            {comparisonDescription}

          </AppText>

        </View>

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

    gap: spacing.xs,

  },

  row: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.sm,

    paddingHorizontal: spacing.xs,

   borderRadius: radius.md,
borderWidth: 1,
borderColor: 'transparent',

  },

 content: {

  flex: 1,

  minWidth: 0,

  gap: 4,

},
  positionContainer: {

    minWidth: 25,

    minHeight: 30,

    alignItems: 'center',

    justifyContent: 'center',

  },

firstPositionContainer: {
  backgroundColor: 'transparent',
},

  position: {

    fontSize: 14,

  },

  iconContainer: {

    width: 38,

    height: 38,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },
  // ======================================================
// SEPARADORES DEL RESULTADO
// ======================================================

verticalDivider: {

  width: 1,

  alignSelf: 'stretch',

  backgroundColor: colors.divider,

  marginVertical: 2,

},

horizontalDivider: {

  width: '100%',

  height: 1,

  backgroundColor: colors.divider,

},

content: {

  flex: 1,

  minWidth: 0,

  gap: 4,

},

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    gap: spacing.sm,

  },

label: {

  flex: 1,

  fontSize: 15,

  lineHeight: 22,

},
value: {

  fontSize: 18,

  lineHeight: 24,

},

  subtitle: {

  fontSize: 12,

  lineHeight: 17,

},

  comparisonNote: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    paddingTop: spacing.sm,

  },

comparisonText: {

  flex: 1,

  fontSize: 12,

  lineHeight: 18,

},
rankingSummary: {

  width: '100%',

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  flexWrap: 'wrap',

  gap: spacing.xs,

  paddingVertical: spacing.sm,

},

topBadge: {

  flexDirection: 'row',

  alignItems: 'center',

  gap: 6,

  backgroundColor: colors.primarySoft,

  borderRadius: radius.sm,

  paddingHorizontal: spacing.sm,

  paddingVertical: 6,

},

topBadgeText: {

  fontSize: 13,

  lineHeight: 18,

},

resultsCount: {

  fontSize: 12,

  lineHeight: 18,

},
profileAction: {

  flexDirection: 'row',

  alignItems: 'center',

  alignSelf: 'flex-end',

  justifyContent: 'flex-end',

  gap: 5,

  minHeight: 44,

  minWidth: 90,

  paddingHorizontal: spacing.xs,

},

profileActionLabel: {

  fontSize: 13,

  lineHeight: 19,

},

profileActionPressed: {

  opacity: 0.65,

},

profileActionDisabled: {

  opacity: 0.5,

},
});
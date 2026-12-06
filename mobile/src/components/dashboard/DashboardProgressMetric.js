import React, {
  useLayoutEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  StyleSheet,
  Easing,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import { TabMotionContext } from '../motion/TabMotionContext';
import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import InfoPopover from '../ui/InfoPopover';


// ======================================================
// INDICADOR PORCENTUAL CON BARRA ANIMADA
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function DashboardProgressMetric({

  title,

  description,

  value,

  numerator,

  denominator,

  icon = 'stats-chart-outline',

  color = colors.primary,

  style,
  
  compact = false,


}) {

  const reducedMotion = useReducedMotion();
  const returningToTab = React.useContext(TabMotionContext).revisit;

  const progress = useRef(
    new Animated.Value(0)
  ).current;


  // ====================================================
  // VALIDACIÓN DEL VALOR
  // ====================================================

  const numericValue = Number(value);

  const hasDenominator =

    denominator !== null &&
    denominator !== undefined;

  const hasData =

    value !== null &&
    value !== undefined &&
    Number.isFinite(numericValue) &&
    numericValue >= 0 &&
    numericValue <= 100 &&
    (
      !hasDenominator ||
      (
        Number.isFinite(Number(denominator)) &&
        Number(denominator) > 0
      )
    );


  const targetValue = hasData
    ? numericValue
    : 0;


  // ====================================================
  // ANIMACIÓN
  // ====================================================

  useLayoutEffect(() => {

    progress.stopAnimation();

    if (reducedMotion || returningToTab || !hasData) {

      progress.setValue(targetValue);

      return;

    }


    const animation = Animated.timing(

      progress,

      {

        toValue: targetValue,

        duration: 650,

        easing: Easing.out(Easing.cubic),

        useNativeDriver: false,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [
    targetValue,
    reducedMotion,
    returningToTab,
    hasData,
    progress,
  ]);


  const animatedWidth = progress.interpolate({

    inputRange: [0, 100],

    outputRange: ['0%', '100%'],

    extrapolate: 'clamp',

  });


  // ====================================================
  // FORMATEAR PORCENTAJE
  // ====================================================

  const formattedValue = hasData

    ? `${numericValue.toLocaleString(
        'es-AR',
        {
          maximumFractionDigits: 1,
        }
      )}%`

    : '—';


  const showCounts =

    hasData &&
    numerator !== null &&
    numerator !== undefined &&
    hasDenominator &&
    Number.isFinite(Number(numerator)) &&
    Number(numerator) >= 0 &&
    Number(numerator) <= Number(denominator);


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

    style={[
  styles.container,
  compact && styles.containerCompact,
  style,
]}
      accessible

      accessibilityLabel={[

        title,

        hasData
          ? formattedValue
          : 'Sin datos suficientes',

        description,

        showCounts
          ? `${numerator} de ${denominator}`
          : null,

      ]
        .filter(Boolean)
        .join('. ')}

    >

      {/* ENCABEZADO */}

      <View style={[
  styles.header,
  compact && styles.headerCompact,
]}>

       {!compact && (

  <View style={styles.iconContainer}>

    <AppIcon
      name={icon}
      size={20}
      color={color}
    />

  </View>

)}


        <AppText

          variant="body"
style={[
  styles.title,
  compact && styles.titleCompact,
]}
        >

          {title}

        </AppText>

        {!!description && (

  <InfoPopover

    title={title}

    description={description}

    iconSize={17}

  />

)}


        <AppText

          variant="sectionTitle"

          color={colors.primaryDark}

          style={[
  styles.value,
  compact && styles.valueCompact,
]}

        >

          {formattedValue}

        </AppText>

      </View>


     

      {/* BARRA DE PROGRESO */}

      {hasData ? (

        <>

         <View style={[
  styles.progressTrack,
  compact && styles.progressTrackCompact,
]}>

            <Animated.View

              style={[

                styles.progressFill,

                {

                  width: animatedWidth,

                  backgroundColor: color,

                },

              ]}

            />

          </View>


          {showCounts && (

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.countText}

            >

              {numerator} de {denominator}

            </AppText>

          )}

        </>

      ) : (

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          style={styles.countText}

        >

          Sin datos suficientes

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

  paddingVertical: spacing.sm,

  gap: spacing.xs,

},

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  iconContainer: {

    width: 34,

    height: 34,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  title: {

    flex: 1,

    fontSize: 13,

    lineHeight: 19,

  },

  value: {

    fontSize: 21,

    lineHeight: 28,

  },

  description: {

    fontSize: 12,

    lineHeight: 18,

  },

  progressTrack: {

    height: 7,

    width: '100%',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: 8,

    overflow: 'hidden',

    marginTop: spacing.xs,

  },

  progressFill: {

    height: '100%',

    borderRadius: 8,

  },

  countText: {

    fontSize: 11,

    textAlign: 'right',

    marginTop: 2,

  },
  // ======================================================
// VARIANTE COMPACTA PARA DETALLES INDIVIDUALES
// ======================================================

containerCompact: {

  paddingVertical: spacing.xs,

  gap: 3,

},

headerCompact: {

  gap: spacing.xs,

},

titleCompact: {

  fontSize: 13,

  lineHeight: 18,

},

valueCompact: {

  fontSize: 15,

  lineHeight: 21,

},

progressTrackCompact: {

  height: 5,

  marginTop: 4,

},

});
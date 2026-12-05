import React, {
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import DashboardMetricRow
  from './DashboardMetricRow';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// DIMENSIÓN ESTADÍSTICA DESPLEGABLE
// ======================================================

export default function DashboardAccordionSection({

  title,

  icon,

  metrics = [],

  expanded = false,

  onToggle,

  showDivider = true,

}) {

  const reducedMotion = useReducedMotion();

  const rotation = useRef(

    new Animated.Value(
      expanded ? 1 : 0
    )

  ).current;


  // ====================================================
  // ANIMACIÓN DE FLECHA
  // ====================================================

  useEffect(() => {

    rotation.stopAnimation();

    if (reducedMotion) {

      rotation.setValue(
        expanded ? 1 : 0
      );

      return;

    }

    const animation = Animated.timing(

      rotation,

      {

        toValue: expanded ? 1 : 0,

        duration: 200,

        useNativeDriver: true,

      }

    );

    animation.start();

    return () => animation.stop();

  }, [
    expanded,
    reducedMotion,
    rotation,
  ]);


  const rotate = rotation.interpolate({

    inputRange: [0, 1],

    outputRange: ['0deg', '180deg'],

  });


  return (

    <View>

      {/* ENCABEZADO DESPLEGABLE */}

      <AnimatedPressable

        onPress={onToggle}

        scaleTo={0.99}

        accessibilityRole="button"

        accessibilityState={{ expanded }}

        accessibilityLabel={title}

        style={styles.header}

      >

        <View

          style={[

            styles.iconContainer,

            expanded && styles.activeIcon,

          ]}

        >

          <AppIcon

            name={icon}

            size={21}

            color={colors.primary}

          />

        </View>


        <AppText

          variant="sectionTitle"

          color={
            expanded
              ? colors.primary
              : colors.primaryDark
          }

          style={styles.title}

        >

          {title}

        </AppText>


        <Animated.View

          style={{

            transform: [
              { rotate },
            ],

          }}

        >

          <AppIcon

            name="chevron-down-outline"

            size={19}

            color={colors.primary}

          />

        </Animated.View>

      </AnimatedPressable>


      {/* INDICADORES */}

      {expanded && (

        <View style={styles.metrics}>

          {metrics.map(metric => (

            <DashboardMetricRow

              key={metric.id}

              title={metric.title}

              value={metric.value}

              description={metric.description}

            />

          ))}

        </View>

      )}


      {/* SEPARADOR */}

      {showDivider && (

        <View style={styles.divider} />

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 62,

    gap: spacing.sm,

  },

  iconContainer: {

    width: 36,

    height: 36,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  activeIcon: {

    backgroundColor: colors.primarySoft,

  },

  title: {

    flex: 1,

    fontSize: 16,

    lineHeight: 23,

  },

  metrics: {

    paddingLeft: spacing.sm,

    paddingBottom: spacing.sm,

  },

  divider: {

    height: 1,

    backgroundColor: colors.divider,

  },

});
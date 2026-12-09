import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  LayoutAnimation,
  useWindowDimensions,
} from 'react-native';

import AppText from './AppText';
import AppIcon from './AppIcon';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// COMPONENTE EXPANDIBLE INTERNO
// ======================================================

function ExpandableContent({

  texto,

  maxLines,

  variant,

  color,

  textStyle,

  style,

  accessibilityName,

}) {

  const reduceMotion = useReducedMotion();

  const [expandido, setExpandido] =
    useState(false);

  const [requiereExpansion, setRequiereExpansion] =
    useState(false);


  // ====================================================
  // MEDIR EL TEXTO COMPLETO
  // ====================================================

  const medirTexto = event => {

    const cantidadLineas =
      event.nativeEvent.lines.length;

    const necesitaExpansion =
      cantidadLineas > maxLines;

    setRequiereExpansion(
      necesitaExpansion
    );

    if (!necesitaExpansion) {

      setExpandido(false);

    }

  };


  // ====================================================
  // EXPANDIR O CONTRAER
  // ====================================================

  const alternarExpansion = () => {

    if (!reduceMotion) {

      LayoutAnimation.configureNext({

        duration: 250,

        update: {

          type:
            LayoutAnimation.Types.easeInEaseOut,

        },

      });

    }

    setExpandido(actual => !actual);

  };


  return (

    <View style={[styles.container, style]}>

      {/* MEDICIÓN INVISIBLE */}

      <View

        pointerEvents="none"

        accessible={false}

        importantForAccessibility="no-hide-descendants"

        accessibilityElementsHidden

        style={styles.measurement}

      >

        <AppText

          variant={variant}

          color={color}

          style={textStyle}

          onTextLayout={medirTexto}

        >

          {texto}

        </AppText>

      </View>


      {/* TEXTO VISIBLE */}

      <AppText

        variant={variant}

        color={color}

        style={textStyle}

        numberOfLines={

          expandido
            ? undefined
            : maxLines

        }

        ellipsizeMode="tail"

        selectable={

          expandido ||
          !requiereExpansion

        }

      >

        {texto}

      </AppText>


      {/* CONTROL DE EXPANSIÓN */}

      {requiereExpansion && (

        <AnimatedPressable

          onPress={alternarExpansion}

          accessibilityRole="button"

          accessibilityState={{

            expanded: expandido,

          }}

          accessibilityLabel={

            expandido

              ? `Ver menos: ${accessibilityName}`

              : `Ver contenido completo: ${accessibilityName}`

          }

          style={styles.expandButton}

        >

          <AppText

            variant="buttonSmall"

            color={colors.primary}

          >

            {expandido
              ? 'Ver menos'
              : 'Ver más'}

          </AppText>

          <AppIcon

            name={

              expandido

                ? 'chevron-up-outline'

                : 'chevron-down-outline'

            }

            size={18}

            color={colors.primary}

          />

        </AnimatedPressable>

      )}

    </View>

  );

}


// ======================================================
// COMPONENTE PÚBLICO
// ======================================================

export default function ExpandableText({

  text,

  maxLines = 4,

  variant = 'body',

  color = colors.text,

  textStyle,

  style,

  accessibilityName = 'Texto',

}) {

  const {

    width,

    fontScale,

  } = useWindowDimensions();

  const texto =

    typeof text === 'string'

      ? text.trim()

      : '';

  if (!texto) {

    return null;

  }

  return (

    <ExpandableContent

      key={JSON.stringify([

        texto,

        width,

        fontScale,

        maxLines,

      ])}

      texto={texto}

      maxLines={maxLines}

      variant={variant}

      color={color}

      textStyle={textStyle}

      style={style}

      accessibilityName={accessibilityName}

    />

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    position: 'relative',

  },

  measurement: {

    position: 'absolute',

    top: 0,

    left: 0,

    right: 0,

    opacity: 0,

  },

  expandButton: {

    alignSelf: 'center',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    minHeight: 44,

    paddingHorizontal: spacing.lg,

    gap: spacing.xs,

    marginTop: spacing.xxs,

  },

});
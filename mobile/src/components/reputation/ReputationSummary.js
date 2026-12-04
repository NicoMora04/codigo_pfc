import React from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import AppText from '../ui/AppText';

import RatingStars from './RatingStars';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// NORMALIZAR RESUMEN DE REPUTACIÓN
// ======================================================

export function normalizarResumenReputacion(resumen) {

  const cantidadOriginal =
    resumen?.cantidad;

  const promedioOriginal =
    resumen?.promedio;

  const cantidad =
    Number(cantidadOriginal);

  const promedio =
    Number(promedioOriginal);


  const cantidadValida =

    cantidadOriginal != null &&
    cantidadOriginal !== '' &&
    Number.isInteger(cantidad) &&
    cantidad >= 0;


  const promedioValido =

    promedioOriginal != null &&
    promedioOriginal !== '' &&
    Number.isFinite(promedio) &&
    promedio >= 1 &&
    promedio <= 5;


  return {

    cantidad:
      cantidadValida ? cantidad : null,

    promedio:
      promedioValido ? promedio : null,

    sinValoraciones:
      cantidadValida && cantidad === 0,

    tieneValoraciones:
      cantidadValida &&
      cantidad > 0 &&
      promedioValido,

  };

}


// ======================================================
// RESUMEN REUTILIZABLE DE REPUTACIÓN
// ======================================================

export default function ReputationSummary({

  resumen,

  title = 'Reputación general',

  style,

}) {

  const { width, fontScale } =
    useWindowDimensions();


  const {

    cantidad,

    promedio,

    tieneValoraciones,

  } = normalizarResumenReputacion(resumen);


  const distribucionVertical =

    width < 360 ||
    fontScale > 1.2;


  const promedioFormateado =

    tieneValoraciones

      ? promedio.toFixed(1).replace('.', ',')

      : '—';


  const textoValoraciones =

    cantidad == null

      ? 'Valoraciones no disponibles'

      : cantidad === 1

        ? '1 valoración recibida'

        : `${cantidad.toLocaleString('es-AR')} valoraciones recibidas`;


  return (

    <View

      accessible

      accessibilityLabel={

        tieneValoraciones

          ? `${title}. ${promedioFormateado} de 5 estrellas. ${textoValoraciones}.`

          : `${title}. Sin puntuación disponible. ${textoValoraciones}.`

      }

      style={[
        styles.container,
        style,
      ]}

    >

      {/* TÍTULO */}

      <AppText

        variant="label"

        color={colors.textSecondary}

        style={styles.title}

      >

        {title}

      </AppText>


      {/* RESUMEN */}

      <View

        style={[
          styles.summaryContent,

          distribucionVertical &&
            styles.summaryContentVertical,
        ]}

      >

        {/* PROMEDIO */}

        <View style={styles.scoreContainer}>

          <AppText

            variant="display"

            color={colors.primaryDark}

            style={styles.score}

          >

            {promedioFormateado}

          </AppText>


          {tieneValoraciones && (

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              style={styles.maximum}

            >

              / 5

            </AppText>

          )}

        </View>


        {/* ESTRELLAS Y VALORACIONES */}

        <View

          style={[
            styles.ratingDetails,

            distribucionVertical &&
              styles.ratingDetailsVertical,
          ]}

        >

          <RatingStars

            promedio={
              tieneValoraciones ? promedio : 0
            }

            size={23}

            style={{
              justifyContent: distribucionVertical
                ? 'center'
                : 'flex-start',
            }}

          />


          <AppText

            variant="caption"

            color={colors.textSecondary}

            align={
              distribucionVertical
                ? 'center'
                : 'left'
            }

          >

            {textoValoraciones}

          </AppText>

        </View>

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    borderTopWidth: 1,

    borderBottomWidth: 1,

    borderColor: colors.divider,

    paddingVertical: spacing.md,

    gap: spacing.sm,

  },

  title: {

    fontWeight: '600',

  },

 summaryContent: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'center',

  paddingHorizontal: spacing.md,

  gap: spacing.lg,

},

  summaryContentVertical: {

    flexDirection: 'column',

    alignItems: 'center',

    gap: spacing.sm,

  },

  scoreContainer: {

    flexDirection: 'row',

    alignItems: 'baseline',

    gap: spacing.xxs,

    flexShrink: 0,

  },

  score: {

    fontSize: 36,

    lineHeight: 44,

    fontWeight: '700',

  },

  maximum: {

    fontSize: 15,

    fontWeight: '500',

  },

  ratingDetails: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  ratingDetailsVertical: {

    flex: 0,

    width: '100%',

    alignItems: 'center',

  },

});
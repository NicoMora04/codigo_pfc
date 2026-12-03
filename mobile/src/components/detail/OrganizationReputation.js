import React from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN
// ======================================================

const PUNTUACION_MAXIMA = 5;

const ESTRELLAS = [1, 2, 3, 4, 5];


// ======================================================
// NORMALIZAR REPUTACIÓN
// ======================================================

function normalizarReputacion(reputacion) {

  const cantidad = Number(
    reputacion?.cantidad ?? 0
  );

  const promedioOriginal =
    reputacion?.promedio;

  const promedio = Number(
    promedioOriginal
  );


  const cantidadValida =

    Number.isInteger(cantidad) &&

    cantidad >= 0;


  const promedioValido =

    promedioOriginal != null &&

    promedioOriginal !== '' &&

    Number.isFinite(promedio) &&

    promedio >= 1 &&

    promedio <= PUNTUACION_MAXIMA;


  return {

    cantidad:
      cantidadValida
        ? cantidad
        : null,

    promedio:
      promedioValido
        ? promedio
        : null,

    sinValoraciones:
      cantidadValida &&
      cantidad === 0,

    tieneValoraciones:

      cantidadValida &&

      cantidad > 0 &&

      promedioValido,

  };

}


// ======================================================
// REPRESENTACIÓN VISUAL DE ESTRELLAS
// ======================================================

function RatingStars({

  promedio = 0,

  size = 23,

}) {

  return (

    <View

      accessible={false}

      importantForAccessibility="no-hide-descendants"

      style={styles.stars}

    >

      {ESTRELLAS.map(numero => {

        // Determinar la proporción correspondiente
        // a cada estrella individual.

        const proporcion = Math.min(

          1,

          Math.max(

            0,

            promedio - (numero - 1)

          )

        );


        return (

          <View

            key={numero}

            style={{

              width: size,

              height: size,

              position: 'relative',

            }}

          >

            {/* ESTRELLA VACÍA */}

            <AppIcon

              name="star-outline"

              size={size}

              color={

                proporcion > 0

                  ? colors.accent

                  : colors.disabled

              }

            />


            {/* RELLENO PROPORCIONAL */}

            {proporcion > 0 && (

              <View

                pointerEvents="none"

                style={[

                  styles.starFill,

                  {

                    width: size * proporcion,

                    height: size,

                  },

                ]}

              >

                <View

                  style={{

                    width: size,

                    height: size,

                  }}

                >

                  <AppIcon

                    name="star"

                    size={size}

                    color={colors.accent}

                  />

                </View>

              </View>

            )}

          </View>

        );

      })}

    </View>

  );

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationReputation({

  reputacion,

  style,

}) {

  const {

    width,

    fontScale,

  } = useWindowDimensions();


  const {

    cantidad,

    promedio,

    tieneValoraciones,

    sinValoraciones,

  } = normalizarReputacion(reputacion);


  // Adaptar la distribución a pantallas estrechas
  // y configuraciones de accesibilidad.

  const distribucionVertical =

    width < 360 ||

    fontScale > 1.2;


  const promedioFormateado =

    tieneValoraciones

      ? promedio.toFixed(1).replace('.', ',')

      : null;


  const cantidadFormateada =

    tieneValoraciones

      ? cantidad.toLocaleString('es-AR')

      : null;


  const textoValoraciones =

    tieneValoraciones

      ? `${cantidadFormateada} ${
          cantidad === 1
            ? 'valoración'
            : 'valoraciones'
        }`

      : null;


  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="star-outline"

            size={25}

            color={colors.primary}

          />

        </View>


        <View style={styles.headerText}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Reputación institucional

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            La experiencia de otros voluntarios.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          ORGANIZACIÓN CON VALORACIONES
      =============================================== */}

      {tieneValoraciones ? (

        <View style={styles.ratingCard}>

          <View

            accessible

            accessibilityLabel={
              `${promedioFormateado} de 5 estrellas. ${textoValoraciones}.`
            }

            style={[

              styles.ratingSummary,

              distribucionVertical &&
                styles.ratingSummaryVertical,

            ]}

          >

            {/* PROMEDIO NUMÉRICO */}

            <View style={styles.scoreContainer}>

              <AppText

                variant="display"

                color={colors.primaryDark}

                align="center"

                style={styles.score}

              >

                {promedioFormateado}

              </AppText>


              <AppText

              variant="bodyMedium"

              color={colors.textSecondary}

              align="center"

              style={styles.scoreMaximum}

            >

              de 5

            </AppText>

            </View>


            {/* SEPARADOR VERTICAL */}

            {!distribucionVertical && (

              <View style={styles.verticalDivider} />

            )}


            {/* ESTRELLAS Y CANTIDAD */}

            <View

              style={[

                styles.ratingDetails,

                distribucionVertical &&
                  styles.ratingDetailsVertical,

              ]}

            >

              <RatingStars

                promedio={promedio}

                size={23}

              />

              <AppText

                variant="bodyMedium"

                color={colors.textStrong}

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


          {/* INFORMACIÓN SOBRE LAS VALORACIONES */}

          <View style={styles.ratingExplanation}>

            <AppIcon

              name="information-circle-outline"

              size={20}

              color={colors.primary}

            />

            <AppText

              variant="caption"

              color={colors.textSecondary}

              style={styles.explanationText}

            >

              Valoraciones realizadas por voluntarios que
              completaron actividades de esta organización.

            </AppText>

          </View>

        </View>


      /* ================================================
          ORGANIZACIÓN SIN VALORACIONES
      ================================================ */

      ) : sinValoraciones ? (

        <View style={styles.emptyCard}>

          <View style={styles.emptyIcon}>

            <AppIcon

              name="star-outline"

              size={32}

              color={colors.primary}

            />

          </View>


          <RatingStars

            promedio={0}

            size={22}

          />


          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

            align="center"

          >

            Aún no tiene valoraciones

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            Las valoraciones aparecerán cuando los
            voluntarios califiquen sus experiencias
            de participación.

          </AppText>

        </View>


      /* ================================================
          INFORMACIÓN INCONSISTENTE O NO DISPONIBLE
      ================================================ */

      ) : (

        <View style={styles.emptyCard}>

          <AppIcon

            name="information-circle-outline"

            size={28}

            color={colors.textSecondary}

          />

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

            align="center"

          >

            Reputación no disponible

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

          >

            No contamos con información suficiente
            para mostrar la reputación institucional.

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

    gap: spacing.md,

  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // TARJETA DE REPUTACIÓN
  // ====================================================

  ratingCard: {

    width: '100%',

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.lg,

    gap: spacing.md,

    ...shadows.card,

  },

  ratingSummary: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.lg,

  },

  ratingSummaryVertical: {

    flexDirection: 'column',

    gap: spacing.md,

  },

  scoreContainer: {

    alignItems: 'center',

    justifyContent: 'center',

  },

 score: {

  fontSize: 35,

  lineHeight: 40,

},

  verticalDivider: {

    width: 1,

    alignSelf: 'stretch',

    backgroundColor: colors.divider,

  },

  ratingDetails: {

    flex: 1,

    minWidth: 0,

    justifyContent: 'center',

    gap: spacing.xs,

  },

  ratingDetailsVertical: {

    flex: 0,

    width: '100%',

    alignItems: 'center',

  },


  // ====================================================
  // ESTRELLAS
  // ====================================================

  stars: {

    flexDirection: 'row',

    alignItems: 'center',

    flexWrap: 'wrap',

    gap: spacing.xxs,

  },

  starFill: {

    position: 'absolute',

    top: 0,

    left: 0,

    overflow: 'hidden',

  },


  // ====================================================
  // INFORMACIÓN COMPLEMENTARIA
  // ====================================================

  ratingExplanation: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    paddingTop: spacing.md,

  },

  explanationText: {

    flex: 1,

    minWidth: 0,

  },


  // ====================================================
  // ESTADOS ALTERNATIVOS
  // ====================================================

  emptyCard: {

    width: '100%',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.lg,

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

  },

  emptyIcon: {

    width: 60,

    height: 60,

    borderRadius: radius.full,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.xxs,

  },
  scoreMaximum: {

  fontSize: 16,

  lineHeight: 23,

},

});
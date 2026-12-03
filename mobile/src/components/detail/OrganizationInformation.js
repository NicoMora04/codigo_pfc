import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  StyleSheet,
  LayoutAnimation,
  useWindowDimensions,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// CONFIGURACIÓN
// ======================================================

const LINEAS_VISIBLES = 5;




// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationInformation({

  descripcion,

  style,

}) {

  const reduceMotion = useReducedMotion();

  const {
    width,
    fontScale,
  } = useWindowDimensions();


  const texto =

    typeof descripcion === 'string'

      ? descripcion.trim()

      : '';


  const [expandido, setExpandido] =
    useState(false);

  const [requiereExpansion, setRequiereExpansion] =
    useState(false);


  // ====================================================
  // RESTABLECER ESTADO
  // ====================================================

  useEffect(() => {

    setExpandido(false);

    setRequiereExpansion(false);

  }, [
    texto,
    width,
    fontScale,
  ]);


  // ====================================================
  // MEDIR CANTIDAD REAL DE LÍNEAS
  // ====================================================

  const medirDescripcion = event => {

    const cantidadLineas =
      event.nativeEvent.lines.length;

    setRequiereExpansion(

      cantidadLineas > LINEAS_VISIBLES

    );

  };


  // ====================================================
  // EXPANDIR O CONTRAER
  // ====================================================

  const alternarExpansion = () => {

    if (!reduceMotion) {

      LayoutAnimation.configureNext({

        duration: 250,

        update: {

          type: LayoutAnimation.Types.easeInEaseOut,

        },

      });

    }

    setExpandido(actual => !actual);

  };


  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="information-circle-outline"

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

            Sobre la organización

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Conocé su propósito y quiénes son.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          DESCRIPCIÓN INSTITUCIONAL
      =============================================== */}

      {texto ? (

        <View style={styles.descriptionContainer}>

          {/* MEDICIÓN INVISIBLE DEL TEXTO COMPLETO */}

          <View

            pointerEvents="none"

            accessible={false}

            importantForAccessibility="no-hide-descendants"

            style={styles.measurement}

          >

            <AppText

              variant="body"

              style={styles.description}

              onTextLayout={medirDescripcion}

            >

              {texto}

            </AppText>

          </View>


          {/* DESCRIPCIÓN VISIBLE */}

          <AppText

            variant="body"

            color={colors.text}

            style={styles.description}

            numberOfLines={

              expandido

                ? undefined

                : LINEAS_VISIBLES

            }

            ellipsizeMode="tail"

            selectable={expandido || !requiereExpansion}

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

                  ? 'Ver menos descripción'

                  : 'Ver descripción completa'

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

      ) : (

        /* =============================================
            ESTADO SIN DESCRIPCIÓN
        ============================================= */

        <View style={styles.emptyContainer}>

          <AppIcon

            name="document-text-outline"

            size={23}

            color={colors.textSecondary}

          />


          <AppText

            variant="secondary"

            color={colors.textSecondary}

            style={styles.emptyText}

          >

            Esta organización todavía no publicó
            una descripción institucional.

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

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

    paddingBottom: spacing.lg,

  },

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
  // DESCRIPCIÓN
  // ====================================================

  descriptionContainer: {

    width: '100%',

    position: 'relative',

  },

  description: {

    lineHeight: 25,

  },

  measurement: {

    position: 'absolute',

    top: 0,

    left: 0,

    right: 0,

    opacity: 0,

  },


  // ====================================================
  // CONTROL DE EXPANSIÓN
  // ====================================================

  expandButton: {

    alignSelf: 'center',

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    minHeight: 48,

    paddingHorizontal: spacing.lg,

    gap: spacing.xs,

    marginTop: spacing.xs,

  },


  // ====================================================
  // ESTADO SIN DESCRIPCIÓN
  // ====================================================

  emptyContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.md,

    padding: spacing.md,

    gap: spacing.sm,

  },

  emptyText: {

    flex: 1,

    minWidth: 0,

  },

});
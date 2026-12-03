import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppBadge,
} from '../ui';

import {
  colors,
  spacing,
  radius,
  getCategoryVisual,
} from '../../theme';

import {
  getUrgencyVisual,
} from '../../theme/urgencyVisuals';


// ======================================================
// CABECERA COMPACTA DE OPORTUNIDAD
// ======================================================

export default function OpportunityDetailHero({

  oportunidad,

  style,

}) {

  if (!oportunidad) {

    return null;

  }


  // ====================================================
  // IDENTIDAD VISUAL
  // ====================================================

  const categoria =

    oportunidad.tipo_actividad ||
    'Voluntariado';


  const visual =
    getCategoryVisual(categoria);


  const urgencia =
    getUrgencyVisual(
      oportunidad.urgencia
    );


  const titulo =

    typeof oportunidad.titulo === 'string' &&
    oportunidad.titulo.trim() !== ''

      ? oportunidad.titulo.trim()

      : 'Oportunidad de voluntariado';


  const organizacion =

    typeof oportunidad.organizacion === 'string'

      ? oportunidad.organizacion.trim()

      : '';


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

      {/* ============================================= */}
      {/* IDENTIDAD DE CATEGORÍA */}
      {/* ============================================= */}

      <View

        style={[

          styles.categoryBanner,

          {
            backgroundColor:
              visual.backgroundColor,
          },

        ]}

      >

        {/* ELEMENTO DECORATIVO */}

        <View

          pointerEvents="none"

          accessible={false}

          style={[

            styles.decorativeCircle,

            {
              backgroundColor:
                visual.iconColor,
            },

          ]}

        />


        {/* ICONO DE CATEGORÍA */}

        <View style={styles.iconContainer}>

          <AppIcon

            name={visual.icon}

            size={27}

            color={visual.iconColor}

          />

        </View>


        {/* NOMBRE DE CATEGORÍA */}

        <AppText

          variant="bodyMedium"

          color={visual.iconColor}

          style={styles.categoryLabel}

        >

          {categoria}

        </AppText>

      </View>


      {/* ============================================= */}
      {/* INFORMACIÓN PRINCIPAL */}
      {/* ============================================= */}

      <View style={styles.information}>

        {/* URGENCIA */}

        {urgencia && (

          <AppBadge

            label={urgencia.label}

            variant={urgencia.variant}

            icon={urgencia.icon}

            style={styles.urgencyBadge}

          />

        )}


        {/* TÍTULO */}

        <AppText

          variant="screenTitle"

          color={colors.textStrong}

          accessibilityRole="header"

          style={styles.title}

        >

          {titulo}

        </AppText>


        {/* ORGANIZACIÓN RESPONSABLE */}

        <View style={styles.organizationRow}>

          <View style={styles.organizationIcon}>

            <AppIcon

              name="business-outline"

              size={23}

              color={colors.primary}

            />

          </View>


          <View style={styles.organizationContent}>

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              Organizado por

            </AppText>


            <AppText

              variant="bodyMedium"

              color={

                organizacion

                  ? colors.primaryDark

                  : colors.textSecondary

              }

            >

              {organizacion ||
                'Organización no informada'}

            </AppText>

          </View>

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

    gap: spacing.sm,

  },


  // ====================================================
  // IDENTIDAD DE CATEGORÍA
  // ====================================================

  categoryBanner: {

    position: 'relative',

    overflow: 'hidden',

    width: '100%',

    minHeight: 64,

    flexDirection: 'row',

    alignItems: 'center',

    borderRadius: radius.lg,

    paddingHorizontal: spacing.sm,

    paddingVertical: spacing.xs,

    gap: spacing.sm,

  },


  decorativeCircle: {

    position: 'absolute',

    width: 130,

    height: 130,

    borderRadius: 65,

    right: -35,

    top: -55,

    opacity: 0.08,

  },


  iconContainer: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    backgroundColor:
      'rgba(255,255,255,0.80)',

    alignItems: 'center',

    justifyContent: 'center',

  },


  categoryLabel: {

    flex: 1,

    minWidth: 0,

    fontWeight: '600',

  },


  // ====================================================
  // INFORMACIÓN PRINCIPAL
  // ====================================================

  information: {

    gap: spacing.xs,

  },


  urgencyBadge: {

    alignSelf: 'flex-start',

  },


  title: {

    flexShrink: 1,

    fontSize: 24,

    lineHeight: 31,

  },


  // ====================================================
  // ORGANIZACIÓN RESPONSABLE
  // ====================================================

  organizationRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    marginTop: spacing.xxs,

  },


  organizationIcon: {

    width: 40,

    height: 40,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  organizationContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

});
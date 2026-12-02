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

import OrganizationIdentityCard
  from '../cards/OrganizationIdentityCard';

// ======================================================
// CABECERA VISUAL DE OPORTUNIDAD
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

    oportunidad.titulo ||
    'Oportunidad de voluntariado';


  const organizacion =
    oportunidad.organizacion;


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
      {/* SUPERFICIE VISUAL DE CATEGORÍA */}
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

        {/* ELEMENTOS DECORATIVOS */}

        <View

          pointerEvents="none"

          accessible={false}

          style={[

            styles.decorativeCircleTop,

            {

              backgroundColor:
                visual.iconColor,

            },

          ]}

        />

        <View

          pointerEvents="none"

          accessible={false}

          style={[

            styles.decorativeCircleBottom,

            {

              backgroundColor:
                visual.iconColor,

            },

          ]}

        />


        {/* ICONO PRINCIPAL */}

        <View style={styles.iconContainer}>

          <AppIcon

            name={visual.icon}

            size={42}

            color={visual.iconColor}

          />

        </View>


        {/* NOMBRE DE CATEGORÍA */}

        <AppText

          variant="bodyMedium"

          color={visual.iconColor}

          align="center"

          style={styles.categoryLabel}

        >

          {categoria}

        </AppText>

      </View>


      {/* ============================================= */}
      {/* INFORMACIÓN PRINCIPAL */}
      {/* ============================================= */}

      <View style={styles.information}>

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

<OrganizationIdentityCard

  nombre={organizacion}

  label="Organizado por"

/>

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

    gap: spacing.md,

  },


  // SUPERFICIE DE CATEGORÍA

  categoryBanner: {

    position: 'relative',

    overflow: 'hidden',

    minHeight: 164,

    borderRadius: radius.xl,

    paddingHorizontal: spacing.lg,

    paddingVertical: spacing.lg,

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.sm,

  },


  decorativeCircleTop: {

    position: 'absolute',

    width: 150,

    height: 150,

    borderRadius: 75,

    right: -55,

    top: -70,

    opacity: 0.07,

  },


  decorativeCircleBottom: {

    position: 'absolute',

    width: 120,

    height: 120,

    borderRadius: 60,

    left: -45,

    bottom: -55,

    opacity: 0.08,

  },


  iconContainer: {

    width: 76,

    height: 76,

    borderRadius: radius.xl,

    backgroundColor:
      'rgba(255,255,255,0.80)',

    alignItems: 'center',

    justifyContent: 'center',

  },


  categoryLabel: {

    flexShrink: 1,

  },


  // INFORMACIÓN PRINCIPAL

  information: {

    gap: spacing.sm,

  },


  urgencyBadge: {

    alignSelf: 'flex-start',

  },


  title: {

    flexShrink: 1,

  },

});
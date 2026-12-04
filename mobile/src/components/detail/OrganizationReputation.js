import React from 'react';

import {
  View,
  StyleSheet,
  
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';

import ReputationSection
  from '../reputation/ReputationSection';


// ======================================================
// REPUTACIÓN INSTITUCIONAL
// ======================================================

export default function OrganizationReputation({

  reputacion,

  style,

}) {

  // ====================================================
  // ADAPTAR VALORACIONES
  // ====================================================

  const valoracionesVoluntarios =

    Array.isArray(reputacion?.calificaciones)

      ? reputacion.calificaciones.map(
          calificacion => ({

            id:
              calificacion.id_calificacion,

            authorName:
              'Voluntario',

            authorImage:
              null,
              authorIcon:
            'person-outline',
              

            activityName:
              calificacion.oportunidad_titulo,

            rating:
              calificacion.puntuacion,

            comment:
              calificacion.comentario,

            date:
              calificacion.creada_en,

          })
        )

      : [];


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {/* ENCABEZADO INSTITUCIONAL */}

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


      {/* INFORMACIÓN COMPLEMENTARIA */}

      <View style={styles.ratingExplanation}>

        <AppIcon

          name="information-circle-outline"

          size={18}

          color={colors.primary}

        />


        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.explanationText}

        >

          Valoraciones de voluntarios que completaron
          actividades de esta organización.

        </AppText>

      </View>


      {/* RESUMEN Y OPINIONES */}

      <ReputationSection

        resumen={reputacion}

        valoraciones={valoracionesVoluntarios}

        showSummary={true}
        collapsibleReviews={true}

        summaryTitle="Reputación general"

        reviewsTitle="Opiniones de voluntarios"

        initialVisibleReviews={3}

        emptyTitle="Aún no tiene valoraciones"

        emptyDescription={
          'Las valoraciones aparecerán cuando los ' +
          'voluntarios califiquen sus experiencias.'
        }

      />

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

ratingExplanation: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  gap: spacing.xs,

  paddingHorizontal: spacing.md,

},

  explanationText: {

    flex: 1,

    minWidth: 0,

    lineHeight: 18,

  },

});
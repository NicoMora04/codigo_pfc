import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';

import AppIcon from '../ui/AppIcon';

import ProfileAvatar
  from '../profile/ProfileAvatar';

import RatingStars from './RatingStars';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// FORMATEAR FECHA
// ======================================================

const formatearFecha = valor => {

  if (!valor) {

    return null;

  }

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) {

    return null;

  }

  return fecha.toLocaleDateString(

    'es-AR',

    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }

  );

};


// ======================================================
// TARJETA REUTILIZABLE DE VALORACIÓN
// ======================================================

export default function ReviewCard({

  authorName,

  authorImage,


  activityName,

  rating,

  comment,

  date,

  style,
  authorIcon = null,

}) {

  const nombre =

    typeof authorName === 'string' &&
    authorName.trim()

      ? authorName.trim()

      : 'Autor no disponible';


  const puntuacion =
    Number(rating);


  const puntuacionValida =

    rating != null &&

    rating !== '' &&

    Number.isInteger(puntuacion) &&

    puntuacion >= 1 &&

    puntuacion <= 5;


  const comentario =

    typeof comment === 'string'

      ? comment.trim()

      : '';


  const actividad =

    typeof activityName === 'string'

      ? activityName.trim()

      : '';


  const fecha =
    formatearFecha(date);


  return (

    <View style={[styles.container, style]}>

      {/* AUTOR DE LA VALORACIÓN */}

      <View style={styles.header}>

        {authorIcon ? (

  <View

    style={styles.authorIconContainer}

    accessible={false}

    importantForAccessibility="no-hide-descendants"

  >

    <AppIcon

      name={authorIcon}

      size={24}

      color={colors.primaryDark}

    />

  </View>

) : (

  <ProfileAvatar

    name={nombre}

    imageSource={authorImage}

    size={46}

    borderWidth={0}

    backgroundColor={colors.primarySoft}

    foregroundColor={colors.primaryDark}

  />

)}
        <View style={styles.headerContent}>

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

            style={styles.authorName}

          >

            {nombre}

          </AppText>


          {!!fecha && (

            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              {fecha}

            </AppText>

          )}

        </View>

      </View>


      {/* PUNTUACIÓN */}

      {puntuacionValida ? (

        <View

          accessible

          accessibilityLabel={
            `${puntuacion} de 5 estrellas`
          }

          style={styles.ratingRow}

        >

          <RatingStars

            promedio={puntuacion}

            size={20}

          />


          <AppText

            variant="label"

            color={colors.primaryDark}

            style={styles.ratingNumber}

          >

            {puntuacion}/5

          </AppText>

        </View>

      ) : (

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          Puntuación no disponible

        </AppText>

      )}


      {/* ACTIVIDAD ASOCIADA */}

      {!!actividad && (

        <View style={styles.activity}>

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            Actividad

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textStrong}

            style={styles.activityName}

          >

            {actividad}

          </AppText>

        </View>

      )}


   {/* COMENTARIO OPCIONAL */}

{!!comentario && (

  <View style={styles.commentBox}>

    <AppIcon

      name="chatbubble-ellipses-outline"

      size={19}

      color={colors.textSecondary}

    />

    <AppText

      variant="secondary"

      color={colors.text}

      style={styles.commentText}

    >

      {comentario}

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

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.md,

    gap: spacing.sm,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

  authorName: {

    fontWeight: '600',

  },

  ratingRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    flexWrap: 'wrap',

    gap: spacing.sm,

  },

  ratingNumber: {

    fontWeight: '600',

  },

  activity: {

    gap: spacing.xxs,

  },

  activityName: {

    fontWeight: '500',

  },

commentBox: {

  flexDirection: 'row',

  alignItems: 'flex-start',

  backgroundColor: colors.surfaceSecondary,

  borderRadius: radius.md,

  padding: spacing.sm,

  gap: spacing.xs,

},

commentText: {

  flex: 1,

  minWidth: 0,

  lineHeight: 22,

},
authorIconContainer: {

  width: 46,

  height: 46,

  borderRadius: 23,

  backgroundColor: colors.primarySoft,

  alignItems: 'center',

  justifyContent: 'center',

  flexShrink: 0,

},

});
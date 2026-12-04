import React, {
  useState,
  useEffect,
} from 'react';
import {
  View,
  StyleSheet,
  LayoutAnimation,
  AccessibilityInfo,
} from 'react-native';

import AppText from '../ui/AppText';

import ReputationSummary, {
  normalizarResumenReputacion,
} from './ReputationSummary';

import ReviewCard from './ReviewCard';

import EmptyState
  from '../feedback/EmptyState';

import ErrorState
  from '../feedback/ErrorState';

import SkeletonLoader
  from '../feedback/SkeletonLoader';

import {
  colors,
  spacing,
} from '../../theme';

import AppButton from '../ui/AppButton';



// ======================================================
// SECCIÓN REUTILIZABLE DE REPUTACIÓN
// ======================================================

export default function ReputationSection({

  resumen,

  valoraciones = [],

  loading = false,

  error = null,
  collapsibleReviews = false,

  onRetry,
  showSummary = true,

  summaryTitle = 'Reputación general',

  reviewsTitle = 'Mis valoraciones',
  initialVisibleReviews = 3,

  emptyTitle = 'Todavía no recibiste valoraciones',

  emptyDescription =
    'Las valoraciones recibidas aparecerán en esta sección.',

  style,

}) {
  const [mostrarTodas, setMostrarTodas] =
  useState(false);

  const [opinionesVisibles, setOpinionesVisibles] =
  useState(!collapsibleReviews);


const [movimientoReducido, setMovimientoReducido] =
  useState(false);

  // ======================================================
// RESPETAR PREFERENCIAS DE ACCESIBILIDAD
// ======================================================

useEffect(() => {

  let activo = true;

  AccessibilityInfo
    .isReduceMotionEnabled()
    .then(valor => {

      if (activo) {
        setMovimientoReducido(valor);
      }

    })
    .catch(() => {});


  const subscription =
    AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setMovimientoReducido
    );


  return () => {

    activo = false;

    subscription?.remove();

  };

}, []);

  const listaValoraciones =
    Array.isArray(valoraciones)
      ? valoraciones
      : [];
// ======================================================
// VISUALIZACIÓN PROGRESIVA DE VALORACIONES
// ======================================================

const limiteInicial =

  Number.isInteger(initialVisibleReviews) &&
  initialVisibleReviews > 0

    ? initialVisibleReviews

    : listaValoraciones.length;


const hayMasValoraciones =

  listaValoraciones.length > limiteInicial;


const valoracionesRestantes =

  Math.max(
    0,
    listaValoraciones.length - limiteInicial
  );


const valoracionesIniciales =

  listaValoraciones.slice(0, limiteInicial);


const valoracionesAdicionales =

  listaValoraciones.slice(limiteInicial);


const alternarValoraciones = () => {

  animarDistribucion();

  setMostrarTodas(actual => !actual);

};

const alternarOpiniones = () => {

  animarDistribucion();

  if (opinionesVisibles) {

    setMostrarTodas(false);

  }

  setOpinionesVisibles(actual => !actual);

};


  const {
    sinValoraciones,
    tieneValoraciones,
  } = normalizarResumenReputacion(resumen);


  const informacionDisponible =

    sinValoraciones ||
    tieneValoraciones;
// ======================================================
// RENDERIZAR VALORACIÓN INDIVIDUAL
// ======================================================

const renderValoracion = (
  valoracion,
  index
) => (

  <ReviewCard

    key={
      valoracion.id != null
        ? String(valoracion.id)
        : `review-${index}`
    }

  authorName={valoracion.authorName}

authorImage={valoracion.authorImage}

authorIcon={valoracion.authorIcon}

activityName={valoracion.activityName}

    rating={valoracion.rating}

    comment={valoracion.comment}

    date={valoracion.date}

  />

);

// ======================================================
// ANIMAR EXPANSIÓN Y CONTRACCIÓN
// ======================================================

const animarDistribucion = () => {

  if (movimientoReducido) {
    return;
  }

  LayoutAnimation.configureNext({

    duration: 280,

    create: {

      type:
        LayoutAnimation.Types.easeInEaseOut,

      property:
        LayoutAnimation.Properties.opacity,

    },

    update: {

      type:
        LayoutAnimation.Types.easeInEaseOut,

    },

    delete: {

      type:
        LayoutAnimation.Types.easeInEaseOut,

      property:
        LayoutAnimation.Properties.opacity,

    },

  });

};

  return (

    <View style={[styles.container, style]}>

      {/* ERROR DE CONSULTA */}

      {!!error && (

        <ErrorState

          compact

          title="No pudimos cargar las valoraciones"

          description={
            informacionDisponible
              ? 'Se muestran las últimas valoraciones disponibles.'
              : error
          }

          actionLabel="Reintentar"

          onRetry={onRetry}

          loading={loading}

        />

      )}


      {/* CARGA INICIAL */}

      {loading && !informacionDisponible ? (

        <SkeletonLoader

          variant="reputation"

          loadingLabel="Cargando valoraciones"

        />

      ) : informacionDisponible ? (

        <>

        {/* RESUMEN GENERAL */}

{showSummary && (

  <ReputationSummary
    resumen={resumen}
    title={summaryTitle}
  />

)}

{/* CONTROL DE VISIBILIDAD DE OPINIONES */}

{collapsibleReviews && listaValoraciones.length > 0 && (

  <AppButton

    title={

      opinionesVisibles

        ? 'Ocultar opiniones'

        : `Ver opiniones (${listaValoraciones.length})`

    }

    variant="ghost"

    size="medium"

    fullWidth

    iconRight={

      opinionesVisibles

        ? 'chevron-up-outline'

        : 'chevron-down-outline'

    }

    onPress={alternarOpiniones}

    accessibilityState={{
      expanded: opinionesVisibles,
    }}

    style={styles.expandButton}

  />

)}



     {/* HISTORIAL DE VALORACIONES */}

{(
  !collapsibleReviews ||
  opinionesVisibles ||
  listaValoraciones.length === 0
) && (

  <>

    {sinValoraciones ? (

            <EmptyState

              icon="star-outline"

              title={emptyTitle}

              description={emptyDescription}

              compact

            />

          ) : (

            <>

              <AppText

  variant="subtitle"

  color={colors.primaryDark}

  accessibilityRole="header"

  style={styles.sectionTitle}

>

  {reviewsTitle}

</AppText>

              {listaValoraciones.length > 0 ? (

                <View style={styles.reviewsList}>

  {/* VALORACIONES INICIALES */}

  {valoracionesIniciales.map(
    renderValoracion
  )}


  {/* VALORACIONES ADICIONALES */}

  {mostrarTodas && hayMasValoraciones && (

  <View style={styles.reviewsList}>

    {valoracionesAdicionales.map(
      (valoracion, index) =>

        renderValoracion(
          valoracion,
          index + limiteInicial
        )
    )}

  </View>

)}


  {/* CONTROL DE EXPANSIÓN Y CONTRACCIÓN */}

  {hayMasValoraciones && (

    <AppButton

      title={

        mostrarTodas

          ? 'Ver menos valoraciones'

          : `Ver más valoraciones (${valoracionesRestantes})`

      }

      variant="ghost"

      size="medium"

      fullWidth

      iconRight={

        mostrarTodas

          ? 'chevron-up-outline'

          : 'chevron-down-outline'

      }

      onPress={alternarValoraciones}

      accessibilityState={{
        expanded: mostrarTodas,
      }}

      style={styles.expandButton}

    />

  )}

</View>
              ) : (

                <EmptyState

                  icon="chatbox-ellipses-outline"

                  title="No hay valoraciones para mostrar"

                  description="El resumen de reputación está disponible, pero no contamos con el detalle de las valoraciones."

                  compact

                />

              )}

                       </>

          )}

        </>

      )}

        </>

      ) : !error ? (

        <ErrorState

          compact

          title="Reputación no disponible"

          description="No contamos con información suficiente para mostrar las valoraciones."

          onRetry={onRetry}

        />

      ) : null}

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

 sectionTitle: {

  fontWeight: '600',

  fontSize: 17,

  marginTop: spacing.xs,

},

  reviewsList: {

    gap: spacing.sm,

  },
  expandButton: {

  marginTop: spacing.xs,

  alignSelf: 'center',

},

});
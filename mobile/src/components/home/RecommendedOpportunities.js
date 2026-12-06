import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  SectionHeader,
} from '../ui';

import OpportunityGrid
  from '../cards/OpportunityGrid';

import SkeletonLoader
  from '../feedback/SkeletonLoader';

import AnimatedEntrance
  from '../motion/AnimatedEntrance';

import EmptyState
  from '../feedback/EmptyState';

import ErrorState
  from '../feedback/ErrorState';

import RecommendationLocationCard
  from './RecommendationLocationCard';

import {
  spacing,
} from '../../theme';


export default function RecommendedOpportunities({

  recomendaciones = [],

  loading = false,
  conservarResultados = false,

  recomendacionesCargadas = false,

  error = null,

  onRetry,

  ubicacionRecomendaciones,

  obteniendoUbicacion = false,

  onUsarUbicacion,

  onBuscar,

  onVerDetalle,

  onVerMotivos,

}) {

  const recomendacionesDestacadas =

  Array.isArray(recomendaciones)

    ? recomendaciones

        .filter(

          oportunidad =>

            oportunidad?.id_oportunidad != null

        )

        .slice(0, 5)

    : [];


  const cargando =

    (loading && !conservarResultados) ||

    (!recomendacionesCargadas && !error);


  return (

    <View style={styles.container}>

      <SectionHeader

        title="Recomendadas para vos"

        subtitle="Actividades seleccionadas según tus intereses, participación previa, urgencia y disponibilidad."

      />


      {/* UBICACIÓN */}

      <RecommendationLocationCard

        ubicacion={ubicacionRecomendaciones}

        loading={
          obteniendoUbicacion || loading
        }

        onActivarUbicacion={onUsarUbicacion}

      />


      {/* CARGANDO */}

      {cargando ? (

        <SkeletonLoader

          variant="grid"

          count={2}

          loadingLabel="Cargando recomendaciones"

        />

      ) : error ? (

        /* ERROR */

        <ErrorState

          title="Recomendaciones no disponibles"

          description={error}

          onRetry={onRetry}

          compact

        />

      ) : recomendacionesDestacadas.length > 0 ? (

        /* RESULTADOS */

      <AnimatedEntrance

  index={0}

  duration={200}

  offset={8}

>

  <OpportunityGrid

    oportunidades={
      recomendacionesDestacadas
    }

    recomendadas

    onVerDetalle={onVerDetalle}

    onVerMotivos={onVerMotivos}

  />

</AnimatedEntrance>

      ) : (

        /* ESTADO VACÍO */

        <EmptyState

          icon="sparkles-outline"

          title="No encontramos recomendaciones por ahora"

          description="Las oportunidades compatibles con tu perfil aparecerán acá."

          actionLabel="Explorar oportunidades"

          onAction={onBuscar}

          compact

        />

      )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    marginBottom: spacing.xl,

  },

});
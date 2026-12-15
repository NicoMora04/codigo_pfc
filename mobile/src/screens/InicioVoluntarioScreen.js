import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';
import {
  filtrarOportunidadesPublicadasVigentes,
} from '../utils/opportunityAvailability';
import AnimatedEntrance
  from '../components/motion/AnimatedEntrance';

import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import OpportunityMapCard
  from '../components/map/OpportunityMapCard';

import ErrorState
  from '../components/feedback/ErrorState';

import VolunteerHomeHeader
  from '../components/home/VolunteerHomeHeader';

import SolidarityBanner
  from '../components/home/SolidarityBanner';

import CategoryCarousel
  from '../components/home/CategoryCarousel';

import RecommendedOpportunities
  from '../components/home/RecommendedOpportunities';

import EmptyState
  from '../components/feedback/EmptyState';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import RecommendationReasonsSheet
  from '../components/home/RecommendationReasonsSheet';

import {
  SectionHeader,
} from '../components/ui';

import {
  spacing,
  dimensions,
} from '../theme';

import useOpportunityClock
  from '../hooks/useOpportunityClock';

// ======================================================
// INICIO DEL VOLUNTARIO
// ======================================================

export default function InicioVoluntarioScreen({

  oportunidades = [],

  loading,
  conservarOportunidades = false,
  conservarRecomendaciones = false,

  tiposActividad = [],

  voluntario = null,

  onBuscarCategoria,

  recomendaciones = [],

  loadingRecomendaciones,

  recomendacionesCargadas,

  ubicacionRecomendaciones,

  onUsarUbicacion,

  onBuscar,

  onVerDetalle,
  memoriaVistaMapa = null,

  cantidadNoLeidas = 0,

  onNotificaciones,
  onPerfil,
  errorOportunidades = null,

onReintentarOportunidades,

errorRecomendaciones = null,

onReintentarRecomendaciones,

obteniendoUbicacionRecomendaciones = false,

}) {

  const insets = useSafeAreaInsets();


  // ====================================================
  // ESTADO DE EXPLICACIÓN DE RECOMENDACIONES
  // ====================================================

  const [
    recomendacionSeleccionada,
    setRecomendacionSeleccionada,
  ] = useState(null);


  const cerrarMotivos = () => {

    setRecomendacionSeleccionada(null);

  };


  // ====================================================
  // PREPARAR OPORTUNIDADES
  // ====================================================

const relojOportunidades = useOpportunityClock();

const oportunidadesDisponibles = React.useMemo(
  () => filtrarOportunidadesPublicadasVigentes(oportunidades, new Date(relojOportunidades)),
  [oportunidades, relojOportunidades]
);

const recomendacionesValidas = React.useMemo(
  () => filtrarOportunidadesPublicadasVigentes(recomendaciones, new Date(relojOportunidades)),
  [recomendaciones, relojOportunidades]
);

  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.container}>

      {/* =============================================== */}
      {/* ENCABEZADO */}
      {/* =============================================== */}
<VolunteerHomeHeader

  nombre={voluntario?.nombre}
  onPerfil={onPerfil}

  mostrarBarra={false}

  mostrarSaludo={true}

/>


      {/* =============================================== */}
      {/* BANNER SOLIDARIO */}
      {/* =============================================== */}
<AnimatedEntrance index={1}>

  <SolidarityBanner

    onPress={onBuscar}

  />

</AnimatedEntrance>


      {/* =============================================== */}
      {/* CATEGORÍAS */}
      {/* =============================================== */}

     <AnimatedEntrance index={2}>

  <CategoryCarousel

    categorias={tiposActividad}

    onSelectCategoria={onBuscarCategoria}

  />

</AnimatedEntrance>


      {/* =============================================== */}
      {/* RECOMENDACIONES PERSONALIZADAS */}
      {/* =============================================== */}

   <AnimatedEntrance index={3}>

  <RecommendedOpportunities

    recomendaciones={recomendacionesValidas}

    loading={loadingRecomendaciones}
    conservarResultados={conservarRecomendaciones}

    recomendacionesCargadas={
      recomendacionesCargadas
    }

    error={errorRecomendaciones}

    onRetry={onReintentarRecomendaciones}

    ubicacionRecomendaciones={
      ubicacionRecomendaciones
    }

    obteniendoUbicacion={
      obteniendoUbicacionRecomendaciones
    }

    onUsarUbicacion={onUsarUbicacion}

    onBuscar={onBuscar}

    onVerDetalle={onVerDetalle}

    onVerMotivos={
      setRecomendacionSeleccionada
    }

  />

</AnimatedEntrance>

      {/* =============================================== */}
      {/* MAPA DE OPORTUNIDADES */}
      {/* =============================================== */}

      <View style={styles.section}>

        <SectionHeader

          title="Explorá el mapa"

          subtitle="Conocé dónde podés colaborar."

        />

      {loading && !conservarOportunidades ? (

  <SkeletonLoader

    variant="map"

    count={1}

    loadingLabel="Cargando oportunidades"

  />

) : errorOportunidades ? (

  <ErrorState

    icon="map-outline"

    title="No pudimos cargar el mapa"

    description={errorOportunidades}

    onRetry={onReintentarOportunidades}

    compact

  />

) : oportunidadesDisponibles.length > 0 ? (

           <OpportunityMapCard

    oportunidades={oportunidadesDisponibles}

    variante="preview"

    memoriaVistaMapa={memoriaVistaMapa}

    onVerDetalle={onVerDetalle}

    onExplorar={onBuscar}

  />

        ) : (

          <EmptyState

            icon="map-outline"

            title="No hay oportunidades disponibles"

            description="Las nuevas actividades publicadas aparecerán en el mapa."

            compact

          />

        )}

      </View>


    

      {/* =============================================== */}
      {/* EXPLICACIÓN DE RECOMENDACIÓN */}
      {/* =============================================== */}


<RecommendationReasonsSheet

  oportunidad={recomendacionSeleccionada}

  onClose={cerrarMotivos}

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

    maxWidth: dimensions.contentMaxWidth,

    paddingBottom: spacing.md,

  },

  section: {

    marginBottom: spacing.xl,

  },

});
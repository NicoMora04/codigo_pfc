import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import OpportunityGrid
  from '../cards/OpportunityGrid';

import SkeletonLoader
  from '../feedback/SkeletonLoader';

import EmptyState
  from '../feedback/EmptyState';

import ErrorState
  from '../feedback/ErrorState';

import RefreshWarning
  from '../feedback/RefreshWarning';

import ScreenTransition
  from '../motion/ScreenTransition';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationOpportunities({

  oportunidades = [],

  loading = false,

  error = null,

  onRetry,

  onVerOportunidad,

  style,
  inscripciones = [],

loadingInscripcion = false,

idOportunidadInscribiendo = null,

onInscribirse,

}) {

  // ====================================================
  // NORMALIZAR OPORTUNIDADES
  // ====================================================

  const oportunidadesValidas =

    Array.isArray(oportunidades)

      ? oportunidades.filter(

          oportunidad =>

            oportunidad?.id_oportunidad != null

        )

      : [];


  const cantidad = oportunidadesValidas.length;

  const tieneResultados = cantidad > 0;


  // ====================================================
  // ESTADOS DE VISUALIZACIÓN
  // ====================================================

  const cargaInicial =

    loading && !tieneResultados;


  const errorInicial =

    !loading &&

    Boolean(error) &&

    !tieneResultados;


  const actualizando =

    loading && tieneResultados;


  const errorActualizacion =

    !loading &&

    Boolean(error) &&

    tieneResultados;


  const estadoVacio =

    !loading &&

    !error &&

    !tieneResultados;


  const estadoContenido =

    cargaInicial

      ? 'CARGANDO'

      : errorInicial

        ? 'ERROR'

        : estadoVacio

          ? 'VACIO'

          : 'RESULTADOS';


  // ====================================================
  // CONTADOR DE OPORTUNIDADES
  // ====================================================

  const textoCantidad =

    cantidad === 1

      ? '1 oportunidad disponible'

      : `${cantidad.toLocaleString('es-AR')} oportunidades disponibles`;


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>
            <AppIcon
            name="hand-left-outline"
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

            Oportunidades abiertas

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Encontrá nuevas formas de ayudar.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          CONTADOR DE OPORTUNIDADES
      =============================================== */}

     {tieneResultados && (

  <View style={styles.resultsSummary}>

    <AppText

      variant="bodyMedium"

      color={colors.primaryDark}

    >

      {textoCantidad}

    </AppText>

  </View>

)}

      {/* ===============================================
          ACTUALIZACIÓN DEL LISTADO
      =============================================== */}

      {actualizando && (

        <View

          accessibilityLiveRegion="polite"

          style={styles.updatingContainer}

        >

          <SkeletonLoader

            variant="text"

            count={1}

            loadingLabel="Actualizando oportunidades"

          />

        </View>

      )}


      {/* ===============================================
          ERROR DE ACTUALIZACIÓN
          CONSERVAR RESULTADOS ANTERIORES
      =============================================== */}

      {errorActualizacion && (

        <RefreshWarning

          description="No pudimos actualizar las oportunidades. Estás viendo los últimos resultados disponibles."

          onRetry={onRetry}

        />

      )}


      {/* ===============================================
          CONTENIDO PRINCIPAL
      =============================================== */}

      <ScreenTransition

        transitionKey={estadoContenido}

        duration={200}

        offset={0}

      >

        {/* =============================================
            CARGA INICIAL
        ============================================= */}

        {cargaInicial ? (

          <SkeletonLoader

            variant="grid"

            count={4}

            loadingLabel="Cargando oportunidades"

          />


        /* =============================================
            ERROR INICIAL
        ============================================= */

        ) : errorInicial ? (

          <ErrorState

            title="No pudimos cargar las oportunidades"

            description={

              typeof error === 'string'

                ? error

                : 'Verificá tu conexión e intentá nuevamente.'

            }

            icon="heart-outline"

            onRetry={onRetry}

          />


        /* =============================================
            SIN OPORTUNIDADES DISPONIBLES
        ============================================= */

        ) : estadoVacio ? (

          <EmptyState

            icon="heart-outline"

            title="Todavía no hay oportunidades disponibles"

            description="En este momento no hay actividades disponibles para vos en esta organización. Volvé a consultar más adelante."

          />


        /* =============================================
            LISTADO DE OPORTUNIDADES
        ============================================= */

        ) : (

          <OpportunityGrid

  oportunidades={oportunidadesValidas}

  variante="search"

  inscripciones={inscripciones}

  loadingInscripcion={loadingInscripcion}

  idOportunidadInscribiendo={
    idOportunidadInscribiendo
  }

  onInscribirse={onInscribirse}

  onVerDetalle={onVerOportunidad}

  maxColumnas={

    cantidad === 1

      ? 1

      : 2

  }

/>

        )}

      </ScreenTransition>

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
  // RESUMEN DE RESULTADOS
  // ====================================================

  resultsSummary: {

  width: '100%',

  paddingVertical: spacing.xs,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},
  resultsIcon: {

    width: 32,

    height: 32,

    borderRadius: radius.sm,

    backgroundColor: colors.white,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  resultsText: {

    flex: 1,

    minWidth: 0,

  },


  // ====================================================
  // ACTUALIZACIÓN
  // ====================================================

  updatingContainer: {

    width: '100%',

  },

});
import React, {
  useRef,
  useEffect,
} from 'react';

import {

  View,

  FlatList,

  Pressable,

  StyleSheet,

} from 'react-native';

import AppText from '../components/ui/AppText';
import AppIcon from '../components/ui/AppIcon';

import EmptyState
  from '../components/feedback/EmptyState';

  import DonationCardSkeleton
  from '../components/donations/DonationCardSkeleton';

import ScreenHeader
  from '../components/ui/ScreenHeader';

import DonationFilters
  from '../components/donations/DonationFilters';

import DonationCard
  from '../components/donations/DonationCard';
  import DonationDetailOverlay
  from '../components/donations/DonationDetailOverlay';

import {
  colors,
  spacing,
} from '../theme';

import {
  DONATION_STATES,
} from '../utils/donationUtils';


// ======================================================
// MIS DONACIONES - VOLUNTARIO
// ACTIVIDADES 2.6 Y 2.7
// ======================================================

export default function MisDonacionesScreen({

  donaciones = [],

  loading = false,

  cargadas = false,

  errorConsulta = null,

  estadoFiltro = null,

  onCambiarEstado,

  onVerDetalle,

  onVolver,

  onReintentar,

  scrollRef,

  initialScrollY = 0,

  onScrollY,
  // Detalle expandible.

detalleExpandido = null,

donacionDetalle = null,

loadingDetalle = false,

errorDetalle = null,

onCerrarDetalle,

onReintentarDetalle,

}) {

  const posicionInicial =
    useRef(initialScrollY).current;

  const posicionRestaurada =
    useRef(false);

  const frameRestauracion =
    useRef(null);


  const listado =
    Array.isArray(donaciones)
      ? donaciones
      : [];

  const actualizando =
    loading && cargadas;


  const filtroActivo =
    DONATION_STATES.find(

      estado =>
        estado.value === estadoFiltro

    );


  // ====================================================
  // RESTAURACIÓN DE DESPLAZAMIENTO
  // ====================================================

  const restaurarPosicion = () => {

    if (

      posicionRestaurada.current ||

      !cargadas ||

      !listado.length

    ) {

      return;

    }

    if (!scrollRef?.current) {
      return;
    }

    if (frameRestauracion.current !== null) {
      return;
    }

    if (posicionInicial <= 0) {

      posicionRestaurada.current = true;

      return;

    }

    frameRestauracion.current =
      requestAnimationFrame(() => {

        frameRestauracion.current = null;

        scrollRef.current?.scrollToOffset({

          offset: posicionInicial,

          animated: false,

        });

        posicionRestaurada.current = true;

      });

  };


  useEffect(() => {

    return () => {

      if (frameRestauracion.current !== null) {

        cancelAnimationFrame(
          frameRestauracion.current
        );

      }

    };

  }, []);


  // ====================================================
  // CAMBIAR FILTRO
  // ====================================================

  const manejarCambioFiltro = nuevoEstado => {

    posicionRestaurada.current = true;

    if (frameRestauracion.current !== null) {

      cancelAnimationFrame(
        frameRestauracion.current
      );

      frameRestauracion.current = null;

    }

    scrollRef?.current?.scrollToOffset({

      offset: 0,

      animated: false,

    });

    onCambiarEstado?.(nuevoEstado);

  };


  // ====================================================
  // TARJETA
  // ====================================================

const renderDonacion = ({ item }) => {

  const seleccionada =

    detalleExpandido != null &&

    String(
      detalleExpandido.preview?.id_donacion
    ) === String(item.id_donacion);


  return (

    <View style={styles.gridItem}>

      <DonationCard

        donacion={item}

        variant="grid"

        counterpartName={
          item.organizacion
        }

        disabled={
          detalleExpandido != null
        }

        style={

          seleccionada

            ? styles.hiddenCard

            : undefined

        }

        onPress={(donacion, posicion) => {

          onVerDetalle?.(

            donacion.id_donacion,

            donacion,

            posicion

          );

        }}

      />

    </View>

  );

};

  // ====================================================
  // ENCABEZADO INTERNO DEL LISTADO
  // ====================================================

  const renderListHeader = () => (

    <View>

      <View style={styles.listHeader}>

        <AppText

          variant="subtitle"

          color={colors.textStrong}

          style={styles.listTitle}

        >

          {estadoFiltro

  ? filtroActivo?.label || 'Donaciones'

  : 'Todas las donaciones'}

        </AppText>


        {cargadas && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

            accessibilityLiveRegion="polite"

          >

            {listado.length}{' '}

            {listado.length === 1
              ? 'donación'
              : 'donaciones'}

          </AppText>

        )}

      </View>


      {!!errorConsulta && (

        <View style={styles.errorNotice}>

          <AppIcon

            name="cloud-offline-outline"

            size={23}

            color={colors.error}

          />


          <View style={styles.errorContent}>

            <AppText

              variant="secondary"

              color={colors.textStrong}

              style={styles.errorTitle}

            >

              No pudimos actualizar el listado

            </AppText>


            <AppText

              variant="caption"

              color={colors.textSecondary}

            >

              {errorConsulta}

            </AppText>


            <Pressable

              accessibilityRole="button"

              onPress={onReintentar}

              style={styles.retryButton}

            >

              <AppText

                variant="secondary"

                color={colors.primary}

                style={styles.retryText}

              >

                Reintentar

              </AppText>

            </Pressable>

          </View>

        </View>

      )}

    </View>

  );

  // ====================================================
// CUADRÍCULA DE CARGA
// ====================================================

const renderSkeletonGrid = () => (

  <View

    style={styles.skeletonGrid}

    accessible

    accessibilityLabel="Cargando tus donaciones"

    accessibilityState={{
      busy: true,
    }}

  >

    {[0, 1].map(fila => (

      <View

        key={`skeleton-row-${fila}`}

        style={styles.skeletonRow}

      >

        {[0, 1].map(columna => (

          <View

            key={`skeleton-${fila}-${columna}`}

            style={styles.skeletonCell}

          >

            <DonationCardSkeleton
              variant="grid"
            />

          </View>

        ))}

      </View>

    ))}

  </View>

);


  // ====================================================
  // ESTADO VACÍO O CARGA INICIAL
  // ====================================================

  const renderEmpty = () => {

   if (loading && listado.length === 0) {

  return renderSkeletonGrid();

}

    if (errorConsulta || !cargadas) {

      return null;

    }


    return (

      <EmptyState

        icon={

          estadoFiltro
            ? 'filter-outline'
            : 'gift-outline'

        }

        title={

          estadoFiltro

            ? 'No hay donaciones con este estado'

            : 'Todavía no realizaste donaciones'

        }

        description={

          estadoFiltro

            ? 'Consultá tus otros aportes cambiando el filtro.'

            : 'Tus aportes aparecerán acá.'

        }

        actionLabel={

          estadoFiltro

            ? 'Ver todas'

            : 'Realizar una donación'

        }

        onAction={

          estadoFiltro

            ? () => manejarCambioFiltro(null)

            : onVolver

        }

      />

    );

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={styles.container}>

<ScreenHeader

  title="Mis donaciones"

  eyebrow="TUS APORTES"

  subtitle="Seguí el estado de tus aportes."

  variant="light"

  layout="expanded"

  onBack={onVolver}

  backLabel="Volver a Donar"

  showDivider

/>


      <DonationFilters

        value={estadoFiltro}

        onChange={manejarCambioFiltro}

      />


      <FlatList

        ref={scrollRef}

        data={listado}

        numColumns={2}

        renderItem={renderDonacion}

        keyExtractor={item =>
          String(item.id_donacion)
        }

        ListHeaderComponent={renderListHeader}

        ListEmptyComponent={renderEmpty}

        columnWrapperStyle={styles.gridRow}

        contentContainerStyle={styles.listContent}

        style={styles.list}

        showsVerticalScrollIndicator={false}

        initialNumToRender={10}

        maxToRenderPerBatch={10}

        windowSize={7}

        removeClippedSubviews={false}

        refreshing={actualizando}

        onRefresh={onReintentar}

        scrollEventThrottle={32}

        onContentSizeChange={restaurarPosicion}

        onScroll={event => {

          onScrollY?.(

            event.nativeEvent.contentOffset.y

          );

        }}

      />

      {/* DETALLE EXPANDIBLE */}

{detalleExpandido && (

  <DonationDetailOverlay

    visible

    preview={
      detalleExpandido.preview
    }

    origin={
      detalleExpandido.origin
    }

    donacion={
      donacionDetalle
    }

    loading={
      loadingDetalle
    }

    error={
      errorDetalle
    }

    onClose={
      onCerrarDetalle
    }

    onRetry={
      onReintentarDetalle
    }

    role="VOLUNTARIO"

  />

)}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: colors.white,

  },

  list: {

    flex: 1,

  },

  listContent: {

    flexGrow: 1,

    paddingHorizontal: 12,

    paddingTop: spacing.md,

    paddingBottom: spacing.lg,

  },
listHeader: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  gap: spacing.xs,

  marginBottom: spacing.md,

  paddingHorizontal: 8,

},

  listTitle: {

    fontSize: 15,

    fontWeight: '600',

  },

  gridRow: {

    gap: 10,

    marginBottom: 10,

    alignItems: 'stretch',

  },

  gridItem: {

    flex: 1,

    maxWidth: '50%',

    minWidth: 0,

  },



  errorNotice: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

    paddingVertical: spacing.md,

    marginBottom: spacing.md,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  errorContent: {

    flex: 1,

    gap: spacing.xs,

  },

  errorTitle: {

    fontWeight: '600',

  },

  retryButton: {

    alignSelf: 'flex-start',

    minHeight: 40,

    justifyContent: 'center',

  },

  retryText: {

    fontWeight: '600',

  },
  hiddenCard: {

  opacity: 0,

},
// ======================================================
// CUADRÍCULA DE SKELETONS
// ======================================================

skeletonGrid: {
  width: '100%',
  alignSelf: 'stretch',
},

skeletonRow: {
  width: '100%',
  flexDirection: 'row',
  alignItems: 'stretch',
  gap: 10,
  marginBottom: 10,
},

skeletonCell: {
  flex: 1,
  flexBasis: 0,
  minWidth: 0,
},

});
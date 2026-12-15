import React, {
  useRef,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
} from 'react-native';

import AppText from '../components/ui/AppText';
import AppIcon from '../components/ui/AppIcon';
import BackButton from '../components/ui/BackButton';
import OrganizationSectionHeader from '../components/ui/OrganizationSectionHeader';

import EmptyState
  from '../components/feedback/EmptyState';

import useDeferredSkeleton from '../hooks/useDeferredSkeleton';

import DonationCardSkeleton
  from '../components/donations/DonationCardSkeleton';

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

function DonationGridLoading() {
  const visible = useDeferredSkeleton();
  if (!visible) return null;
  return (

    <View

      style={styles.skeletonGrid}

      accessible

      accessibilityLabel="Cargando donaciones"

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
}

export default function MisDonacionesScreen({

  role = 'VOLUNTARIO',
  accionesDetalle,
  donanteDetalle,
  perfilDonanteDetalle,
  onVolverPerfilDonante,
  bloquearCierreDetalle = false,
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

  // ====================================================
  // REFERENCIAS
  // ====================================================

  const esOrganizacion = role === 'ORGANIZACION';

  const posicionInicial =
    useRef(initialScrollY).current;

  const posicionRestaurada =
    useRef(false);

  const frameRestauracion =
    useRef(null);


  // ====================================================
  // INFORMACIÓN DEL LISTADO
  // ====================================================

  const listado =
    Array.isArray(donaciones)
      ? donaciones
      : [];

// ======================================================
// ACTUALIZACIÓN MANUAL DEL LISTADO
// ======================================================

const [
  actualizandoManualmente,
  setActualizandoManualmente,
] = useState(false);

const manejarActualizacionManual = async () => {

  if (loading || actualizandoManualmente) {
    return;
  }

  setActualizandoManualmente(true);

  try {

    await onReintentar?.();

  } finally {

    setActualizandoManualmente(false);

  }

};

  const filtroActivo =
    DONATION_STATES.find(
      estado => estado.value === estadoFiltro
    );


  // ====================================================
  // ESTRUCTURA DEL LISTADO CON FILTROS ADHERENTES
  // ====================================================

  const filasListado = useMemo(() => {

    const filas = [

      {
        id: 'ENCABEZADO',
        tipo: 'ENCABEZADO',
      },

      {
        id: 'FILTROS',
        tipo: 'FILTROS',
      },

      {
        id: 'RESUMEN',
        tipo: 'RESUMEN',
      },

    ];


    if (listado.length === 0) {

      filas.push({

        id: 'ESTADO_VACIO',
        tipo: 'ESTADO_VACIO',

      });

      return filas;

    }


    // Construir filas de hasta dos donaciones.

    for (let i = 0; i < listado.length; i += 2) {

      const elementos =
        listado.slice(i, i + 2);

      filas.push({

        id: `fila-${elementos[0].id_donacion}`,

        tipo: 'DONACIONES',

        elementos,

      });

    }

    return filas;

  }, [listado]);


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
  // TARJETA DE DONACIÓN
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

          showCounterpart={!esOrganizacion}

          counterpartName={
            esOrganizacion ? item.donante_nombre : item.organizacion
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
  // TÍTULO DESPLAZABLE DE LA PANTALLA
  // ====================================================

  const renderPageHeading = () => esOrganizacion ? (
    <OrganizationSectionHeader
      title="Donaciones"
      subtitle="Gestioná los aportes de tu comunidad."
    />
  ) : (

    <View style={styles.pageHeading}>

      <AppText

        variant="screenTitle"

        color={colors.primaryDark}

        accessibilityRole="header"

        style={styles.pageTitle}

      >

        {esOrganizacion ? 'Donaciones recibidas' : 'Mis donaciones'}

      </AppText>


      <AppText

        variant="body"

        color={colors.textSecondary}

        style={styles.pageSubtitle}

      >

        {esOrganizacion ? 'Gestioná los aportes de tu comunidad.' : 'Seguí el estado de tus aportes.'}

      </AppText>

    </View>

  );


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


      {/* ERROR DE CONSULTA */}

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



  // ====================================================
  // ESTADO VACÍO O CARGA INICIAL
  // ====================================================

  const renderEmpty = () => {

    if (loading && listado.length === 0) {

      return <DonationGridLoading />;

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

            : (esOrganizacion ? 'Todavía no recibiste donaciones' : 'Todavía no realizaste donaciones')

        }

        description={

          estadoFiltro

            ? (esOrganizacion ? 'Cambiá el filtro para consultar otros aportes.' : 'Consultá tus otros aportes cambiando el filtro.')

            : (esOrganizacion ? 'Los ofrecimientos de tu comunidad aparecerán acá.' : 'Tus aportes aparecerán acá.')

        }

        actionLabel={

          estadoFiltro

            ? 'Ver todas'

            : (esOrganizacion ? 'Actualizar listado' : 'Realizar una donación')

        }

        onAction={

          estadoFiltro

            ? () => manejarCambioFiltro(null)

            : (esOrganizacion ? onReintentar : onVolver)

        }

      />

    );

  };


  // ====================================================
  // RENDERIZAR FILAS DEL LISTADO
  // ====================================================

  const renderFilaListado = ({ item }) => {

    switch (item.tipo) {


      // =================================================
      // TÍTULO DESPLAZABLE
      // =================================================

      case 'ENCABEZADO':

        return renderPageHeading();


      // =================================================
      // FILTROS ADHERENTES
      // =================================================

      case 'FILTROS':

        return (

          <View
            style={[
              styles.stickyFilters,
              esOrganizacion && styles.organizationStickyFilters,
            ]}
          >

            <DonationFilters

              value={estadoFiltro}

              onChange={manejarCambioFiltro}
              disabled={esOrganizacion && loading}

              compact

              showDivider

            />

          </View>

        );


      // =================================================
      // RESUMEN DEL LISTADO
      // =================================================

      case 'RESUMEN':

        return (

          <View style={styles.summaryContent}>

            {renderListHeader()}

          </View>

        );


      // =================================================
      // ESTADO VACÍO O CARGA
      // =================================================

      case 'ESTADO_VACIO':

        return (

          <View style={styles.emptyContent}>

            {renderEmpty()}

          </View>

        );


      // =================================================
      // FILA DE DONACIONES
      // =================================================

      case 'DONACIONES':

        return (

          <View style={styles.gridRow}>

            {item.elementos.map(donacion => (

              <React.Fragment

                key={String(donacion.id_donacion)}

              >

                {renderDonacion({

                  item: donacion,

                })}

              </React.Fragment>

            ))}


            {/* Mantener el ancho de la última tarjeta
                cuando existe una cantidad impar. */}

            {item.elementos.length === 1 && (

              <View

                style={styles.gridItem}

                importantForAccessibility="no-hide-descendants"

              />

            )}

          </View>

        );


      default:

        return null;

    }

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={styles.container}>


      {/* =================================================
          ENCABEZADO PERMANENTE - VOLVER
      ================================================= */}

      {!esOrganizacion && (
      <View style={styles.fixedHeader}>

        <View style={styles.backRow}>

          <BackButton

            onPress={onVolver}

            accessibilityLabel={esOrganizacion ? "Volver al inicio" : "Volver a Donar"}

            variant="light"

            label="Volver"

          />

        </View>

      </View>
      )}


      {/* =================================================
          LISTADO CON FILTROS ADHERENTES
      ================================================= */}

     <FlatList
  key="mis-donaciones-sticky"
  ref={scrollRef}
  data={filasListado}
  numColumns={1}
  renderItem={renderFilaListado}
  keyExtractor={item => item.id}


        contentContainerStyle={styles.listContent}

        style={styles.list}

        showsVerticalScrollIndicator={false}

        initialNumToRender={10}

        maxToRenderPerBatch={10}

        windowSize={7}

        removeClippedSubviews={false}

        refreshing={actualizandoManualmente}

onRefresh={manejarActualizacionManual}

        scrollEventThrottle={32}

        onContentSizeChange={restaurarPosicion}

        onScroll={event => {

          onScrollY?.(

            event.nativeEvent.contentOffset.y

          );

        }}

      />


      {/* =================================================
          DETALLE EXPANDIBLE DE DONACIÓN
      ================================================= */}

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

          role={role}

          counterpartName={esOrganizacion
            ? (donacionDetalle || detalleExpandido.preview)?.donante_nombre
            : undefined}

          actions={accionesDetalle}
          donor={donanteDetalle}
          donorProfile={perfilDonanteDetalle}
          onBackFromDonorProfile={onVolverPerfilDonante}
          closeDisabled={bloquearCierreDetalle}

        />

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({


  // ====================================================
  // CONTENEDOR PRINCIPAL
  // ====================================================

  container: {

    flex: 1,

    backgroundColor: colors.white,

  },


  // ====================================================
  // ENCABEZADO FIJO
  // ====================================================

  fixedHeader: {

    width: '100%',

    flexShrink: 0,

    backgroundColor: colors.white,

    zIndex: 10,

  },

  backRow: {

    width: '100%',

    paddingHorizontal: 8,

    paddingVertical: spacing.xxs,

    alignItems: 'flex-start',

  },


  // ====================================================
  // TÍTULO DESPLAZABLE
  // ====================================================

  pageHeading: {

    width: '100%',

    paddingHorizontal: 20,

    paddingTop: spacing.xs,

    paddingBottom: spacing.lg,

    gap: 6,

  },

  pageTitle: {

    fontSize: 28,

    lineHeight: 35,

    letterSpacing: -0.5,

  },

  pageSubtitle: {

    fontSize: 15,

    lineHeight: 21,

  },


  // ====================================================
  // FILTROS ADHERENTES
  // ====================================================

  stickyFilters: {

    width: '100%',

    backgroundColor: colors.white,

    borderTopWidth: 1,

    borderTopColor: colors.divider,

    zIndex: 10,

  },


  // En Organización el encabezado compartido ya tiene un separador.
  // El voluntario conserva el borde superior de sus filtros.
  organizationStickyFilters: {
    borderTopWidth: 0,
  },

  // ====================================================
  // LISTADO DESPLAZABLE
  // ====================================================

  list: {

    flex: 1,

    minHeight: 0,

  },

  listContent: {

    flexGrow: 1,

    paddingBottom: spacing.lg,

  },


  // ====================================================
  // RESUMEN
  // ====================================================

  summaryContent: {

    paddingHorizontal: 12,

    paddingTop: spacing.md,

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

    flexShrink: 1,

  },


  // ====================================================
  // CUADRÍCULA DE DONACIONES
  // ====================================================

  gridRow: {

    flexDirection: 'row',

    paddingHorizontal: 12,

    gap: 10,

    marginBottom: 10,

    alignItems: 'stretch',

  },

  gridItem: {

    flex: 1,

    flexBasis: 0,

    maxWidth: '50%',

    minWidth: 0,

  },

  hiddenCard: {

    opacity: 0,

  },


  // ====================================================
  // ESTADO VACÍO
  // ====================================================

  emptyContent: {

    paddingHorizontal: 12,

  },


  // ====================================================
  // AVISO DE ERROR
  // ====================================================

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


  // ====================================================
  // CUADRÍCULA DE SKELETONS
  // ====================================================

  skeletonGrid: {

    width: '100%',

    alignSelf: 'stretch',

  },

  skeletonRow: {

    width: '100%',

    flexDirection: 'row',

    gap: 10,

    marginBottom: 10,

  },

  skeletonCell: {

    flex: 1,

    flexBasis: 0,

    minWidth: 0,

  },

});
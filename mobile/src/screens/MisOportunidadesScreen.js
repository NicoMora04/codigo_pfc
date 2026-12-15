import OpportunityPhotoLayer from '../components/opportunities/OpportunityPhotoLayer';
import OrganizationOpportunityActionsSheet from '../components/opportunities/OrganizationOpportunityActionsSheet';
import React from 'react';

import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  AppCard,
  AppIcon,
  AppText,
  SearchBar,
} from '../components/ui';

import CarouselHint from '../components/ui/CarouselHint';
import OrganizationSectionHeader from '../components/ui/OrganizationSectionHeader';

import SkeletonLoader from '../components/feedback/SkeletonLoader';
import EmptyState from '../components/feedback/EmptyState';
import RefreshWarning from '../components/feedback/RefreshWarning';

import AnimatedPressable from '../components/motion/AnimatedPressable';

import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';
import { horizontalRevealOffset } from '../utils/horizontalEdgeScrollUtils';

import useReducedMotion from '../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
  animationScale,
  getCategoryVisual,
} from '../theme';

import {
  obtenerInformacionCupos,
} from '../utils/capacityUtils';

import {
  filterOrganizationOpportunities,
  getOrganizationOpportunityFilters,
  opportunityState,
  pendingCount,
  formatOpportunityDate,
} from '../utils/organizationOpportunityUtils';


// ======================================================
// CONSTANTES
// ======================================================

const FILTERS_GAP = 8;

const FILTER_ICONS = {
  TODAS: 'grid-outline',
  CON_SOLICITUDES: 'people-outline',
  BORRADOR: 'document-text-outline',
  PUBLICADA: 'megaphone-outline',
  CERRADA: 'lock-closed-outline',
  FINALIZADA: 'checkmark-done-outline',
  CANCELADA: 'close-circle-outline',
};

const small = (text, style) => (
  <AppText
    variant="caption"
    color={colors.textSecondary}
    style={style}
  >
    {text}
  </AppText>
);


// ======================================================
// ETIQUETA DE ESTADO
// ======================================================

export function OpportunityStateBadge({ estado }) {
  const visual = opportunityState(estado);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: visual.background,
        },
      ]}
    >
      <AppText
        variant="badge"
        color={visual.color}
      >
        {visual.label}
      </AppText>
    </View>
  );
}


// ======================================================
// INDICADOR DE CUPOS
// ======================================================

export function OrganizationOpportunityCapacity({
  oportunidad,
  detailed = false,
}) {
  const info = obtenerInformacionCupos({
    cupoIlimitado: oportunidad.cupo_ilimitado,
    cupoTotal: oportunidad.cupo_total,
    cuposOcupados: oportunidad.cupos_ocupados,
    cuposDisponibles: oportunidad.cupos_disponibles,
  });

  return (
    <View style={styles.capacity}>

      <AppText
        variant={detailed ? 'bodyMedium' : 'label'}
        color={colors.primaryDark}
      >
        {
          info.ilimitado
            ? (info.ocupados === null ? 'Cupos ilimitados' : `${info.ocupados} / ∞ cupos ocupados`)
            : info.datosValidos
            ? `${info.ocupados}/${info.total} cupos ocupados`
            : 'Cupos no informados'
        }
      </AppText>

      {
        info.datosValidos ? (

          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 100,
              now: Math.round(info.porcentajeOcupacion),
            }}
          >
            <View
              style={[
                styles.fill,
                {
                  width: `${info.porcentajeOcupacion}%`,
                },
              ]}
            />
          </View>

        ) : null
      }

      {
        detailed &&
        info.disponibilidadConfirmada !== null

          ? small(
              `${info.disponibilidadConfirmada} cupos disponibles`
            )

          : null
      }

    </View>
  );
}


// ======================================================
// TARJETA DE OPORTUNIDAD
// ======================================================

const OrganizationOpportunityCard = React.memo(

  function OrganizationOpportunityCard({
    oportunidad,
    width,
    onOpen,
    onManage,
  }) {

    const visual = getCategoryVisual(
      oportunidad.tipo_actividad
    );

    const pendientes = pendingCount(oportunidad);

    const pendientesCalificar =
  oportunidad.estado === 'FINALIZADA'
    ? Math.max(
        0,
        Number(oportunidad.calificaciones_pendientes) || 0
      )
    : 0;
const pendientesParticipacion =
  oportunidad.estado === 'FINALIZADA'
    ? Math.max(
        0,
        Number(oportunidad.participaciones_pendientes) || 0
      )
    : 0;
    return (

      <AppCard
        variant="outlined"
        padding={12}
        style={{ width }}
        contentStyle={styles.cardContent}
      >

        <AnimatedPressable
          onPress={() => onOpen(oportunidad)}
          accessibilityRole="button"
          accessibilityLabel={`Ver detalle de ${oportunidad.titulo}`}
          style={styles.cardMain}
          scaleTo={animationScale.cardPressed}
        >

        {/* CABECERA DE CATEGORÍA */}

        <View
          style={[
            styles.artwork,
            {
              backgroundColor: visual.backgroundColor,
            },
          ]}
        >

          {!!oportunidad.imagen_version && (
            <View style={styles.photoHeader}>
              <AppIcon name={visual.icon} size={28} color={visual.iconColor} />
              <OpportunityPhotoLayer oportunidad={oportunidad} />
            </View>
          )}
          <View style={!!oportunidad.imagen_version ? styles.photoCategoryRow : styles.plainCategory}>
          <View style={styles.artworkIcon}>

            <AppIcon
              name={visual.icon}
              size={26}
              color={visual.iconColor}
            />

          </View>

          <AppText
            variant="label"
            color={visual.iconColor}
            numberOfLines={2}
            style={[styles.artworkLabel, !!oportunidad.imagen_version && styles.photoCategoryLabel]}
          >
            {
              oportunidad.tipo_actividad ||
              'Sin categoría'
            }
          </AppText>
          </View>

        </View>


        {/* ESTADO */}

        <View style={styles.cardBadges}>

          <OpportunityStateBadge
            estado={oportunidad.estado}
          />


        </View>


        {/* TÍTULO */}

        <AppText
          variant="cardTitle"
          color={colors.primaryDark}
          numberOfLines={2}
          style={styles.cardTitle}
        >
          {oportunidad.titulo}
        </AppText>


        {/* FECHA */}

        <View style={styles.inline}>

          <AppIcon
            name="calendar-outline"
            size={15}
            color={colors.textSecondary}
          />

          {
            small(
              formatOpportunityDate(
                oportunidad.fecha_inicio,
                true
              ),
              styles.flex
            )
          }

        </View>


        {/* UBICACIÓN */}

        {
          !!oportunidad.localidad ? (

            <View style={styles.inline}>

              <AppIcon
                name="location-outline"
                size={16}
                color={colors.textSecondary}
              />

              <AppText
                variant="caption"
                color={colors.textSecondary}
                numberOfLines={1}
                style={styles.flex}
              >
                {oportunidad.localidad}
              </AppText>

            </View>

          ) : null
        }


        {/* CUPOS */}

        <OrganizationOpportunityCapacity
          oportunidad={oportunidad}
        />


        {/* SOLICITUDES PENDIENTES */}

        {
          pendientes > 0 ? (

            <View style={styles.pending}>

              <AppIcon
                name="people-outline"
                size={15}
                color={colors.warning}
              />

              <AppText
                variant="label"
                color={colors.warning}
                style={styles.flex}
              >
                {pendientes}{' '}

                {
                  pendientes === 1
                    ? 'pendiente'
                    : 'pendientes'
                }

              </AppText>

            </View>

          ) : null
        }

        {/* PARTICIPACIONES PENDIENTES */}

{pendientesParticipacion > 0 && (

  <View style={styles.pending}>

    <AppIcon
      name="checkbox-outline"
      size={15}
      color={colors.warning}
    />

    <AppText
      variant="label"
      color={colors.warning}
      style={styles.flex}
    >
      {pendientesParticipacion} por registrar
    </AppText>

  </View>

)}

        {pendientesCalificar > 0 && (

  <View style={styles.pending}>

    <AppIcon
      name="star-outline"
      size={15}
      color={colors.warning}
    />

    <AppText
      variant="label"
      color={colors.warning}
      style={styles.flex}
    >
      {pendientesCalificar} por calificar
    </AppText>

  </View>

)}

        <View style={styles.spacer} />

        </AnimatedPressable>

        {/* GESTIONAR: abre las acciones contextuales de la oportunidad */}

        <AnimatedPressable
          onPress={() => onManage(oportunidad)}
          accessibilityRole="button"
          accessibilityLabel={`Opciones de ${oportunidad.titulo}`}
          accessibilityHint="Elegí ver el detalle o acceder a las opciones de gestión de la oportunidad."
          style={styles.cardAction}
          scaleTo={animationScale.buttonPressed}
        >

          <AppText
            variant="buttonSmall"
            color={colors.primary}
          >
            Gestionar
          </AppText>

          <AppIcon
            name="chevron-forward"
            size={16}
            color={colors.primary}
          />

        </AnimatedPressable>

      </AppCard>

    );

  }

);


// ======================================================
// PANTALLA PRINCIPAL
// ======================================================

export default function MisOportunidadesScreen({

  oportunidades = [],
  loading = false,

  onNuevaOportunidad,

  filtroEstado = 'TODAS',
  onCambiarFiltroEstado,

  busqueda = '',
  onCambiarBusqueda,

  onVerDetalle,
  onGestionarInscripcionesDesdeListado,
  onGestionarOportunidadDesdeListado,

  error,
  onReintentar,

  oportunidadesConfirmadas = false,

  panelScrollRef,
  onListScroll,

}) {


  // ====================================================
  // DIMENSIONES
  // ====================================================

  const {
    width,
    fontScale,
  } = useWindowDimensions();

  const size = Math.max(
    0,
    Math.min(width - 40, 560)
  );

  const columns =
    size >= 308 && fontScale <= 1.3
      ? 2
      : 1;

  const cardWidth = Math.max(
    0,
    (
      size -
      (columns - 1) * FILTERS_GAP
    ) / columns
  );

  const reduceMotion = useReducedMotion();


  // ====================================================
  // FILTRADO
  // ====================================================

  const filtered = React.useMemo(

    () => filterOrganizationOpportunities(
      oportunidades,
      filtroEstado,
      busqueda
    ),

    [
      oportunidades,
      filtroEstado,
      busqueda,
    ]

  );

  const filters = React.useMemo(

    () => getOrganizationOpportunityFilters(
      oportunidades
    ),

    [oportunidades]

  );

  const initialLoading =
    !error &&
    !oportunidadesConfirmadas &&
    oportunidades.length === 0;


  // ====================================================
  // CONSERVACIÓN DE LA POSICIÓN DEL LISTADO
  // ====================================================

  const listRef = React.useRef(null);

  const pendingOffset = React.useRef(null);

  const contentHeight = React.useRef(0);

  const viewportHeight = React.useRef(0);

  const openRef = React.useRef(onVerDetalle);

  React.useLayoutEffect(() => {

    openRef.current = onVerDetalle;

  }, [onVerDetalle]);

  const open = React.useCallback(

    oportunidad => {
      openRef.current?.(oportunidad);
    },

    []

  );

  const [oportunidadAcciones, setOportunidadAcciones] = React.useState(null);

  const manageRef = React.useRef(onGestionarInscripcionesDesdeListado);

  React.useLayoutEffect(() => {

    manageRef.current = onGestionarInscripcionesDesdeListado;

  }, [onGestionarInscripcionesDesdeListado]);

  const manageFromSheet = React.useCallback(oportunidad => {

    manageRef.current?.(oportunidad);

  }, []);

  const manageOpportunityRef = React.useRef(onGestionarOportunidadDesdeListado);

  React.useLayoutEffect(() => {

    manageOpportunityRef.current = onGestionarOportunidadDesdeListado;

  }, [onGestionarOportunidadDesdeListado]);

  const manageOpportunityFromSheet = React.useCallback(oportunidad => {

    manageOpportunityRef.current?.(oportunidad);

  }, []);

  const restoreOffset = React.useCallback(() => {

    const target = pendingOffset.current;

    if (
      target === null ||
      !listRef.current ||
      !viewportHeight.current
    ) {
      return;
    }

    const maximum = Math.max(
      0,
      contentHeight.current -
      viewportHeight.current
    );

    listRef.current.scrollToOffset({
      offset: Math.min(maximum, target),
      animated: false,
    });

    if (target <= maximum || target === 0) {

      pendingOffset.current = null;

    }

  }, []);


  // Compatibilidad con App y RetainedTabDeck.

  React.useImperativeHandle(

    panelScrollRef,

    () => ({

      scrollTo: ({
        y = 0,
        animated = false,
      } = {}) => {

        if (animated) {

          pendingOffset.current = null;

          listRef.current?.scrollToOffset({
            offset: Math.max(0, y),
            animated: true,
          });

          return;

        }

        pendingOffset.current = Math.max(0, y);

        restoreOffset();

      },

    }),

    [restoreOffset]

  );


  // ====================================================
  // CARRUSEL HORIZONTAL DE FILTROS
  // ====================================================

  const filterScroll = React.useRef(null);

  const filterOffsets = React.useRef({});

  const [
    filterViewportWidth,
    setFilterViewportWidth,
  ] = React.useState(0);

  const [
    filterContentWidth,
    setFilterContentWidth,
  ] = React.useState(0);

  const showCarouselHint =
    filterViewportWidth > 0 &&
    filterContentWidth > filterViewportWidth + 2;


  // ====================================================
  // MOSTRAR FILTRO ACTIVO
  // ====================================================

  const reveal = React.useCallback(() => {

    const x = filterOffsets.current[filtroEstado];

    if (!Number.isFinite(x)) {

      return;

    }

    filterScroll.current?.scrollTo({

      x: horizontalRevealOffset(x, spacing.lg, spacing.sm),

      animated: !reduceMotion,

    });

  }, [
    filtroEstado,
    reduceMotion,
  ]);

  React.useEffect(() => {

    reveal();

  }, [reveal]);


  // ====================================================
  // CAMBIO DE FILTRO Y BÚSQUEDA
  // ====================================================

  const changeFilter = value => {

    if (value === filtroEstado) {

      return;

    }

    pendingOffset.current = null;

    onCambiarFiltroEstado?.(value);

  };

  const changeSearch = value => {

    pendingOffset.current = null;

    onCambiarBusqueda?.(value);

  };


  // ====================================================
  // ENCABEZADO DEL LISTADO
  // ====================================================

  const header = (

    <View style={styles.listHeader}>


      {/* BUSCADOR */}

      <SearchBar
        mode="input"
        placeholder="Buscar oportunidad"
        value={busqueda}
        onChangeText={changeSearch}
        style={styles.compactSearch}
      />


      {/* FILTROS */}

      <View style={styles.filterSection}>

        <AppText
          variant="bodyMedium"
          color={colors.textStrong}
          style={styles.filterTitle}
        >
          Estado de la oportunidad
        </AppText>

        <HorizontalEdgeScroll

          ref={filterScroll}

          inset={spacing.lg}

          nestedScrollEnabled

          showsHorizontalScrollIndicator={false}

          keyboardShouldPersistTaps="handled"

          contentContainerStyle={styles.filters}

          onLayout={event => {

            setFilterViewportWidth(
              event.nativeEvent.layout.width
            );

          }}

          onContentSizeChange={width => {

            setFilterContentWidth(width);

            reveal();

          }}

        >

          {

            filters.map(f => {

              const selected =
                filtroEstado === f.value;

              const showCount =
                !error &&
                !initialLoading;

              return (

                <View

                  key={f.value}

                  onLayout={event => {

                    filterOffsets.current[f.value] =
                      event.nativeEvent.layout.x;

                    if (selected) {

                      reveal();

                    }

                  }}

                >

                  <AnimatedPressable

                    accessibilityRole="button"

                    accessibilityState={{
                      selected,
                    }}

                    accessibilityLabel={
                      showCount
                        ? `${f.label}: ${f.count}`
                        : f.label
                    }

                    onPress={() => {
                      changeFilter(f.value);
                    }}

                    scaleTo={animationScale.chipPressed}

                    style={[
                      styles.filter,
                      selected && styles.filterActive,
                    ]}

                  >

                    <AppIcon

                      name={
                        FILTER_ICONS[f.value] ||
                        'ellipse-outline'
                      }

                      size={18}

                      color={
                        selected
                          ? colors.white
                          : colors.textSecondary
                      }

                    />

                    <AppText

                      variant="label"

                      color={
                        selected
                          ? colors.white
                          : colors.textSecondary
                      }

                    >

                      {f.label}

                      {
                        showCount
                          ? ` · ${f.count}`
                          : ''
                      }

                    </AppText>

                  </AnimatedPressable>

                </View>

              );

            })

          }

        </HorizontalEdgeScroll>


        {/* INDICADOR DE DESPLAZAMIENTO */}

        <CarouselHint
          visible={showCarouselHint}
          text="Deslizá para ver más estados"
        />

      </View>


      {/* ERROR DE CONSULTA */}

      {

        error ? (

          <RefreshWarning

            title="No pudimos actualizar las oportunidades"

            description="Reintentá la consulta para confirmar los datos disponibles."

            onRetry={onReintentar}

            loading={loading}

          />

        ) : null

      }


      {/* RESULTADOS */}

      {

        !initialLoading &&

        (
          !error ||
          oportunidadesConfirmadas ||
          oportunidades.length > 0
        )

        ? (

          <View style={styles.resultRow}>

            <AppText
              variant="bodyMedium"
              color={colors.primaryDark}
            >

              {filtered.length}{' '}

              {
                filtered.length === 1
                  ? 'oportunidad'
                  : 'oportunidades'
              }

            </AppText>

            {

              loading ? (

                <ActivityIndicator
                  color={colors.primary}
                />

              ) : null

            }

          </View>

        ) : null

      }

    </View>

  );


  // ====================================================
  // SKELETON Y ESTADO VACÍO
  // ====================================================

  const empty = initialLoading ? (

    <SkeletonLoader

      variant={
        columns === 2
          ? 'grid'
          : 'list'
      }

      count={4}

      loadingLabel="Cargando oportunidades"

    />

  ) : !error ? (

    <EmptyState

      icon="calendar-outline"

      title={
        oportunidades.length
          ? 'No encontramos oportunidades'
          : 'Todavía no hay oportunidades'
      }

      description={
        oportunidades.length
          ? 'Probá con otra búsqueda o filtro.'
          : 'Creá tu primera actividad solidaria.'
      }

      actionLabel={
        oportunidades.length
          ? 'Limpiar filtros'
          : 'Nueva oportunidad'
      }

      onAction={

        oportunidades.length

          ? () => {

              changeSearch('');

              changeFilter('TODAS');

            }

          : onNuevaOportunidad

      }

    />

  ) : null;


  // ====================================================
  // RENDER PRINCIPAL
  // ====================================================

  return (

    <View style={styles.container}>


      {/* ENCABEZADO FIJO */}

      <OrganizationSectionHeader
        title="Mis oportunidades"
        subtitle="Gestioná tus actividades solidarias."
        style={styles.fixedHeader}
        rightAction={(
          <AnimatedPressable

            onPress={onNuevaOportunidad}

            disabled={loading}

            accessibilityRole="button"

            accessibilityLabel="Nueva oportunidad"

            accessibilityState={{
              disabled: loading,
            }}

            scaleTo={0.95}

            style={[
              styles.newOpportunityButton,
              loading && styles.newOpportunityDisabled,
            ]}

          >

            <AppIcon
              name="add-outline"
              size={28}
              color={colors.white}
            />

          </AnimatedPressable>
        )}
      />


      {/* LISTADO VIRTUALIZADO */}

      <FlatList

        key={`organization-grid-${columns}`}

        ref={listRef}

        style={styles.list}

        contentContainerStyle={[
          styles.listContent,
          {
            width: size,
          },
        ]}

        data={filtered}

        numColumns={columns}

        keyExtractor={
          oportunidad =>
            String(oportunidad.id_oportunidad)
        }

        renderItem={({ item }) => (

          <OrganizationOpportunityCard

            oportunidad={item}

            width={cardWidth}

            onOpen={open}
            onManage={setOportunidadAcciones}

          />

        )}

        columnWrapperStyle={
          columns === 2
            ? styles.gridRow
            : undefined
        }

        ItemSeparatorComponent={GridSeparator}

        ListHeaderComponent={header}

        ListEmptyComponent={empty}

        initialNumToRender={4}

        maxToRenderPerBatch={4}

        windowSize={5}

        updateCellsBatchingPeriod={80}

        removeClippedSubviews={false}

        keyboardShouldPersistTaps="handled"

        showsVerticalScrollIndicator={false}

        onLayout={event => {

          viewportHeight.current =
            event.nativeEvent.layout.height;

          restoreOffset();

        }}

        onContentSizeChange={(_, height) => {

          contentHeight.current = height;

          restoreOffset();

        }}

        onScrollBeginDrag={() => {

          pendingOffset.current = null;

        }}

        onScroll={onListScroll}

        scrollEventThrottle={16}

      />

      <OrganizationOpportunityActionsSheet
        visible={Boolean(oportunidadAcciones)}
        oportunidad={oportunidadAcciones}
        onClose={() => setOportunidadAcciones(null)}
        onViewDetail={open}
        onManageInscripciones={manageFromSheet}
        onManageOpportunity={manageOpportunityFromSheet}
      />

    </View>

  );

}


// ======================================================
// SEPARADOR DE TARJETAS
// ======================================================

function GridSeparator() {

  return (

    <View
      style={{
        height: FILTERS_GAP,
      }}
    />

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({
  photoHeader: { height: 88, marginTop: -12, marginHorizontal: -12, marginBottom: spacing.xs, alignSelf: 'stretch', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoCategoryRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'nowrap', gap: spacing.xs },
  photoCategoryLabel: { flex: 1, minWidth: 0, marginTop: 0, minHeight: 0, fontSize: 12 },
  plainCategory: { alignSelf: 'stretch', alignItems: 'flex-start', gap: 8 },



  // ====================================================
  // CONTENEDORES
  // ====================================================

  container: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.white,
  },


  // ====================================================
  // ENCABEZADO
  // ====================================================

  fixedHeader: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  headerTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
  },

  headerSubtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
  },


  // ====================================================
  // BOTÓN NUEVA OPORTUNIDAD
  // ====================================================

  newOpportunityButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  newOpportunityDisabled: {
    opacity: 0.5,
  },


  // ====================================================
  // LISTADO
  // ====================================================

  list: {
    flex: 1,
    minHeight: 0,
  },

  listContent: {
    alignSelf: 'center',
    paddingTop: spacing.sm,
    paddingBottom: 24,
  },

  listHeader: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },

  gridRow: {
    gap: FILTERS_GAP,
    alignItems: 'stretch',
  },


  // ====================================================
  // BUSCADOR
  // ====================================================

  compactSearch: {
    minHeight: 48,
    height: 48,
    paddingVertical: 0,
  },


  // ====================================================
  // FILTROS
  // ====================================================

  filterSection: {
    width: '100%',
    marginBottom: 0,
  },

  filterTitle: {
    marginBottom: spacing.xs,
  },

  filters: {
    gap: spacing.xs,
    paddingVertical: 2,
    paddingRight: spacing.xs,
    alignItems: 'center',
  },

  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },


  // ====================================================
  // RESULTADOS
  // ====================================================

  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },


  // ====================================================
  // TARJETAS
  // ====================================================

  cardContent: {
    gap: 7,
    flex: 1,
  },

  cardMain: {
    flex: 1,
    minWidth: 0,
    gap: 7,
  },


  // CABECERA DE CATEGORÍA

  artwork: {
    minHeight: 100,
    marginTop: -12,
    marginHorizontal: -12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },

  artworkIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  artworkLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },


  // ESTADO

  cardBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },

  badge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingVertical: 3,
    paddingHorizontal: 7,
  },


  // INFORMACIÓN DE LA TARJETA

  cardTitle: {
    minHeight: 22,
  },

  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  flex: {
    flex: 1,
  },


  // ====================================================
  // CUPOS
  // ====================================================

  capacity: {
    gap: 5,
  },

  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceSecondary,
    overflow: 'hidden',
  },

  fill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },


  // ====================================================
  // SOLICITUDES PENDIENTES
  // ====================================================

  pending: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 5,
    borderRadius: 8,
    backgroundColor: colors.warningSoft,
  },

  spacer: {
    flex: 1,
  },


  // ====================================================
  // ACCIÓN GESTIONAR
  // ====================================================

  cardAction: {
    minHeight: 44,
    borderTopWidth: 1,
    borderColor: colors.divider,
    paddingTop: 9,
    paddingBottom: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
  },

});
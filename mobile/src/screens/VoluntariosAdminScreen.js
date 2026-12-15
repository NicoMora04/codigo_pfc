import useTabActive from '../components/navigation/TabActivityContext';
import useDeferredSkeleton from '../hooks/useDeferredSkeleton';
import React, {
  useState,
  useMemo,
  useEffect
} from 'react';

import {
  View,
  ScrollView,
  TextInput,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../components/ui';

import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import VolunteerGrid
  from '../components/cards/VolunteerGrid';

  import AdminVolunteerDetailOverlay
  from '../components/admin/AdminVolunteerDetailOverlay';

import CarouselHint
  from '../components/ui/CarouselHint';

import {
  SkeletonBlock,
} from '../components/feedback/SkeletonLoader';

import ScreenTransition
  from '../components/motion/ScreenTransition';

import {
  colors,
  spacing,
  radius,
  dimensions
} from '../theme';
import { SwipeExcludedTextInput } from '../components/navigation/SwipeGestureExclusion';
import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';



// ======================================================
// FILTROS ADMINISTRATIVOS
// ======================================================

const FILTROS = [

  {
    id: 'TODOS',
    label: 'Todos',
  },

  {
    id: 'ACTIVA',
    label: 'Activos',
  },

  {
    id: 'BLOQUEADA',
    label: 'Bloqueados',
  },

];


// ======================================================
// NORMALIZAR TEXTO DE BÚSQUEDA
// ======================================================

const normalizar = valor =>

  String(valor ?? '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .toLowerCase()

    .trim();


// ======================================================
// ESQUELETO DE TARJETA
// ======================================================

function VolunteerCardSkeleton() {

  return (

    <View style={styles.skeletonCard}>
      <SkeletonBlock

  height={76}

  borderRadius={0}

/>

      <View style={styles.skeletonIdentity}>

        <SkeletonBlock

          width={64}

          height={64}

          borderRadius={32}
          style={styles.skeletonAvatar}

        />

        <SkeletonBlock

          width="85%"

          height={16}

        />

        <SkeletonBlock

          width="60%"

          height={13}

        />

        <SkeletonBlock

          width="85%"

          height={28}

          borderRadius={radius.full}

        />

      </View>


      <View style={styles.skeletonFooter}>

        <SkeletonBlock

          width="65%"

          height={13}

        />

        <SkeletonBlock

          width={18}

          height={18}

        />

      </View>

    </View>

  );

}


function VolunteerGridSkeleton() {
  const visible = useDeferredSkeleton();

  const { width, fontScale } =
    useWindowDimensions();

  const [anchoContenedor, setAnchoContenedor] =
    useState(null);


  const anchoDisponible =

    anchoContenedor ??

    Math.max(
      0,
      Math.min(
        width - dimensions.screenPadding * 2,
        dimensions.contentMaxWidth
      )
    );


  const cantidadColumnas =

    anchoDisponible >= 150 * 2 + spacing.sm &&

    fontScale <= 1.2

      ? 2

      : 1;


  const cantidadFilas =
    Math.ceil(4 / cantidadColumnas);


  if (!visible) return null;

  return (

    <View

      style={styles.skeletonGrid}

      accessible

      accessibilityRole="progressbar"

      accessibilityLabel="Cargando voluntarios"

      accessibilityState={{ busy: true }}

      onLayout={event => {

        const nuevoAncho = Math.floor(
          event.nativeEvent.layout.width
        );

        if (nuevoAncho > 0) {

          setAnchoContenedor(actual =>

            actual === nuevoAncho
              ? actual
              : nuevoAncho

          );

        }

      }}

    >

      {Array.from(
        { length: cantidadFilas },
        (_, fila) => (

          <View

            key={fila}

            style={styles.skeletonRow}

          >

            {Array.from(
              { length: cantidadColumnas },
              (_, columna) => (

                <VolunteerCardSkeleton
                  key={columna}
                />

              )
            )}

          </View>

        )
      )}

    </View>

  );

}

// ======================================================
// PANTALLA ADMINISTRATIVA DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

export default function VoluntariosAdminScreen({

  voluntarios = [],

  loading = false,
  conservarResultados = false,

  error = null,

  onRetry,

  loadingAccion = false,

  onBloquearVoluntario,

  onRehabilitarVoluntario,
  filtroActivo = 'TODOS',
  busqueda = '',
  onCambiarFiltro = () => {},
  onCambiarBusqueda = () => {},

}) {

  // ====================================================
  // ESTADOS DE BÚSQUEDA Y FILTRADO
  // ====================================================

  const setBusqueda = onCambiarBusqueda;
  const setFiltroActivo = onCambiarFiltro;

 // ======================================================
// VOLUNTARIO EXPANDIDO
// ======================================================

const [

  detalleExpandido,

  setDetalleExpandido,

] = useState(null);
const tabActive = useTabActive();
React.useLayoutEffect(() => { if (!tabActive) { setDetalleExpandido(null); } }, [tabActive]);



  // ====================================================
  // MEDICIÓN DEL CONTENIDO HORIZONTAL
  // ====================================================

  const [

    anchoFiltrosVisible,

    setAnchoFiltrosVisible,

  ] = useState(0);


  const [

    anchoFiltrosContenido,

    setAnchoFiltrosContenido,

  ] = useState(0);


  const mostrarIndicadorDesplazamiento =

    anchoFiltrosVisible > 0 &&

    anchoFiltrosContenido >
      anchoFiltrosVisible + 2;


  // ====================================================
  // VALIDAR LISTADO
  // ====================================================

  const voluntariosValidos = useMemo(() => {

    if (!Array.isArray(voluntarios)) {

      return [];

    }


    return voluntarios.filter(

      voluntario =>

        voluntario?.id_usuario != null &&

        voluntario.rol === 'VOLUNTARIO'

    );

  }, [voluntarios]);

  // ======================================================
// SINCRONIZAR VOLUNTARIO EXPANDIDO CON EL LISTADO
// ======================================================

const voluntarioDetalleActual = useMemo(() => {

  if (!detalleExpandido) {

    return null;

  }

  return voluntariosValidos.find(voluntario =>

    String(voluntario.id_usuario) ===

    String(detalleExpandido.idUsuario)

  ) || null;

}, [

  voluntariosValidos,

  detalleExpandido,

]);

useEffect(() => {

  if (

    !loading &&

    !error &&

    detalleExpandido &&

    !voluntarioDetalleActual

  ) {

    setDetalleExpandido(null);

  }

}, [

  loading,

  error,

  detalleExpandido,

  voluntarioDetalleActual,

]);


// ======================================================
// ABRIR DETALLE
// ======================================================

const abrirDetalleExpandido = (

  voluntario,

  posicion

) => {

  if (!voluntario?.id_usuario) {

    return;

  }

  setDetalleExpandido(actual =>

    actual || {

      idUsuario: voluntario.id_usuario,

      origin: posicion,

    }

  );

};


// ======================================================
// CERRAR DETALLE
// ======================================================

const cerrarDetalleExpandido = () => {

  setDetalleExpandido(null);

};


  // ====================================================
  // FILTRAR VOLUNTARIOS
  // ====================================================

  const resultados = useMemo(() => {

    const texto = normalizar(busqueda);


    return voluntariosValidos.filter(

      voluntario => {

        // Filtrar estado de cuenta.

        if (

          filtroActivo !== 'TODOS' &&

          voluntario.estado_cuenta !== filtroActivo

        ) {

          return false;

        }


        // Sin texto de búsqueda.

        if (!texto) {

          return true;

        }


        // Buscar por nombre, apellido o correo.

        const contenido = [

          voluntario.nombre_completo,

          voluntario.nombre,

          voluntario.apellido,

          voluntario.email,

          [
            voluntario.apellido,
            voluntario.nombre,
          ].filter(Boolean).join(' '),

        ]

          .map(normalizar)

          .join(' ');


        return texto

          .split(/\s+/)

          .every(palabra =>

            contenido.includes(palabra)

          );

      }

    );

  }, [

    voluntariosValidos,

    busqueda,

    filtroActivo,

  ]);


  // ====================================================
  // CONTADORES DE LOS FILTROS
  // ====================================================

  const contadores = useMemo(() => ({

    TODOS:

      voluntariosValidos.length,


    ACTIVA:

      voluntariosValidos.filter(

        voluntario =>

          voluntario.estado_cuenta === 'ACTIVA'

      ).length,


    BLOQUEADA:

      voluntariosValidos.filter(

        voluntario =>

          voluntario.estado_cuenta === 'BLOQUEADA'

      ).length,

  }), [voluntariosValidos]);


  // ====================================================
  // LIMPIAR FILTROS
  // ====================================================

  const limpiarFiltros = () => {

    setBusqueda('');

    setFiltroActivo('TODOS');

  };


  const hayFiltros =

    !!normalizar(busqueda) ||

    filtroActivo !== 'TODOS';


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <View style={styles.container}>

      {/* =============================================
          BUSCADOR
      ============================================= */}

      <View style={styles.searchContainer}>

        <AppIcon

          name="search-outline"

          size={21}

          color={colors.textSecondary}

        />


        <SwipeExcludedTextInput

          value={busqueda}

          onChangeText={setBusqueda}

          placeholder="Buscar voluntario"

          placeholderTextColor={colors.textSecondary}

          accessibilityLabel="Buscar voluntarios por nombre, apellido o correo"

          autoCorrect={false}

          autoCapitalize="none"

          returnKeyType="search"

          style={styles.searchInput}

        />


        {!!busqueda && (

          <AnimatedPressable

            onPress={() => setBusqueda('')}

            accessibilityRole="button"

            accessibilityLabel="Limpiar búsqueda"

            style={styles.clearButton}

          >

            <AppIcon

              name="close-circle"

              size={20}

              color={colors.textSecondary}

            />

          </AnimatedPressable>

        )}

      </View>


      {/* =============================================
          FILTROS
      ============================================= */}

      <HorizontalEdgeScroll

        inset={spacing.lg}

        nestedScrollEnabled

        showsHorizontalScrollIndicator={false}

        keyboardShouldPersistTaps="handled"

        contentContainerStyle={
          styles.filtersContent
        }

        style={styles.filters}

        onLayout={event => {

          setAnchoFiltrosVisible(

            event.nativeEvent.layout.width

          );

        }}

        onContentSizeChange={width => {

          setAnchoFiltrosContenido(width);

        }}

      >

        {FILTROS.map(filtro => {

          const activo =

            filtroActivo === filtro.id;


          const label =

            loading || error

              ? filtro.label

              : `${filtro.label} (${contadores[filtro.id]})`;


          return (

            <AnimatedPressable

              key={filtro.id}

              onPress={() =>
                setFiltroActivo(filtro.id)
              }

              accessibilityRole="button"

              accessibilityState={{

                selected: activo,

              }}

              accessibilityLabel={label}

              scaleTo={0.97}

              style={[

                styles.filterChip,

                activo && styles.filterChipActive,

              ]}

            >

              <AppText

                variant="caption"

                color={

                  activo

                    ? colors.white

                    : colors.textSecondary

                }

                style={styles.filterLabel}

              >

                {label}

              </AppText>

            </AnimatedPressable>

          );

        })}

      </HorizontalEdgeScroll>


      <CarouselHint

        visible={mostrarIndicadorDesplazamiento}

        text="Deslizá para ver más estados"

      />


      {/* =============================================
          ENCABEZADO DE RESULTADOS
      ============================================= */}

      <View style={styles.resultsHeader}>

        <AppText

          variant="sectionTitle"

          color={colors.textStrong}

        >

          Voluntarios

        </AppText>


        {!loading && !error && (

          <AppText

            variant="caption"

            color={colors.textSecondary}

          >

            {resultados.length}

            {resultados.length === 1

              ? ' resultado'

              : ' resultados'

            }

          </AppText>

        )}

      </View>


      {/* =============================================
          CONTENIDO
      ============================================= */}

      <ScreenTransition

        transitionKey={

          loading && !conservarResultados

            ? 'CARGANDO'

            : error

              ? 'ERROR'

              : 'RESULTADOS'

        }

        duration={220}

        offset={6}

        direction="up"

      >

        {loading && (!conservarResultados || resultados.length === 0) ? (

          <VolunteerGridSkeleton />

        ) : error ? (

          // =========================================
          // ERROR DE CONSULTA
          // =========================================

          <View style={styles.emptyContainer}>

            <AppIcon

              name="alert-circle-outline"

              size={40}

              color={colors.error}

            />


            <AppText

              variant="sectionTitle"

              align="center"

            >

              No pudimos cargar los voluntarios

            </AppText>


            <AppText

              variant="secondary"

              align="center"

              color={colors.textSecondary}

            >

              {error}

            </AppText>


            {typeof onRetry === 'function' && (

              <AnimatedPressable

                onPress={onRetry}

                accessibilityRole="button"

                accessibilityLabel="Reintentar carga de voluntarios"

                style={styles.clearFilters}

              >

                <AppText

                  color={colors.primary}

                >

                  Reintentar

                </AppText>

              </AnimatedPressable>

            )}

          </View>

        ) : resultados.length === 0 ? (

          // =========================================
          // SIN RESULTADOS
          // =========================================

          <View style={styles.emptyContainer}>

            <AppIcon

              name="people-outline"

              size={42}

              color={colors.textSecondary}

            />


            <AppText

              variant="sectionTitle"

              align="center"

            >

              {hayFiltros

                ? 'No encontramos voluntarios'

                : 'No hay voluntarios registrados'

              }

            </AppText>


            <AppText

              variant="secondary"

              align="center"

              color={colors.textSecondary}

            >

              {hayFiltros

                ? 'Probá con otra búsqueda o modificá los filtros.'

                : 'Los voluntarios registrados aparecerán en esta sección.'

              }

            </AppText>


            {hayFiltros && (

              <AnimatedPressable

                onPress={limpiarFiltros}

                accessibilityRole="button"

                accessibilityLabel="Limpiar filtros"

                style={styles.clearFilters}

              >

                <AppText

                  variant="body"

                  color={colors.primary}

                >

                  Limpiar filtros

                </AppText>

              </AnimatedPressable>

            )}

          </View>

        ) : (

          // =========================================
          // CUADRÍCULA DE VOLUNTARIOS
          // =========================================

       <VolunteerGrid

  voluntarios={resultados}

  maxColumnas={2}

  idVoluntarioExpandido={

    voluntarioDetalleActual

      ? detalleExpandido?.idUsuario

      : null

  }

  onSeleccionarVoluntario={
    abrirDetalleExpandido
  }

/>

        )}

      </ScreenTransition>

      {/* ==============================================
    DETALLE ADMINISTRATIVO EXPANDIBLE
============================================== */}

{detalleExpandido && voluntarioDetalleActual && (

  <AdminVolunteerDetailOverlay

    visible

    voluntario={voluntarioDetalleActual}

    origin={detalleExpandido.origin}

    loadingAccion={loadingAccion}

    onClose={cerrarDetalleExpandido}


    onBloquear={

      typeof onBloquearVoluntario === 'function'

        ? motivo =>

            onBloquearVoluntario(

              voluntarioDetalleActual,

              motivo

            )

        : undefined

    }


    onRehabilitar={

      typeof onRehabilitarVoluntario === 'function'

        ? () =>

            onRehabilitarVoluntario(

              voluntarioDetalleActual

            )

        : undefined

    }


    onEstadoActualizado={resultado => {

      const saleDeActivos =

        filtroActivo === 'ACTIVA' &&

        resultado.estadoCuenta === 'BLOQUEADA';


      const saleDeBloqueados =

        filtroActivo === 'BLOQUEADA' &&

        resultado.estadoCuenta === 'ACTIVA';


      if (saleDeActivos || saleDeBloqueados) {

        setDetalleExpandido(null);

      }

    }}

  />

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

    paddingTop: 0,

    paddingBottom: spacing.xl,

    backgroundColor: colors.background,

  },


  // ====================================================
  // BUSCADOR
  // ====================================================

  searchContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    minHeight: 50,

    paddingHorizontal: spacing.md,

    gap: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

  },


  searchInput: {

    flex: 1,

    minWidth: 0,

    paddingVertical: 10,

    fontSize: 14,

    fontFamily: 'Inter_400Regular',

    color: colors.textStrong,

  },


  clearButton: {

    width: 32,

    height: 36,

    alignItems: 'center',

    justifyContent: 'center',

  },


  // ====================================================
  // FILTROS
  // ====================================================

  filters: {

    marginTop: spacing.sm,

    flexGrow: 0,

  },


  filtersContent: {

    gap: spacing.xs,

    paddingBottom: spacing.xs,

  },


  filterChip: {

    minHeight: 36,

    paddingHorizontal: spacing.sm,

    justifyContent: 'center',

    borderRadius: radius.full,

    borderWidth: 1,

    borderColor: colors.border,

    backgroundColor: colors.surface,

  },


  filterChipActive: {

    backgroundColor: colors.primary,

    borderColor: colors.primary,

  },


  filterLabel: {

    fontWeight: '600',

  },


  // ====================================================
  // RESULTADOS
  // ====================================================

  resultsHeader: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    marginTop: spacing.sm,

    marginBottom: spacing.md,

    gap: spacing.sm,

  },


  emptyContainer: {

    alignItems: 'center',

    justifyContent: 'center',

    paddingVertical: 48,

    paddingHorizontal: spacing.lg,

    gap: spacing.sm,

  },


  clearFilters: {

    marginTop: spacing.sm,

    padding: spacing.sm,

  },


  // ====================================================
  // SKELETON
  // ====================================================

  skeletonGrid: {

    width: '100%',

    gap: spacing.sm,

  },


  skeletonRow: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },


skeletonCard: {

  flex: 1,

  minWidth: 0,

  width: 0,

  backgroundColor: colors.surface,

  borderWidth: 1,

  borderColor: colors.border,

  borderRadius: radius.lg,

  overflow: 'hidden',

},

skeletonIdentity: {

  alignItems: 'center',

  paddingHorizontal: spacing.sm,

  paddingBottom: spacing.md,

  gap: spacing.sm,

},
skeletonAvatar: {

  marginTop: -32,

  borderWidth: 3,

  borderColor: colors.white,

},

  skeletonFooter: {

    minHeight: 48,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    borderTopWidth: 1,

    borderTopColor: colors.divider,
    marginHorizontal: spacing.sm,

  },

});
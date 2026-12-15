import useTabActive from '../components/navigation/TabActivityContext';
import React, {
  useState,
  useMemo,
} from 'react';

import {

  View,

  ScrollView,

  TextInput,

  StyleSheet,

} from 'react-native';

import CarouselHint
  from '../components/ui/CarouselHint';

import {

  AppText,

  AppIcon,

} from '../components/ui';

import AdminOrganizationDetailOverlay
  from '../components/admin/AdminOrganizationDetailOverlay';


import AnimatedPressable
  from '../components/motion/AnimatedPressable';

import OrganizationGrid
  from '../components/cards/OrganizationGrid';

import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import ScreenTransition
  from '../components/motion/ScreenTransition';


import {

  colors,

  spacing,

  radius,

} from '../theme';
import { SwipeExcludedTextInput } from '../components/navigation/SwipeGestureExclusion';
import HorizontalEdgeScroll from '../components/ui/HorizontalEdgeScroll';



// ======================================================
// FILTROS ADMINISTRATIVOS
// ======================================================

const FILTROS = [

  {

    id: 'TODAS',

    label: 'Todas',

  },

  {

    id: 'PENDIENTE',

    label: 'Pendientes',

  },

  {

    id: 'VERIFICADA',

    label: 'Verificadas',

  },


  {

    id: 'BLOQUEADA',

    label: 'Bloqueadas',

  },

  {

    id: 'PERFIL_OCULTO',

    label: 'Perfiles ocultos',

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
// PANTALLA ADMINISTRATIVA DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

export default function OrganizacionesPendientesScreen({

  organizaciones = [],

  loading = false,
  conservarResultados = false,

  error = null,

  onRetry,

  filtroActivo = 'TODAS',
  busqueda = '',
  onCambiarFiltro = () => {},
  onCambiarBusqueda = () => {},

  loadingAccion = false,

  onAprobarOrganizacion,

  onRechazarOrganizacion,

  onSolicitudResuelta,
  onBloquearOrganizacion,

onRehabilitarOrganizacion,
onOcultarPerfil,

onRehabilitarPerfil,

}) {
  const tabActive = useTabActive();

  const setBusqueda = onCambiarBusqueda;
  const setFiltroActivo = onCambiarFiltro;

  // ======================================================
// ORGANIZACIÓN EXPANDIDA
// MEJORAS UI/UX - ACTIVIDAD 4.4
// ======================================================

const [

  detalleExpandido,

  setDetalleExpandido,

] = useState(null);
React.useLayoutEffect(() => { if (!tabActive) { setDetalleExpandido(null); } }, [tabActive]);


// ======================================================
// SINCRONIZAR ORGANIZACIÓN EXPANDIDA
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const organizacionDetalleActual = useMemo(() => {

  if (!detalleExpandido) {

    return null;

  }


  const idOrganizacion =

    detalleExpandido.organizacion.id_organizacion;


  return organizaciones.find(org =>

    String(org.id_organizacion) ===

      String(idOrganizacion)

  ) || detalleExpandido.organizacion;

}, [

  organizaciones,

  detalleExpandido,

]);
// ======================================================
// MEDICIÓN DEL CONTENIDO HORIZONTAL
// ======================================================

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

  anchoFiltrosContenido > anchoFiltrosVisible + 2;
// ======================================================
// FILTRAR ORGANIZACIONES
// ======================================================

  const resultados = useMemo(() => {

    const texto = normalizar(busqueda);


    return organizaciones.filter(org => {

      let coincideEstado = true;


      if (filtroActivo === 'BLOQUEADA') {

        coincideEstado =

          org.estado_cuenta === 'BLOQUEADA';

      }

      else if (filtroActivo === 'PERFIL_OCULTO') {

        coincideEstado =

          org.estado_publicacion === 'OCULTO';

      }

      else if (filtroActivo !== 'TODAS') {

        coincideEstado =

          org.estado_verificacion === filtroActivo;

      }


      if (!coincideEstado) {

        return false;

      }


      if (!texto) {

        return true;

      }


      const contenido = [

        org.razon_social,

        org.nombre_perfil_publico,

        org.cuit,

        org.email,

        org.localidad,

        org.provincia,

      ]

        .map(normalizar)

        .join(' ');


      return contenido.includes(texto);

    });

  }, [

    organizaciones,

    busqueda,

    filtroActivo,

  ]);


// ======================================================
// CONTADORES DE LOS FILTROS
// ======================================================

  const contadores = useMemo(() => ({

    TODAS:

      organizaciones.length,


    PENDIENTE:

      organizaciones.filter(org =>

        org.estado_verificacion === 'PENDIENTE'

      ).length,


    VERIFICADA:

      organizaciones.filter(org =>

        org.estado_verificacion === 'VERIFICADA'

      ).length,



    BLOQUEADA:

      organizaciones.filter(org =>

        org.estado_cuenta === 'BLOQUEADA'

      ).length,


    PERFIL_OCULTO:

      organizaciones.filter(org =>

        org.estado_publicacion === 'OCULTO'

      ).length,

  }), [organizaciones]);


// ======================================================
// LIMPIAR FILTROS
// ======================================================

  const limpiarFiltros = () => {

    setBusqueda('');

    setFiltroActivo('TODAS');

  };

  // ======================================================
// ABRIR DETALLE ANIMADO
// ======================================================

const abrirDetalleExpandido = (

  organizacion,

  posicion

) => {

  setDetalleExpandido(actual =>

    actual || {

      organizacion,

      origin: posicion,

    }

  );

};


// ======================================================
// CERRAR DETALLE ANIMADO
// ======================================================

const cerrarDetalleExpandido = () => {

  setDetalleExpandido(null);

};

// ======================================================
// RENDER
// ======================================================

  return (

    <View style={styles.container}>

      {/* ==============================================
          BUSCADOR
      ============================================== */}

      <View style={styles.searchContainer}>

        <AppIcon

          name="search-outline"

          size={21}

          color={colors.textSecondary}

        />


        <SwipeExcludedTextInput

          value={busqueda}

          onChangeText={setBusqueda}

          placeholder="Buscar organización"

          placeholderTextColor={colors.textSecondary}

          accessibilityLabel="Buscar organizaciones"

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


      {/* ==============================================
          FILTROS POR ESTADO
      ============================================== */}

    <HorizontalEdgeScroll

  inset={spacing.lg}

  nestedScrollEnabled

  showsHorizontalScrollIndicator={false}

  keyboardShouldPersistTaps="handled"

  contentContainerStyle={styles.filtersContent}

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

              accessibilityLabel={

                `${filtro.label}, ${contadores[filtro.id]} organizaciones`

              }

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

                {filtro.label} ({contadores[filtro.id]})

              </AppText>

            </AnimatedPressable>

          );

        })}
        

      </HorizontalEdgeScroll>

      {/* ==============================================
    INDICADOR DE DESPLAZAMIENTO HORIZONTAL
============================================== */}

<CarouselHint

  visible={mostrarIndicadorDesplazamiento}

  text="Deslizá para ver más estados"

/>


      {/* ==============================================
          RESULTADOS
      ============================================== */}

      <View style={styles.resultsHeader}>

        <AppText

          variant="sectionTitle"

          color={colors.textStrong}

        >

          Organizaciones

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


      {/* ==============================================
          CONTENIDO
      ============================================== */}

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

          <SkeletonLoader

            variant="organizationGrid"

            count={4}

            loadingLabel="Cargando organizaciones"

          />

        ) : error ? (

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

              No pudimos cargar las organizaciones

            </AppText>


            <AppText

              variant="secondary"

              align="center"

              color={colors.textSecondary}

            >

              {error}

            </AppText>


            {onRetry && (

              <AnimatedPressable onPress={onRetry}>

                <AppText color={colors.primary}>

                  Reintentar

                </AppText>

              </AnimatedPressable>

            )}

          </View>

        ) : resultados.length === 0 ? (

          <View style={styles.emptyContainer}>

            <AppIcon

              name="business-outline"

              size={42}

              color={colors.textSecondary}

            />


            <AppText

              variant="sectionTitle"

              align="center"

            >

              No encontramos organizaciones

            </AppText>


            <AppText

              variant="secondary"

              align="center"

              color={colors.textSecondary}

            >

              {busqueda || filtroActivo !== 'TODAS'

                ? 'Probá con otra búsqueda o modificá los filtros.'

                : 'Todavía no hay organizaciones registradas.'

              }

            </AppText>


            {(busqueda || filtroActivo !== 'TODAS') && (

              <AnimatedPressable

                onPress={limpiarFiltros}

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

        <OrganizationGrid

  organizaciones={resultados}

  variante="admin"

  maxColumnas={2}

  idOrganizacionExpandida={

    detalleExpandido
      ?.organizacion
      ?.id_organizacion ?? null

  }

  onSeleccionarOrganizacion={
    abrirDetalleExpandido
  }

/>

        )}

      </ScreenTransition>

      {/* ==============================================
    DETALLE ADMINISTRATIVO EXPANDIBLE
============================================== */}

{detalleExpandido && organizacionDetalleActual && (

  <AdminOrganizationDetailOverlay

    visible

    organizacion={organizacionDetalleActual}

    origin={detalleExpandido.origin}

    loadingAccion={loadingAccion}

    onClose={cerrarDetalleExpandido}


    onAprobar={() =>

      onAprobarOrganizacion?.(

        organizacionDetalleActual

      )

    }


    onRechazar={() =>

      onRechazarOrganizacion?.(

        organizacionDetalleActual

      )

    }


    onBloquear={motivo =>

      onBloquearOrganizacion?.(

        organizacionDetalleActual,

        motivo

      )

    }


    onRehabilitar={() =>

      onRehabilitarOrganizacion?.(

        organizacionDetalleActual

      )

    }

    onOcultarPerfil={motivo =>

  onOcultarPerfil?.(
    organizacionDetalleActual,
    motivo
  )

}

onRehabilitarPerfil={() =>

  onRehabilitarPerfil?.(
    organizacionDetalleActual
  )

}


    onSolicitudResuelta={resultado => {

      setDetalleExpandido(null);

      onSolicitudResuelta?.(resultado);

    }}


   onEstadoActualizado={resultado => {

  const saleDeBloqueadas =

    filtroActivo === 'BLOQUEADA' &&

    resultado.estadoCuenta === 'ACTIVA';

  const saleDePerfilesOcultos =

    filtroActivo === 'PERFIL_OCULTO' &&

    resultado.accion === 'REHABILITAR_PERFIL' &&

    ['PUBLICADO', 'NO_PUBLICADO'].includes(
      resultado.estadoPublicacion
    );

  if (
    saleDeBloqueadas ||
    saleDePerfilesOcultos
  ) {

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
resultsHeader: {

  flexDirection: 'row',

  alignItems: 'center',

  justifyContent: 'space-between',

  marginTop: spacing.sm,

  marginBottom: spacing.md,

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

});
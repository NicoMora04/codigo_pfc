import React from 'react';

import {

  View,

  StyleSheet,

} from 'react-native';
import SkeletonLoader
  from '../components/feedback/SkeletonLoader';

import EmptyState
  from '../components/feedback/EmptyState';

import ErrorState
  from '../components/feedback/ErrorState';

import RefreshWarning
  from '../components/feedback/RefreshWarning';

import ScreenTransition
  from '../components/motion/ScreenTransition';

import {
  dimensions,
  spacing,
} from '../theme';

import OpportunitySearchBar
  from '../components/search/OpportunitySearchBar';

import SearchCategoryChips
  from '../components/search/SearchCategoryChips';

import ActiveFilterChips
  from '../components/search/ActiveFilterChips';

import SearchResultsHeader
  from '../components/search/SearchResultsHeader';

import OrganizationFiltersSheet
  from '../components/search/OrganizationFiltersSheet';

  import OrganizationGrid
  from '../components/cards/OrganizationGrid';

export default function OrganizacionesPublicasScreen({

  organizaciones = [],

  loading = false,

  error = null,

  onRetry,

  tiposActividad = [],

  filtrosGuardados = {},

  onFiltrar,

  onSeleccionarOrganizacion,

  onBuscarUbicacion,

}) {

  // ======================================================
// ESTADOS DE BÚSQUEDA
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const [nombreBusqueda, setNombreBusqueda] =
  React.useState(
    filtrosGuardados.nombre ?? ''
  );

const [filtrosVisibles, setFiltrosVisibles] =
  React.useState(false);


// ======================================================
// FILTROS ACTUALMENTE APLICADOS
// ======================================================

const nombreAplicado =
  filtrosGuardados.nombre ?? '';

const ubicacionAplicada =
  filtrosGuardados.ubicacion ?? '';

const tipoSeleccionado =
  filtrosGuardados.idTipoActividad ?? null;


// ======================================================
// RESTAURAR NOMBRE APLICADO
// ======================================================

React.useEffect(() => {

  setNombreBusqueda(nombreAplicado);

}, [nombreAplicado]);


// ======================================================
// EJECUTAR CONSULTA
// ======================================================

const ejecutarBusqueda = async (cambios = {}) => {

  if (loading) {

    return;

  }

  const combinados = {

    ...filtrosGuardados,

    ...cambios,

  };


  const filtros = {};


  if (
    typeof combinados.nombre === 'string' &&
    combinados.nombre.trim() !== ''
  ) {

    filtros.nombre =
      combinados.nombre.trim();

  }


  if (
    typeof combinados.ubicacion === 'string' &&
    combinados.ubicacion.trim() !== ''
  ) {

    filtros.ubicacion =
      combinados.ubicacion.trim();

  }


  if (
    combinados.idTipoActividad != null
  ) {

    filtros.idTipoActividad =
      combinados.idTipoActividad;

  }


  await onFiltrar?.(filtros);

};


// ======================================================
// BÚSQUEDA POR NOMBRE
// ======================================================

const handleBuscarNombre = async () => {

  const nombre =
    nombreBusqueda.trim();

  setNombreBusqueda(nombre);

  await ejecutarBusqueda({

    nombre,

  });

};


// ======================================================
// LIMPIAR NOMBRE
// ======================================================

const handleLimpiarNombre = async () => {

  setNombreBusqueda('');

  await ejecutarBusqueda({

    nombre: '',

  });

};


// ======================================================
// SELECCIONAR CATEGORÍA
// ======================================================

const handleSeleccionarCategoria = async (
  idTipoActividad
) => {

  await ejecutarBusqueda({

    idTipoActividad,

  });

};


// ======================================================
// APLICAR FILTRO DE UBICACIÓN
// ======================================================

const handleAplicarUbicacion = async (
  ubicacion
) => {

  setFiltrosVisibles(false);

  await ejecutarBusqueda({

    ubicacion,

  });

};


// ======================================================
// FILTROS ACTIVOS
// ======================================================

const filtrosActivos = [];


if (nombreAplicado) {

  filtrosActivos.push({

    id: 'nombre',

    label: nombreAplicado,

    icon: 'search-outline',

  });

}


if (ubicacionAplicada) {

  filtrosActivos.push({

    id: 'ubicacion',

    label: `Ubicación: ${ubicacionAplicada}`,

    icon: 'location-outline',

  });

}


// ======================================================
// QUITAR FILTRO INDIVIDUAL
// ======================================================

const handleQuitarFiltro = async (
  idFiltro
) => {

  if (idFiltro === 'nombre') {

    await handleLimpiarNombre();

  }

  else if (idFiltro === 'ubicacion') {

    await ejecutarBusqueda({

      ubicacion: '',

    });

  }

};


// ======================================================
// LIMPIAR TODOS LOS FILTROS
// ======================================================

const handleLimpiarFiltros = async () => {

  if (loading) {

    return;

  }

  setNombreBusqueda('');

  setFiltrosVisibles(false);

  await onFiltrar?.({});

};


// ======================================================
// INDICADORES
// ======================================================

const cantidadFiltrosAvanzados =
  ubicacionAplicada ? 1 : 0;

const hayFiltros =

  Boolean(nombreAplicado) ||

  Boolean(ubicacionAplicada) ||

  tipoSeleccionado != null;

  // ======================================================
// ESTADOS VISUALES DEL LISTADO
// MEJORAS UI/UX - ACTIVIDAD 2.1
// ======================================================

const tieneResultados =
  organizaciones.length > 0;


const cargaInicial =

  loading &&
  !tieneResultados;


const actualizandoResultados =

  loading &&
  tieneResultados;


const errorSinResultados =

  !loading &&
  !!error &&
  !tieneResultados;


const errorConResultados =

  !loading &&
  !!error &&
  tieneResultados;


const sinResultados =

  !loading &&
  !error &&
  !tieneResultados;


// ======================================================
// IDENTIFICAR ESTADO PARA LA TRANSICIÓN
// ======================================================

const estadoVisualResultados =

  cargaInicial

    ? 'CARGANDO'

    : errorSinResultados

      ? 'ERROR'

      : sinResultados

        ? 'VACIO'

        : 'RESULTADOS';



  return (

    <View style={styles.container}>

     {/* ======================================================
    BUSCADOR DE ORGANIZACIONES
====================================================== */}

<OpportunitySearchBar

  value={nombreBusqueda}

  onChangeText={setNombreBusqueda}

  onSearch={handleBuscarNombre}

  onClear={handleLimpiarNombre}

  onOpenFilters={() => {

    setFiltrosVisibles(true);

  }}

  activeFiltersCount={
    cantidadFiltrosAvanzados
  }

  filtersVisible={filtrosVisibles}

  loading={loading}

  placeholder="Buscar por nombre"

  inputAccessibilityLabel={
    'Buscar organizaciones por nombre'
  }

  searchAccessibilityLabel={
    'Buscar organizaciones'
  }

/>


{/* ======================================================
    CATEGORÍAS
====================================================== */}

<SearchCategoryChips

  categorias={tiposActividad}

  categoriaActiva={tipoSeleccionado}

  onSelectCategoria={
    handleSeleccionarCategoria
  }

  loading={loading}

/>


{/* ======================================================
    FILTROS APLICADOS
====================================================== */}

<ActiveFilterChips

  filtros={filtrosActivos}

  onRemove={handleQuitarFiltro}

  loading={loading}

/>


{/* ======================================================
    ENCABEZADO DE RESULTADOS
====================================================== */}

<SearchResultsHeader

  cantidad={organizaciones.length}

  loading={cargaInicial}

  error={
    errorSinResultados
      ? error
      : null
  }

  hayFiltros={hayFiltros}

  onLimpiarFiltros={
    handleLimpiarFiltros
  }

  tipoResultado="organizaciones"

/>


    {/* ======================================================
    RESULTADOS DE ORGANIZACIONES
====================================================== */}

{/* ======================================================
    ESTADOS DEL LISTADO DE ORGANIZACIONES
====================================================== */}

<ScreenTransition

  transitionKey={estadoVisualResultados}

  duration={200}

  offset={0}

>

  {/* CARGA SIN RESULTADOS PREVIOS */}

  {cargaInicial && (

    <SkeletonLoader

      variant="organizationGrid"

      count={4}

      loadingLabel="Cargando organizaciones"

    />

  )}


  {/* ERROR SIN RESULTADOS */}

  {errorSinResultados && (

    <ErrorState

      title="No pudimos completar la búsqueda"

      description={error}

      onRetry={onRetry}

      loading={loading}

    />

  )}


  {/* LISTADO VACÍO */}

  {sinResultados && (

    <EmptyState

      icon={

        hayFiltros

          ? 'search-outline'

          : 'business-outline'

      }

      title={

        hayFiltros

          ? 'No encontramos organizaciones'

          : 'No hay organizaciones disponibles'

      }

      description={

        hayFiltros

          ? 'Probá con otro nombre, categoría o ubicación para encontrar más organizaciones.'

          : 'Todavía no hay organizaciones disponibles para explorar. Volvé a consultar más adelante.'

      }

      actionLabel={

        hayFiltros

          ? 'Limpiar filtros'

          : 'Actualizar listado'

      }

      onAction={

        hayFiltros

          ? handleLimpiarFiltros

          : onRetry

      }

    />

  )}


  {/* RESULTADOS DISPONIBLES */}

  {tieneResultados && (

    <View style={styles.resultsContainer}>

      {/* Actualización en curso */}

      {actualizandoResultados && (

        <SkeletonLoader

          count={1}

          variant="text"

          loadingLabel="Actualizando organizaciones"

        />

      )}


      {/* Advertencia de actualización fallida */}

      {errorConResultados && (

        <RefreshWarning

          title="No pudimos actualizar el listado"

          description={
            'Estás viendo las organizaciones de la última búsqueda disponible.'
          }

          actionLabel="Reintentar"

          onRetry={onRetry}

          loading={loading}

        />

      )}


      {/* Grilla de organizaciones */}

      <OrganizationGrid

        organizaciones={organizaciones}

        onSeleccionarOrganizacion={
          onSeleccionarOrganizacion
        }

      />

    </View>

  )}

</ScreenTransition>
    

<OrganizationFiltersSheet

  visible={filtrosVisibles}

  ubicacionAplicada={ubicacionAplicada}

  onBuscarUbicacion={onBuscarUbicacion}

  onClose={() => {

    setFiltrosVisibles(false);

  }}

  onApply={handleAplicarUbicacion}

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

    alignSelf: 'center',

    paddingBottom: spacing.xl,

  },

  resultsContainer: {

    width: '100%',

    gap: spacing.sm,

  },

});
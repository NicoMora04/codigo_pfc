import useTabActive from '../components/navigation/TabActivityContext';
import React from 'react';

import DonationHeader
  from '../components/donations/DonationHeader';


import {
  spacing,
  colors,
} from '../theme';

import OpportunitySearchBar
  from '../components/search/OpportunitySearchBar';

import SearchCategoryChips
  from '../components/search/SearchCategoryChips';

import {
  AppText,
} from '../components/ui';

import DonationFiltersSheet
  from '../components/donations/DonationFiltersSheet';

import ActiveFilterChips
  from '../components/search/ActiveFilterChips';

import OrganizationGrid
  from '../components/cards/OrganizationGrid';

import SearchResultsHeader
  from '../components/search/SearchResultsHeader';
  import useDebouncedSearch
  from '../hooks/useDebouncedSearch';

// ======================================================
// ESTADOS VISUALES Y TRANSICIONES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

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
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export default function OrganizacionesDonacionScreen({

  organizaciones = [],

  loading = false,
  conservarResultados = false,

  error = null,

  organizacionesCargadas = false,

  tiposActividad = [],

  onFiltrar,

  filtrosGuardados = {},

  onSeleccionarOrganizacion,
  onDonar,

idOrganizacionDonando = null,

preparandoDonacion = false,

  onBuscarUbicacion,

  estadoUbicacionGuardado,

  onGuardarEstadoUbicacion,

  showAlert,

  onMisDonaciones,

}) {

  const [
    nombreBusqueda,
    setNombreBusqueda
  ] = React.useState(
    filtrosGuardados.nombre ?? ''
  );


  const tipoSeleccionado =
  filtrosGuardados.id_tipo_actividad ?? null;

  // ======================================================
  // VISIBILIDAD DEL PANEL GEOGRÁFICO
  // ======================================================

  const [filtrosVisibles, setFiltrosVisibles] =
    React.useState(false);
const tabActive = useTabActive();
React.useLayoutEffect(() => { if (!tabActive) { setFiltrosVisibles(false); setNombreBusqueda(filtrosGuardados.nombre ?? ''); } }, [tabActive, filtrosGuardados.nombre]);



  // ======================================================
  // CONTROL DE CONSULTAS DE BÚSQUEDA
  // ======================================================

  const consultaEnCurso =
    React.useRef(false);
  

// ======================================================
// SINCRONIZAR NOMBRE DE BÚSQUEDA
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const nombreAplicado =
  filtrosGuardados.nombre ?? '';



  // ======================================================
  // EJECUTAR BÚSQUEDA CONSERVANDO FILTROS APLICADOS
  // MEJORAS UI/UX - ACTIVIDAD 2.3
  // ======================================================

const ejecutarBusqueda = async (

  cambios = {},

  nuevoEstadoUbicacion,

  busquedaTextual = false

) => {

  if (

    typeof onFiltrar !== 'function' ||

    consultaEnCurso.current ||

    (!busquedaTextual && loading)

  ) {

    return false;

  }


  if (!busquedaTextual) {

    consultaEnCurso.current = true;

  }


  try {

      const combinados = {

        ...filtrosGuardados,

        ...cambios,

      };

      const filtros = {};


      // ==================================================
      // NOMBRE
      // ==================================================

      if (
        typeof combinados.nombre === 'string' &&
        combinados.nombre.trim() !== ''
      ) {

        filtros.nombre =
          combinados.nombre.trim();

      }


      // ==================================================
      // TIPO DE ACTIVIDAD
      // ==================================================

      if (
        combinados.id_tipo_actividad != null
      ) {

        filtros.id_tipo_actividad =
          combinados.id_tipo_actividad;

      }


      // ==================================================
      // FILTRO GEOGRÁFICO
      // ==================================================

      if (

        combinados.latitud != null &&

        combinados.longitud != null &&

        combinados.radio_km != null

      ) {

        filtros.latitud =
          combinados.latitud;

        filtros.longitud =
          combinados.longitud;

        filtros.radio_km =
          combinados.radio_km;

      }


      // ==================================================
      // CONSULTAR BACKEND
      // ==================================================

      const resultado =
        await onFiltrar(filtros);


      // Guardar información descriptiva solamente
      // cuando la consulta haya sido exitosa.

      if (

        resultado === true &&

        nuevoEstadoUbicacion !== undefined

      ) {

        onGuardarEstadoUbicacion?.(
          nuevoEstadoUbicacion
        );

      }

      return resultado === true;

    }

 finally {

  if (!busquedaTextual) {

    consultaEnCurso.current = false;

  }

}

  };


  /// ======================================================
// BUSCAR POR NOMBRE
// ======================================================

const handleBuscarNombre = async (
  texto = nombreBusqueda
) => {

  const nombre = texto.trim();

  if (

    nombre === nombreAplicado &&

    !loading &&

    !error

  ) {

    return true;

  }

  return ejecutarBusqueda(

    { nombre },

    undefined,

    true

  );

};


// ======================================================
// CONTROL DE BÚSQUEDA AUTOMÁTICA
// ======================================================

const {

  programarBusqueda,

  buscarAhora,

  cancelarBusqueda,

} = useDebouncedSearch({

  onSearch: handleBuscarNombre,

  delay: 350,

});


// ======================================================
// MODIFICAR NOMBRE
// ======================================================

const cambiarNombreBusqueda = texto => {

  setNombreBusqueda(texto);

  programarBusqueda(texto);

};


// ======================================================
// LIMPIAR NOMBRE
// ======================================================

const handleLimpiarNombre = async () => {

  setNombreBusqueda('');

  return buscarAhora('');

};

// ======================================================
// RECUPERAR BÚSQUEDA PENDIENTE
// ======================================================

React.useEffect(() => {

  if (

    !tabActive || loading ||

    error ||

    consultaEnCurso.current

  ) {

    return;

  }


  if (

    nombreBusqueda.trim() !== nombreAplicado

  ) {

    programarBusqueda(nombreBusqueda);

  }

}, [
  tabActive,

  loading,

  error,

  nombreAplicado,

  nombreBusqueda,

  programarBusqueda,

]);
  // ======================================================
  // SELECCIONAR TIPO DE ACTIVIDAD
  // ======================================================

  const handleSeleccionarCategoria = async (
  idTipoActividad
) => {

  cancelarBusqueda();

  await ejecutarBusqueda({

    nombre: nombreBusqueda.trim(),

    id_tipo_actividad: idTipoActividad,

  });

};
  // ======================================================
// ESTADO GEOGRÁFICO VACÍO
// ======================================================

const crearEstadoUbicacionVacio = () => ({

  modoUbicacion: null,

  ubicacionActual: null,

  ubicacionManualSeleccionada: null,

  direccionActual: '',

  textoUbicacion: '',

  radioBusquedaKm: '',

});


// ======================================================
// ABRIR PANEL GEOGRÁFICO
// ======================================================

const handleAbrirFiltros = () => {

  if (
    loading ||
    consultaEnCurso.current
  ) {

    return;

  }

  setFiltrosVisibles(true);

};


// ======================================================
// CERRAR PANEL SIN APLICAR
// ======================================================

const handleCerrarFiltros = () => {

  setFiltrosVisibles(false);

};


// ======================================================
// APLICAR FILTROS GEOGRÁFICOS
// ======================================================

const handleAplicarUbicacion = async ({
  filtros,
  estadoUbicacion,
}) => {

  cancelarBusqueda();

  setFiltrosVisibles(false);

  await ejecutarBusqueda(

    {

      ...filtros,

      nombre: nombreBusqueda.trim(),

    },

    estadoUbicacion

  );

};

// ======================================================
// ELIMINAR FILTRO GEOGRÁFICO
// ======================================================

const handleQuitarUbicacion = async () => {

  await ejecutarBusqueda(

    {

      latitud: null,

      longitud: null,

      radio_km: null,

    },

    crearEstadoUbicacionVacio()

  );

};


// ======================================================
// LIMPIAR TODOS LOS FILTROS
// ======================================================

const limpiarFiltros = async () => {

  if (
    loading ||
    consultaEnCurso.current
  ) {

    return;

  }
  cancelarBusqueda();

  const resultado =
    await ejecutarBusqueda(

      {

        nombre: '',

        id_tipo_actividad: null,

        latitud: null,

        longitud: null,

        radio_km: null,

      },

      crearEstadoUbicacionVacio()

    );

  if (resultado) {

    setNombreBusqueda('');

    setFiltrosVisibles(false);

  }

};

// ======================================================
// IDENTIFICAR FILTROS APLICADOS
// ======================================================

const tieneFiltroGeografico =

  filtrosGuardados.latitud != null &&

  filtrosGuardados.longitud != null &&

  filtrosGuardados.radio_km != null;


const filtrosActivos = [];


// ======================================================
// FILTRO POR NOMBRE
// ======================================================

if (nombreAplicado) {

  filtrosActivos.push({

    id: 'nombre',

    label: nombreAplicado,

    icon: 'search-outline',

  });

}


// ======================================================
// FILTRO GEOGRÁFICO
// ======================================================

if (tieneFiltroGeografico) {

  const estado =
    estadoUbicacionGuardado;

  const ubicacionGuardada =

    estado?.modoUbicacion === 'GPS'

      ? estado?.ubicacionActual

      : estado?.modoUbicacion === 'MANUAL'

        ? estado?.ubicacionManualSeleccionada

        : null;


  const coincideUbicacion =

    ubicacionGuardada?.latitud != null &&

    ubicacionGuardada?.longitud != null &&

    Number(ubicacionGuardada.latitud) ===
      Number(filtrosGuardados.latitud) &&

    Number(ubicacionGuardada.longitud) ===
      Number(filtrosGuardados.longitud);


  let direccion = 'Ubicación seleccionada';

  if (
    coincideUbicacion &&
    estado?.modoUbicacion === 'GPS'
  ) {

    direccion =
      estado.direccionActual ||
      'Mi ubicación actual';

  }

  else if (
    coincideUbicacion &&
    estado?.modoUbicacion === 'MANUAL'
  ) {

    direccion =

      estado.ubicacionManualSeleccionada
        ?.direccion ||

      estado.textoUbicacion ||

      'Ubicación seleccionada';

  }


  const radio =
    Number(filtrosGuardados.radio_km);

  const radioFormateado =
    radio.toLocaleString('es-AR', {

      maximumFractionDigits: 20,

    });


  filtrosActivos.push({

    id: 'ubicacion',

    label:
      `${direccion} · ${radioFormateado} km`,

    icon: 'location-outline',

  });

}


// ======================================================
// QUITAR FILTROS INDIVIDUALES
// ======================================================

const handleQuitarFiltro = async idFiltro => {

  if (idFiltro === 'nombre') {

    await handleLimpiarNombre();

  }

  else if (idFiltro === 'ubicacion') {

    await handleQuitarUbicacion();

  }

};


// ======================================================
// DETERMINAR SI EXISTEN FILTROS
// ======================================================

const hayFiltros =

  Boolean(nombreAplicado) ||

  tipoSeleccionado != null ||

  tieneFiltroGeografico;

  // ======================================================
// ESTADOS VISUALES DEL LISTADO
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

const hayOrganizaciones =
  organizaciones.length > 0;


// ======================================================
// ESTADO DE CARGA
// ======================================================

const mostrarCarga =

  (loading && !conservarResultados) ||

  (!organizacionesCargadas && !error);


// ======================================================
// ERROR SIN CONSULTA EXITOSA ANTERIOR
// ======================================================

const mostrarErrorInicial =

  !mostrarCarga &&

  Boolean(error) &&

  !organizacionesCargadas;


// ======================================================
// ERROR CON CONSULTA EXITOSA ANTERIOR
// ======================================================

const mostrarAdvertencia =

  !mostrarCarga &&

  Boolean(error) &&

  organizacionesCargadas;


// ======================================================
// ESTADO VACÍO
// ======================================================

const mostrarVacio =

  !mostrarCarga &&

  !mostrarErrorInicial &&

  !hayOrganizaciones;


// ======================================================
// RESULTADOS DISPONIBLES
// ======================================================

const mostrarResultados =

  !mostrarCarga &&

  !mostrarErrorInicial &&

  hayOrganizaciones;


// ======================================================
// CLAVE DE TRANSICIÓN VISUAL
// ======================================================

const estadoResultados =

  mostrarCarga

    ? 'CARGANDO'

    : mostrarErrorInicial

      ? 'ERROR'

      : mostrarVacio

        ? 'VACIO'

        : 'RESULTADOS';


// ======================================================
// REINTENTAR ÚLTIMA CONSULTA CONFIRMADA
// ======================================================
const handleReintentar = async () => {

  if (

    loading ||

    consultaEnCurso.current

  ) {

    return false;

  }

  cancelarBusqueda();

  return ejecutarBusqueda({

    nombre: nombreBusqueda.trim(),

  });

};


  return (

    <View
      style={
        styles.container
      }
    >

     {/* ==================================================
    ENCABEZADO INTEGRADO DEL MÓDULO DE DONACIONES
    MEJORAS UI/UX - ACTIVIDAD 2.3
================================================== */}

<DonationHeader

  onMisDonaciones={onMisDonaciones}

  style={styles.donationHeader}

/>
      {/* ==================================================
          BUSCADOR DE ORGANIZACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <View style={styles.searchSection}>

        <View style={styles.searchHeading}>

          <AppText

            variant="sectionTitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Encontrá una organización

          </AppText>

          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Elegí a quién querés ayudar.

          </AppText>

        </View>


     <OpportunitySearchBar

  value={nombreBusqueda}

  onChangeText={cambiarNombreBusqueda}

  onSearch={() =>
    buscarAhora(nombreBusqueda)
  }

  onClear={handleLimpiarNombre}

  loading={loading}

  onOpenFilters={handleAbrirFiltros}

  filtersVisible={filtrosVisibles}

  activeFiltersCount={
    tieneFiltroGeografico ? 1 : 0
  }

  placeholder="Buscar organización"

  inputAccessibilityLabel={
    'Buscar organizaciones por nombre'
  }

/>
        <SearchCategoryChips

          categorias={tiposActividad}

          categoriaActiva={tipoSeleccionado}

          onSelectCategoria={
            handleSeleccionarCategoria
          }

          loading={loading}

        />

        {/* FILTROS ACTUALMENTE APLICADOS */}

        <ActiveFilterChips

          filtros={filtrosActivos}

          onRemove={handleQuitarFiltro}

          loading={loading}

        />

      </View>

      {/* ==================================================
          ENCABEZADO DE RESULTADOS
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <View style={styles.resultsHeaderContainer}>

  <SearchResultsHeader

    cantidad={organizaciones.length}

    loading={mostrarCarga}

    error={
      mostrarErrorInicial ? error : null
    }

    hayFiltros={hayFiltros}

    onLimpiarFiltros={limpiarFiltros}

    tipoResultado="organizaciones"

  />

</View>
   {/* ==================================================
    RESULTADOS DE ORGANIZACIONES
    MEJORAS UI/UX - ACTIVIDAD 2.3
================================================== */}

<View style={styles.resultsSection}>

  {/* ================================================
      ADVERTENCIA DE ACTUALIZACIÓN
  ================================================ */}

  {mostrarAdvertencia && (

    <ScreenTransition

      transitionKey="ADVERTENCIA"

      duration={220}

      offset={6}

      direction="up"

    >

      <RefreshWarning

        title={
          'No pudimos actualizar los resultados'
        }

        description={

          'Se conserva la última búsqueda realizada correctamente. ' +

          error

        }

        actionLabel="Reintentar"

        onRetry={handleReintentar}

        loading={loading}

        style={styles.refreshWarning}

      />

    </ScreenTransition>

  )}


  {/* ================================================
      TRANSICIÓN ENTRE ESTADOS
  ================================================ */}

  <ScreenTransition

    transitionKey={estadoResultados}

    duration={220}

    offset={mostrarCarga ? 0 : 8}

    direction="up"

  >

    {/* ==============================================
        ESTADO DE CARGA
    ============================================== */}

    {mostrarCarga && (

      <SkeletonLoader

        variant="organizationGrid"

        count={4}

        loadingLabel={
          'Buscando organizaciones disponibles para donación'
        }

        style={styles.resultsContent}

      />

    )}


    {/* ==============================================
        ERROR SIN RESULTADOS ANTERIORES
    ============================================== */}

    {mostrarErrorInicial && (

      <ErrorState

        title={
          'No pudimos cargar las organizaciones'
        }

        description={error}

        onRetry={handleReintentar}

        loading={loading}

        style={styles.resultsContent}

      />

    )}


    {/* ==============================================
        SIN ORGANIZACIONES
    ============================================== */}

    {mostrarVacio && (

      <EmptyState

        icon={

          hayFiltros

            ? 'search-outline'

            : 'heart-outline'

        }

        title={

          hayFiltros

            ? 'No encontramos organizaciones'

            : 'No hay organizaciones disponibles'

        }

        description={

          hayFiltros

            ? 'Probá modificando los filtros o ampliando la zona de búsqueda.'

            : 'Por el momento no hay organizaciones disponibles para recibir donaciones. Volvé a consultar más adelante.'

        }

        actionLabel={

          hayFiltros

            ? 'Limpiar filtros'

            : 'Actualizar'

        }

        onAction={

          hayFiltros

            ? limpiarFiltros

            : handleReintentar

        }

        style={styles.resultsContent}

      />

    )}


    {/* ==============================================
        ORGANIZACIONES DISPONIBLES
    ============================================== */}

    {mostrarResultados && (

      <OrganizationGrid

  organizaciones={organizaciones}

  variante="donacion"

  maxColumnas={2}

  onSeleccionarOrganizacion={
    onSeleccionarOrganizacion
  }

  onDonar={onDonar}

  idOrganizacionDonando={
    idOrganizacionDonando
  }

  preparandoDonacion={
    preparandoDonacion
  }

/>

    )}

  </ScreenTransition>

</View>

    {/* ==================================================
          PANEL GEOGRÁFICO DE DONACIONES
          MEJORAS UI/UX - ACTIVIDAD 2.3
      ================================================== */}

      <DonationFiltersSheet

        visible={filtrosVisibles}

        filtrosAplicados={filtrosGuardados}

        estadoAplicado={estadoUbicacionGuardado}

        onBuscarUbicacion={onBuscarUbicacion}

        onClose={handleCerrarFiltros}

        onApply={handleAplicarUbicacion}

        loading={loading}

      />

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles =
  StyleSheet.create({

   container: {

  width: '100%',

  maxWidth: 700,

  alignSelf: 'center',

  backgroundColor: colors.white,

  paddingBottom: 24,

},

 donationHeader: {

  width: '100%',

  alignSelf: 'stretch',

},
    // ======================================================
    // BUSCADOR DE ORGANIZACIONES
    // MEJORAS UI/UX - ACTIVIDAD 2.3
    // ======================================================

    searchSection: {

  width: '100%',

  alignSelf: 'stretch',

  paddingHorizontal: 20,

  paddingTop: spacing.md,

  paddingBottom: spacing.md,

  marginBottom: spacing.sm,

  borderBottomWidth: 1,

  borderBottomColor: colors.divider,

},

    searchHeading: {
      width: '100%',
      gap: spacing.xxs,
      marginBottom: spacing.md,
    },

    // ======================================================
// RESULTADOS Y ESTADOS VISUALES
// MEJORAS UI/UX - ACTIVIDAD 2.3
// ======================================================

resultsSection: {

  width: '100%',

  alignSelf: 'stretch',

  paddingHorizontal: 20,

},

resultsContent: {

  width: '100%',

  alignSelf: 'stretch',

},

refreshWarning: {

  marginBottom: spacing.md,

},
resultsHeaderContainer: {

  width: '100%',

  paddingHorizontal: 20,

},

  });